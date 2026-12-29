/* js/activity_logger.js - Local-only daily play time, quiz, pack & match activity logger */
(function (global) {
    'use strict';

    const STORAGE_KEY = 'fc_star_activity_log_v1';
    const MAX_DAYS_PER_ACCOUNT = 60;
    const IDLE_TIMEOUT_MS = 5 * 60 * 1000; // 5분 이상 무조작 시 유휴로 간주
    const TICK_INTERVAL_MS = 5000;
    const MAX_TICK_DELTA_MS = 15000; // 절전/슬립 복귀 시 비정상 점프 방지
    const SAVE_THROTTLE_MS = 5000;
    const WEEKDAY_KO = ['일', '월', '화', '수', '목', '금', '토'];
    const RARITY_LABELS = [
        ['super', '슈퍼'],
        ['worldclass', '월클'],
        ['legend', '전설'],
        ['special', '스페셜'],
        ['normal', '일반']
    ];
    const MODE_LABELS = [
        ['league', '리그'],
        ['cup', '컵'],
        ['acl', '챔스'],
        ['challenge', '도전'],
        ['national', '국대'],
        ['pvp', 'PvP']
    ];

    function pad2(n) {
        return String(n).padStart(2, '0');
    }

    function formatLocalDate(ts) {
        const d = new Date(typeof ts === 'number' ? ts : Date.now());
        return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
    }

    function formatLocalTime(ts) {
        if (typeof ts !== 'number' || !Number.isFinite(ts) || ts <= 0) return '-';
        const d = new Date(ts);
        return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
    }

    function getWeekdayKo(dateKey) {
        const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateKey || ''));
        if (!m) return '';
        const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
        return WEEKDAY_KO[d.getDay()] || '';
    }

    function formatDuration(totalSeconds, compact = false) {
        const sec = Math.max(0, Math.floor(Number(totalSeconds) || 0));
        const hours = Math.floor(sec / 3600);
        const mins = Math.floor((sec % 3600) / 60);
        const remSec = sec % 60;

        if (compact) {
            if (hours > 0) return `${hours}시간 ${mins}분`;
            if (mins > 0) return `${mins}분`;
            return `${remSec}초`;
        }
        if (hours > 0) return `${hours}시간 ${mins}분 ${remSec}초`;
        if (mins > 0) return `${mins}분 ${remSec}초`;
        return `${remSec}초`;
    }

    function createEmptyDay(dateKey) {
        return {
            date: dateKey,
            playSeconds: 0,
            sessions: 0,
            firstSeenAt: null,
            lastSeenAt: null,
            quiz: {
                completedSets: 0,
                choiceSets: 0,
                subjectiveSets: 0,
                correctAnswers: 0,
                wrongAnswers: 0,
                passes: 0,
                ttsCount: 0,
                fpEarned: 0,
                rpEarned: 0
            },
            packs: {
                opened: 0,
                byRarity: {
                    normal: 0,
                    special: 0,
                    legend: 0,
                    worldclass: 0,
                    super: 0
                }
            },
            matches: {
                total: 0,
                wins: 0,
                draws: 0,
                losses: 0,
                byMode: {
                    league: 0,
                    cup: 0,
                    acl: 0,
                    challenge: 0,
                    national: 0,
                    pvp: 0
                }
            }
        };
    }

    function normalizeDay(dateKey, raw) {
        const base = createEmptyDay(dateKey);
        if (!raw || typeof raw !== 'object') return base;
        base.playSeconds = Math.max(0, Math.floor(Number(raw.playSeconds) || 0));
        base.sessions = Math.max(0, Math.floor(Number(raw.sessions) || 0));
        base.firstSeenAt = (typeof raw.firstSeenAt === 'number' && raw.firstSeenAt > 0) ? raw.firstSeenAt : null;
        base.lastSeenAt = (typeof raw.lastSeenAt === 'number' && raw.lastSeenAt > 0) ? raw.lastSeenAt : null;

        if (raw.quiz && typeof raw.quiz === 'object') {
            ['completedSets', 'choiceSets', 'subjectiveSets', 'correctAnswers', 'wrongAnswers', 'passes', 'ttsCount', 'fpEarned', 'rpEarned'].forEach(k => {
                base.quiz[k] = Math.max(0, Math.floor(Number(raw.quiz[k]) || 0));
            });
        }
        if (raw.packs && typeof raw.packs === 'object') {
            base.packs.opened = Math.max(0, Math.floor(Number(raw.packs.opened) || 0));
            if (raw.packs.byRarity && typeof raw.packs.byRarity === 'object') {
                Object.keys(base.packs.byRarity).forEach(r => {
                    base.packs.byRarity[r] = Math.max(0, Math.floor(Number(raw.packs.byRarity[r]) || 0));
                });
            }
        }
        if (raw.matches && typeof raw.matches === 'object') {
            ['total', 'wins', 'draws', 'losses'].forEach(k => {
                base.matches[k] = Math.max(0, Math.floor(Number(raw.matches[k]) || 0));
            });
            if (raw.matches.byMode && typeof raw.matches.byMode === 'object') {
                Object.keys(base.matches.byMode).forEach(m => {
                    base.matches.byMode[m] = Math.max(0, Math.floor(Number(raw.matches.byMode[m]) || 0));
                });
            }
        }
        return base;
    }

    function createEmptyStore() {
        return {
            version: 1,
            lastUpdatedAt: Date.now(),
            accounts: {}
        };
    }

    function normalizeStore(raw) {
        const base = createEmptyStore();
        if (!raw || typeof raw !== 'object') return base;
        if (typeof raw.lastUpdatedAt === 'number' && raw.lastUpdatedAt > 0) {
            base.lastUpdatedAt = raw.lastUpdatedAt;
        }
        if (raw.accounts && typeof raw.accounts === 'object') {
            Object.keys(raw.accounts).forEach(accKey => {
                const daysObj = raw.accounts[accKey];
                if (!daysObj || typeof daysObj !== 'object') return;
                const normalizedDays = {};
                Object.keys(daysObj).forEach(dateKey => {
                    if (/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
                        normalizedDays[dateKey] = normalizeDay(dateKey, daysObj[dateKey]);
                    }
                });
                base.accounts[accKey] = normalizedDays;
            });
        }
        return base;
    }

    function getActiveAccountKey() {
        try {
            if (typeof currentUser === 'string' && currentUser.trim()) {
                return currentUser.trim().toLowerCase();
            }
        } catch (e) {}
        try {
            if (typeof global !== 'undefined' && typeof global.currentUser === 'string' && global.currentUser.trim()) {
                return global.currentUser.trim().toLowerCase();
            }
        } catch (e) {}
        try {
            if (typeof localStorage !== 'undefined') {
                const saved = localStorage.getItem('fc_star_current_user');
                if (saved && saved.trim()) return saved.trim().toLowerCase();
            }
        } catch (e) {}
        return 'guest';
    }

    function formatAccountDisplay(accKey) {
        if (!accKey || accKey === 'guest') return '게스트';
        return String(accKey).toUpperCase();
    }

    let store = createEmptyStore();
    let saveTimer = null;
    let lastSaveTs = 0;

    // Active play-time tracking runtime state
    let lastTickTs = Date.now();
    let lastInteractionTs = Date.now();
    let pendingMs = 0;
    let sessionPlayMs = 0;
    let trackedAccountKey = getActiveAccountKey();
    let modalRefreshTimer = null;

    function loadStore() {
        try {
            if (typeof localStorage === 'undefined') return;
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                store = normalizeStore(JSON.parse(raw));
            }
        } catch (e) {
            store = createEmptyStore();
        }
    }

    function pruneAccountDays(accKey) {
        const daysObj = store.accounts[accKey];
        if (!daysObj) return;
        const keys = Object.keys(daysObj).sort();
        if (keys.length > MAX_DAYS_PER_ACCOUNT) {
            keys.slice(0, keys.length - MAX_DAYS_PER_ACCOUNT).forEach(oldKey => {
                delete daysObj[oldKey];
            });
        }
    }

    function ensureDayBucket(accountKey, ts) {
        const acc = (accountKey || getActiveAccountKey()).toLowerCase();
        const now = typeof ts === 'number' ? ts : Date.now();
        const dateKey = formatLocalDate(now);
        if (!store.accounts[acc]) {
            store.accounts[acc] = {};
        }
        if (!store.accounts[acc][dateKey]) {
            store.accounts[acc][dateKey] = createEmptyDay(dateKey);
            pruneAccountDays(acc);
        }
        const day = store.accounts[acc][dateKey];
        if (!day.firstSeenAt) day.firstSeenAt = now;
        if (!day.lastSeenAt || now > day.lastSeenAt) day.lastSeenAt = now;
        return day;
    }

    function persistNow() {
        try {
            if (typeof localStorage === 'undefined') return;
            store.lastUpdatedAt = Date.now();
            localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
            lastSaveTs = Date.now();
        } catch (e) {
            // Ignore quota errors
        }
    }

    function schedulePersist() {
        const now = Date.now();
        if (now - lastSaveTs >= SAVE_THROTTLE_MS) {
            if (saveTimer) {
                clearTimeout(saveTimer);
                saveTimer = null;
            }
            persistNow();
            return;
        }
        if (!saveTimer && typeof setTimeout === 'function') {
            saveTimer = setTimeout(() => {
                saveTimer = null;
                persistNow();
            }, SAVE_THROTTLE_MS);
        }
    }

    function isPageVisible() {
        if (typeof document === 'undefined') return true;
        return !document.hidden;
    }

    function flushActiveTime(nowTs) {
        const now = typeof nowTs === 'number' ? nowTs : Date.now();
        const currentAcc = getActiveAccountKey();

        if (now <= lastTickTs) {
            lastTickTs = now;
            trackedAccountKey = currentAcc;
            return 0;
        }

        const rawDelta = now - lastTickTs;
        lastTickTs = now;

        let addedSeconds = 0;
        const withinIdle = (now - lastInteractionTs) <= IDLE_TIMEOUT_MS;
        if (isPageVisible() && withinIdle && rawDelta > 0) {
            const clampedDelta = Math.min(rawDelta, MAX_TICK_DELTA_MS);
            pendingMs += clampedDelta;
            sessionPlayMs += clampedDelta;

            if (pendingMs >= 1000) {
                addedSeconds = Math.floor(pendingMs / 1000);
                pendingMs = pendingMs % 1000;
                const day = ensureDayBucket(trackedAccountKey || currentAcc, now);
                day.playSeconds += addedSeconds;
                schedulePersist();
            }
        }

        if (trackedAccountKey !== currentAcc) {
            trackedAccountKey = currentAcc;
            sessionPlayMs = 0;
            const newDay = ensureDayBucket(currentAcc, now);
            if (newDay.sessions === 0) newDay.sessions = 1;
            schedulePersist();
        }

        return addedSeconds;
    }

    function touchActivity(nowTs) {
        const now = typeof nowTs === 'number' ? nowTs : Date.now();
        flushActiveTime(now);
        lastInteractionTs = now;
    }

    function getPastDateKeys(days, nowTs) {
        const count = Math.max(1, Math.min(60, Math.floor(Number(days) || 7)));
        const base = new Date(typeof nowTs === 'number' ? nowTs : Date.now());
        const list = [];
        for (let i = 0; i < count; i++) {
            const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() - i);
            list.push(`${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`);
        }
        return list;
    }

    function hasAnyActivity(day) {
        if (!day) return false;
        return (
            day.playSeconds > 0 ||
            day.sessions > 0 ||
            day.quiz.completedSets > 0 ||
            day.quiz.correctAnswers > 0 ||
            day.quiz.wrongAnswers > 0 ||
            day.quiz.passes > 0 ||
            day.packs.opened > 0 ||
            day.matches.total > 0
        );
    }

    const ActivityLogger = {
        STORAGE_KEY,
        IDLE_TIMEOUT_MS,
        MAX_TICK_DELTA_MS,

        getActiveAccountKey,
        formatLocalDate,
        formatDuration,

        markInteraction(nowTs) {
            const now = typeof nowTs === 'number' ? nowTs : Date.now();
            flushActiveTime(now);
            lastInteractionTs = now;
        },

        flushActiveTime,

        recordSessionStart(nowTs) {
            const now = typeof nowTs === 'number' ? nowTs : Date.now();
            trackedAccountKey = getActiveAccountKey();
            lastTickTs = now;
            lastInteractionTs = now;
            sessionPlayMs = 0;
            pendingMs = 0;
            const day = ensureDayBucket(trackedAccountKey, now);
            day.sessions += 1;
            schedulePersist();
        },

        recordQuizAnswer(isCorrect, nowTs) {
            const now = typeof nowTs === 'number' ? nowTs : Date.now();
            touchActivity(now);
            const day = ensureDayBucket(null, now);
            if (isCorrect) {
                day.quiz.correctAnswers += 1;
            } else {
                day.quiz.wrongAnswers += 1;
            }
            schedulePersist();
        },

        recordQuizPass(nowTs) {
            const now = typeof nowTs === 'number' ? nowTs : Date.now();
            touchActivity(now);
            const day = ensureDayBucket(null, now);
            day.quiz.passes += 1;
            schedulePersist();
        },

        recordQuizComplete({ fpEarned = 0, rpEarned = 0, mode = 'choice' } = {}, nowTs) {
            const now = typeof nowTs === 'number' ? nowTs : Date.now();
            touchActivity(now);
            const day = ensureDayBucket(null, now);
            day.quiz.completedSets += 1;
            if (mode === 'subjective') {
                day.quiz.subjectiveSets += 1;
            } else {
                day.quiz.choiceSets += 1;
            }
            day.quiz.fpEarned += Math.max(0, Math.floor(Number(fpEarned) || 0));
            day.quiz.rpEarned += Math.max(0, Math.floor(Number(rpEarned) || 0));
            persistNow();
        },

        recordQuizTts(nowTs) {
            const now = typeof nowTs === 'number' ? nowTs : Date.now();
            touchActivity(now);
            const day = ensureDayBucket(null, now);
            day.quiz.ttsCount += 1;
            schedulePersist();
        },

        recordPackOpened(rarity = 'normal', nowTs) {
            const now = typeof nowTs === 'number' ? nowTs : Date.now();
            touchActivity(now);
            const day = ensureDayBucket(null, now);
            day.packs.opened += 1;
            const rKey = Object.prototype.hasOwnProperty.call(day.packs.byRarity, rarity) ? rarity : 'normal';
            day.packs.byRarity[rKey] += 1;
            schedulePersist();
        },

        recordMatchPlayed(mode = 'league', result = 'draw', nowTs) {
            const now = typeof nowTs === 'number' ? nowTs : Date.now();
            touchActivity(now);
            const day = ensureDayBucket(null, now);
            day.matches.total += 1;
            if (result === 'win' || result === 'w') {
                day.matches.wins += 1;
            } else if (result === 'loss' || result === 'l') {
                day.matches.losses += 1;
            } else {
                day.matches.draws += 1;
            }
            const mKey = Object.prototype.hasOwnProperty.call(day.matches.byMode, mode) ? mode : 'league';
            day.matches.byMode[mKey] += 1;
            schedulePersist();
        },

        getTodaySummary(accountKey, nowTs) {
            const now = typeof nowTs === 'number' ? nowTs : Date.now();
            if (!accountKey) flushActiveTime(now);
            const acc = (accountKey || getActiveAccountKey()).toLowerCase();
            const dateKey = formatLocalDate(now);
            const accDays = store.accounts[acc] || {};
            const day = accDays[dateKey] ? normalizeDay(dateKey, accDays[dateKey]) : createEmptyDay(dateKey);

            const totalAttempts = day.quiz.correctAnswers + day.quiz.wrongAnswers;
            const accuracyPct = totalAttempts > 0 ? (day.quiz.correctAnswers / totalAttempts) * 100 : null;
            const isCurrentAcc = acc === trackedAccountKey;

            return {
                accountKey: acc,
                accountLabel: formatAccountDisplay(acc),
                dateKey,
                weekdayKo: getWeekdayKo(dateKey),
                day,
                accuracyPct,
                sessionPlaySeconds: isCurrentAcc ? Math.floor(sessionPlayMs / 1000) : 0
            };
        },

        getRecentDays(days = 7, accountKey, nowTs) {
            const now = typeof nowTs === 'number' ? nowTs : Date.now();
            if (!accountKey) flushActiveTime(now);
            const acc = (accountKey || getActiveAccountKey()).toLowerCase();
            const accDays = store.accounts[acc] || {};
            const dateKeys = getPastDateKeys(days, now);
            return dateKeys.map(dk => accDays[dk] ? normalizeDay(dk, accDays[dk]) : createEmptyDay(dk));
        },

        formatTextReport(accountKey, nowTs) {
            const now = typeof nowTs === 'number' ? nowTs : Date.now();
            const today = this.getTodaySummary(accountKey, now);
            const day = today.day;
            const recent7 = this.getRecentDays(7, today.accountKey, now);

            const lines = [];
            lines.push('=== FC STAR 일일 플레이 · 퀴즈 리포트 ===');
            lines.push(`계정: ${today.accountLabel} | 기준일: ${today.dateKey} (${today.weekdayKo})`);
            if (day.firstSeenAt) {
                lines.push(`오늘 활동 구간: ${formatLocalTime(day.firstSeenAt)} ~ ${formatLocalTime(day.lastSeenAt)} (접속 ${day.sessions}회)`);
            } else {
                lines.push(`오늘 활동 구간: 기록 시작 전 (접속 ${day.sessions}회)`);
            }
            lines.push('');

            lines.push('[1] 오늘의 플레이 시간');
            lines.push(`- 누적 플레이 시간: ${formatDuration(day.playSeconds)} (현재 세션: ${formatDuration(today.sessionPlaySeconds)})`);
            lines.push('- 집계 기준: 화면 활성화 + 최근 5분 이내 활동 (백그라운드/절전 제외)');
            lines.push('');

            lines.push('[2] 오늘의 영단어 퀴즈');
            lines.push(`- 퀴즈 완료: ${day.quiz.completedSets}회 (객관식 ${day.quiz.choiceSets}회 / 주관식 ${day.quiz.subjectiveSets}회)`);
            const accStr = today.accuracyPct === null ? '-' : `${today.accuracyPct.toFixed(1)}%`;
            lines.push(`- 문제 풀이: 정답 ${day.quiz.correctAnswers}문제 / 오답 ${day.quiz.wrongAnswers}회 / 패스 ${day.quiz.passes}회 (정답률 ${accStr})`);
            lines.push(`- 단어 발음 듣기(TTS): ${day.quiz.ttsCount}회`);
            lines.push(`- 퀴즈 보상 획득: +${day.quiz.fpEarned} FP · +${day.quiz.rpEarned} RP`);
            lines.push('');

            lines.push('[3] 오늘의 게임 활동');
            const rarityParts = RARITY_LABELS
                .filter(([k]) => (day.packs.byRarity[k] || 0) > 0)
                .map(([k, label]) => `${label} ${day.packs.byRarity[k]}`);
            lines.push(`- 카드 팩 개봉: ${day.packs.opened}회${rarityParts.length > 0 ? ` (${rarityParts.join(' / ')})` : ''}`);

            const matchRecordStr = day.matches.total > 0
                ? ` (${day.matches.wins}승 ${day.matches.draws}무 ${day.matches.losses}패)`
                : '';
            lines.push(`- 경기 진행: 총 ${day.matches.total}경기${matchRecordStr}`);
            const modeParts = MODE_LABELS
                .filter(([k]) => (day.matches.byMode[k] || 0) > 0)
                .map(([k, label]) => `${label} ${day.matches.byMode[k]}`);
            if (modeParts.length > 0) {
                lines.push(`  · 모드별: ${modeParts.join(' / ')}`);
            }
            lines.push('');

            lines.push('[4] 최근 7일 일자별 요약');
            const activeDays = recent7.filter(hasAnyActivity);
            if (activeDays.length === 0) {
                lines.push('- 기록 없음');
            } else {
                let sumPlay = 0;
                let sumQuizSets = 0;
                let sumQuizCorrect = 0;
                let sumMatches = 0;
                let sumPacks = 0;

                activeDays.forEach(d => {
                    sumPlay += d.playSeconds;
                    sumQuizSets += d.quiz.completedSets;
                    sumQuizCorrect += d.quiz.correctAnswers;
                    sumMatches += d.matches.total;
                    sumPacks += d.packs.opened;

                    const att = d.quiz.correctAnswers + d.quiz.wrongAnswers;
                    const pctStr = att > 0 ? `, ${Math.round((d.quiz.correctAnswers / att) * 100)}%` : '';
                    lines.push(
                        `- ${d.date} (${getWeekdayKo(d.date)}) | 플레이 ${formatDuration(d.playSeconds, true)} | 퀴즈 ${d.quiz.completedSets}회(정답 ${d.quiz.correctAnswers}${pctStr}) | 경기 ${d.matches.total} | 팩 ${d.packs.opened}`
                    );
                });

                lines.push(`- 최근 7일 합계: 플레이 ${formatDuration(sumPlay, true)} | 퀴즈 ${sumQuizSets}회(정답 ${sumQuizCorrect}문제) | 경기 ${sumMatches} | 팩 ${sumPacks}`);
                const avgPlay = Math.round(sumPlay / activeDays.length);
                const avgQuiz = (sumQuizSets / activeDays.length).toFixed(1);
                lines.push(`- 활동일(${activeDays.length}일) 일평균: 플레이 ${formatDuration(avgPlay, true)} | 퀴즈 ${avgQuiz}회`);
            }

            return lines.join('\n');
        },

        reset(accountKey) {
            const acc = (accountKey || getActiveAccountKey()).toLowerCase();
            delete store.accounts[acc];
            if (acc === trackedAccountKey) {
                pendingMs = 0;
                sessionPlayMs = 0;
                lastTickTs = Date.now();
                lastInteractionTs = Date.now();
                const fresh = ensureDayBucket(acc, lastTickTs);
                fresh.sessions = 1;
            }
            if (saveTimer) {
                clearTimeout(saveTimer);
                saveTimer = null;
            }
            persistNow();
            renderActivityModalUI();
        },

        getRawStore() {
            return store;
        },

        downloadJson(accountKey) {
            try {
                if (typeof document === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined') return;
                const today = this.getTodaySummary(accountKey);
                const payload = {
                    account: today.accountKey,
                    todaySummary: today,
                    recent7Days: this.getRecentDays(7, today.accountKey),
                    allAccountDays: store.accounts[today.accountKey] || {},
                    reportText: this.formatTextReport(today.accountKey),
                    exportedAt: new Date().toISOString()
                };
                const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 12);
                a.href = url;
                a.download = `fc_star_activity_log_${today.accountKey}_${stamp}.json`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                setTimeout(() => URL.revokeObjectURL(url), 1000);
            } catch (e) {
                console.warn('플레이 기록 JSON 저장 실패:', e);
            }
        }
    };

    function renderActivityModalUI(options = {}) {
        const updateFullText = options.updateFullText !== false;
        if (typeof document === 'undefined') return;
        const today = ActivityLogger.getTodaySummary();
        const playEl = document.getElementById('activityStatPlayTime');
        const quizEl = document.getElementById('activityStatQuizCount');
        const matchEl = document.getElementById('activityStatMatchCount');
        const contentEl = document.getElementById('activityReportContent');

        if (playEl) playEl.textContent = formatDuration(today.day.playSeconds, true);
        if (quizEl) quizEl.textContent = `${today.day.quiz.completedSets}회 (${today.day.quiz.correctAnswers}문제)`;
        if (matchEl) matchEl.textContent = `${today.day.matches.total}경기 · 팩 ${today.day.packs.opened}`;
        if (updateFullText && contentEl) contentEl.textContent = ActivityLogger.formatTextReport(today.accountKey);
    }

    function initBrowserCollectors() {
        loadStore();
        ActivityLogger.recordSessionStart(Date.now());

        if (typeof setInterval === 'function') {
            setInterval(() => {
                ActivityLogger.flushActiveTime();
            }, TICK_INTERVAL_MS);
        }

        const interactionEvents = ['pointerdown', 'keydown', 'touchstart', 'click'];
        if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
            interactionEvents.forEach(ev => {
                document.addEventListener(ev, () => {
                    ActivityLogger.markInteraction();
                }, { passive: true });
            });

            document.addEventListener('visibilitychange', () => {
                const now = Date.now();
                if (document.hidden) {
                    ActivityLogger.flushActiveTime(now);
                    persistNow();
                } else {
                    lastTickTs = now;
                    lastInteractionTs = now;
                    trackedAccountKey = getActiveAccountKey();
                }
            });
        }

        if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
            const onUnload = () => {
                ActivityLogger.flushActiveTime(Date.now());
                persistNow();
            };
            window.addEventListener('pagehide', onUnload);
            window.addEventListener('beforeunload', onUnload);
        }

        persistNow();
    }

    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
        initBrowserCollectors();
    }

    global.ActivityLogger = ActivityLogger;

    global.openActivityReportModal = function () {
        const modal = (typeof document !== 'undefined') ? document.getElementById('activityReportModal') : null;
        renderActivityModalUI();
        if (modal) {
            modal.classList.add('active');
        }
        if (modalRefreshTimer) {
            clearInterval(modalRefreshTimer);
            modalRefreshTimer = null;
        }
        if (typeof setInterval === 'function') {
            modalRefreshTimer = setInterval(() => {
                const m = (typeof document !== 'undefined') ? document.getElementById('activityReportModal') : null;
                if (!m || !m.classList.contains('active')) {
                    clearInterval(modalRefreshTimer);
                    modalRefreshTimer = null;
                    return;
                }
                renderActivityModalUI({ updateFullText: false });
            }, 1000);
        }
    };

    global.closeActivityReportModal = function () {
        const modal = (typeof document !== 'undefined') ? document.getElementById('activityReportModal') : null;
        if (modal) {
            modal.classList.remove('active');
        }
        if (modalRefreshTimer) {
            clearInterval(modalRefreshTimer);
            modalRefreshTimer = null;
        }
    };

    global.copyActivityReportText = function () {
        const text = ActivityLogger.formatTextReport();
        if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(() => {
                if (typeof showToast === 'function') showToast('📋 플레이·퀴즈 리포트를 클립보드에 복사했습니다.');
            }).catch(() => fallbackCopy(text));
        } else {
            fallbackCopy(text);
        }
    };

    function fallbackCopy(text) {
        try {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
            if (typeof showToast === 'function') showToast('📋 플레이·퀴즈 리포트를 복사했습니다.');
        } catch (e) {
            if (typeof showToast === 'function') showToast('⚠️ 복사에 실패했습니다. 화면 텍스트를 직접 선택해 복사해주세요.');
        }
    }

    global.downloadActivityReportJson = function () {
        ActivityLogger.downloadJson();
        if (typeof showToast === 'function') showToast('💾 플레이·퀴즈 기록 JSON 파일을 저장했습니다.');
    };

    global.resetActivityReportLog = function () {
        ActivityLogger.reset();
        if (typeof showToast === 'function') showToast('🧹 현재 계정의 플레이·퀴즈 기록을 초기화했습니다.');
    };
})(typeof window !== 'undefined' ? window : globalThis);
