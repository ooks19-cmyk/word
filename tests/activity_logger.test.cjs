// tests/activity_logger.test.cjs - 일일 플레이 시간·퀴즈·팩·경기 활동 리포트 단위/통합 테스트
const assert = require('assert');
const fs = require('fs');
const vm = require('vm');

const activityLoggerSrc = fs.readFileSync('js/activity_logger.js', 'utf8');
const authSrc = fs.readFileSync('js/auth.js', 'utf8');
const indexHtml = fs.readFileSync('index.html', 'utf8');

function createActivityContext(options = {}) {
    const storage = new Map();
    const toasts = [];
    const elements = new Map();
    const docListeners = new Map();
    const intervals = [];

    if (options.initialUser) {
        storage.set('fc_star_current_user', options.initialUser);
    }

    function makeEl(id) {
        return {
            id,
            textContent: '',
            innerText: '',
            innerHTML: '',
            style: {},
            classList: {
                _set: new Set(),
                add(c) { this._set.add(c); },
                remove(c) { this._set.delete(c); },
                contains(c) { return this._set.has(c); }
            }
        };
    }

    [
        'activityReportModal',
        'activityStatPlayTime',
        'activityStatQuizCount',
        'activityStatMatchCount',
        'activityReportContent'
    ].forEach(id => elements.set(id, makeEl(id)));

    const context = {
        console,
        Math,
        Date,
        JSON,
        Set,
        Map,
        Array,
        Object,
        Number,
        String,
        Boolean,
        URL,
        setTimeout: (fn) => { return 1; },
        clearTimeout: () => {},
        setInterval: (fn, ms) => {
            const id = intervals.length + 1;
            intervals.push({ id, fn, ms, cleared: false });
            return id;
        },
        clearInterval: (id) => {
            const found = intervals.find(x => x.id === id);
            if (found) found.cleared = true;
        },
        localStorage: {
            getItem: (k) => (storage.has(k) ? storage.get(k) : null),
            setItem: (k, v) => storage.set(k, String(v)),
            removeItem: (k) => storage.delete(k)
        },
        document: {
            hidden: false,
            getElementById: (id) => elements.get(id) || null,
            addEventListener: (ev, fn) => {
                if (!docListeners.has(ev)) docListeners.set(ev, []);
                docListeners.get(ev).push(fn);
            },
            createElement: () => makeEl('dyn'),
            body: { appendChild() {}, removeChild() {} }
        },
        currentUser: options.initialUser || null,
        showToast: (msg) => toasts.push(msg)
    };
    context.window = context;
    context.window.addEventListener = () => {};

    vm.createContext(context);
    vm.runInContext(activityLoggerSrc, context);

    return { context, storage, toasts, elements, docListeners, intervals };
}

// 1. Active play-time tracking: visible, background pause, idle timeout, sleep clamp
{
    const { context } = createActivityContext({ initialUser: 'tomy0304' });
    const AL = context.ActivityLogger;
    AL.reset('tomy0304');

    const baseTs = new Date(2026, 11, 29, 21, 0, 0).getTime(); // 2026-12-29 21:00:00
    AL.recordSessionStart(baseTs);

    // 5초씩 3번 활성 경과 -> 15초
    AL.flushActiveTime(baseTs + 5000);
    AL.flushActiveTime(baseTs + 10000);
    AL.flushActiveTime(baseTs + 15000);
    assert.strictEqual(AL.getTodaySummary('tomy0304', baseTs + 15000).day.playSeconds, 15);

    // 백그라운드(hidden=true) 동안은 누적되지 않아야 함
    context.document.hidden = true;
    AL.flushActiveTime(baseTs + 25000);
    assert.strictEqual(AL.getTodaySummary('tomy0304', baseTs + 25000).day.playSeconds, 15);

    // 포그라운드 복귀 후 유휴(5분 초과 무조작) 시 누적 중단 확인
    context.document.hidden = false;
    AL.flushActiveTime(baseTs + 330000); // 5분 30초 경과, lastInteractionTs는 baseTs
    assert.strictEqual(AL.getTodaySummary('tomy0304', baseTs + 330000).day.playSeconds, 15);

    // 사용자 상호작용 후 60초 한꺼번에 점프(슬립 시뮬레이션) -> 최대 15초(MAX_TICK_DELTA_MS)만 가산
    const activeTs = baseTs + 340000;
    AL.markInteraction(activeTs);
    AL.flushActiveTime(activeTs + 60000);
    assert.strictEqual(AL.getTodaySummary('tomy0304', activeTs + 60000).day.playSeconds, 30);
}

// 2. Quiz, pack, match metrics + 7-day history summary + report formatting
{
    const { context, elements } = createActivityContext({ initialUser: 'tomy0304' });
    const AL = context.ActivityLogger;
    AL.reset('tomy0304');

    const yesterdayTs = new Date(2026, 11, 28, 19, 30, 0).getTime(); // 2026-12-28
    AL.recordSessionStart(yesterdayTs);
    for (let i = 1; i <= 12; i++) {
        AL.markInteraction(yesterdayTs + i * 5000);
    } // 60초 = 1분
    AL.recordQuizAnswer(true, yesterdayTs + 65000);
    AL.recordQuizAnswer(true, yesterdayTs + 70000);
    AL.recordQuizComplete({ fpEarned: 1, rpEarned: 1, mode: 'subjective' }, yesterdayTs + 75000);

    const todayTs = new Date(2026, 11, 29, 21, 0, 0).getTime(); // 2026-12-29
    AL.recordSessionStart(todayTs);
    for (let i = 1; i <= 24; i++) {
        AL.markInteraction(todayTs + i * 5000);
    } // 120초 = 2분

    // 퀴즈 정답 5, 오답 1, 패스 1, TTS 4, 세트 2회 (객관식 1, 주관식 1)
    for (let i = 0; i < 5; i++) AL.recordQuizAnswer(true, todayTs + 125000 + i * 1000);
    AL.recordQuizAnswer(false, todayTs + 131000);
    AL.recordQuizPass(todayTs + 132000);
    for (let i = 0; i < 4; i++) AL.recordQuizTts(todayTs + 133000 + i * 500);
    AL.recordQuizComplete({ fpEarned: 1, rpEarned: 1, mode: 'choice' }, todayTs + 136000);
    AL.recordQuizComplete({ fpEarned: 2, rpEarned: 1, mode: 'subjective' }, todayTs + 140000);

    // 팩 개봉 2회 (일반 1, 전설 1)
    AL.recordPackOpened('normal', todayTs + 145000);
    AL.recordPackOpened('legend', todayTs + 150000);

    // 경기 3회 (리그 승, 컵 패, 도전 승)
    AL.recordMatchPlayed('league', 'win', todayTs + 155000);
    AL.recordMatchPlayed('cup', 'loss', todayTs + 160000);
    AL.recordMatchPlayed('challenge', 'win', todayTs + 165000);

    const summary = AL.getTodaySummary('tomy0304', todayTs + 165000);
    assert.strictEqual(summary.dateKey, '2026-12-29');
    assert.strictEqual(summary.day.quiz.completedSets, 2);
    assert.strictEqual(summary.day.quiz.choiceSets, 1);
    assert.strictEqual(summary.day.quiz.subjectiveSets, 1);
    assert.strictEqual(summary.day.quiz.correctAnswers, 5);
    assert.strictEqual(summary.day.quiz.wrongAnswers, 1);
    assert.strictEqual(summary.day.quiz.passes, 1);
    assert.strictEqual(summary.day.quiz.ttsCount, 4);
    assert.strictEqual(summary.day.quiz.fpEarned, 3);
    assert.strictEqual(summary.day.quiz.rpEarned, 2);
    assert.strictEqual(summary.day.packs.opened, 2);
    assert.strictEqual(summary.day.packs.byRarity.legend, 1);
    assert.strictEqual(summary.day.matches.total, 3);
    assert.strictEqual(summary.day.matches.wins, 2);
    assert.strictEqual(summary.day.matches.losses, 1);
    assert.strictEqual(summary.day.matches.byMode.league, 1);
    assert.strictEqual(summary.day.matches.byMode.cup, 1);
    assert.strictEqual(summary.day.matches.byMode.challenge, 1);

    const report = AL.formatTextReport('tomy0304', todayTs + 165000);
    assert.ok(report.includes('FC STAR 일일 플레이 · 퀴즈 리포트'));
    assert.ok(report.includes('계정: TOMY0304 | 기준일: 2026-12-29 (화)'));
    assert.ok(report.includes('퀴즈 완료: 2회 (객관식 1회 / 주관식 1회)'));
    assert.ok(report.includes('정답 5문제 / 오답 1회 / 패스 1회 (정답률 83.3%)'));
    assert.ok(report.includes('단어 발음 듣기(TTS): 4회'));
    assert.ok(report.includes('퀴즈 보상 획득: +3 FP · +2 RP'));
    assert.ok(report.includes('카드 팩 개봉: 2회 (전설 1 / 일반 1)'));
    assert.ok(report.includes('경기 진행: 총 3경기 (2승 0무 1패)'));
    assert.ok(report.includes('모드별: 리그 1 / 컵 1 / 도전 1'));
    assert.ok(report.includes('2026-12-28 (월)'));
    assert.ok(report.includes('활동일(2일) 일평균'));

    // 모달 열기/닫기 및 초기화 확인
    context.openActivityReportModal();
    assert.strictEqual(elements.get('activityReportModal').classList.contains('active'), true);
    assert.ok(elements.get('activityReportContent').textContent.includes('FC STAR 일일 플레이 · 퀴즈 리포트'));

    context.closeActivityReportModal();
    assert.strictEqual(elements.get('activityReportModal').classList.contains('active'), false);

    context.resetActivityReportLog();
    assert.strictEqual(AL.getTodaySummary('tomy0304', todayTs + 170000).day.quiz.completedSets, 0);
}

// 3. Multi-account isolation
{
    const { context } = createActivityContext({ initialUser: 'playerA' });
    const AL = context.ActivityLogger;
    const nowTs = new Date(2026, 11, 29, 22, 0, 0).getTime();

    AL.recordSessionStart(nowTs);
    AL.recordQuizComplete({ fpEarned: 1, rpEarned: 1, mode: 'choice' }, nowTs + 1000);

    // 계정 전환: playerA -> playerB
    context.currentUser = 'playerB';
    AL.recordMatchPlayed('pvp', 'win', nowTs + 6000);

    const sumA = AL.getTodaySummary('playera', nowTs + 6000);
    const sumB = AL.getTodaySummary('playerb', nowTs + 6000);
    assert.strictEqual(sumA.day.quiz.completedSets, 1);
    assert.strictEqual(sumA.day.matches.total, 0);
    assert.strictEqual(sumB.day.quiz.completedSets, 0);
    assert.strictEqual(sumB.day.matches.total, 1);
    assert.strictEqual(sumB.day.matches.byMode.pvp, 1);
}

// 4. Local-only guarantee & UI replacement verification
{
    assert.ok(!authSrc.includes('fc_star_activity_log_v1'), 'auth.js must not upload local activity log');
    assert.ok(!indexHtml.includes('데이터 사용량 진단 로그'), 'index.html should replace traffic diagnostic log UI');
    assert.ok(indexHtml.includes('오늘의 플레이 · 퀴즈 기록'), 'index.html must show daily play/quiz activity log UI');
}

console.log('PASS: All activity logger tests passed!');
