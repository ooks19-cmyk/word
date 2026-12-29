// app.js - FC STAR CARD Entry Point (진입점)

// Tab Switching & App Entry Quiz Gate
let currentAppActiveTab = '';

const APP_ENTRY_QUIZ_PASSED_KEY = 'fc_star_app_entry_quiz_passed';
const APP_ENTRY_LEAVE_TIME_KEY = 'fc_star_app_entry_leave_time';
const APP_ENTRY_LAST_ALIVE_KEY = 'fc_star_app_entry_last_alive';
const APP_ENTRY_LAST_TAB_KEY = 'fc_star_last_active_tab';
const APP_ENTRY_SKIP_WINDOW_MS = 60 * 1000; // 1분(60초) 이내 재접속 시 퀴즈 스킵 가능

let isAppEntryQuizPassed = false;
let lastAppEntryLeaveTimestamp = 0;
let lastAppEntryAliveTimestamp = 0;
let appEntryHeartbeatTimer = null;

function loadAppEntryAuthState() {
    try {
        const savedPassed = localStorage.getItem(APP_ENTRY_QUIZ_PASSED_KEY);
        isAppEntryQuizPassed = (savedPassed === 'true');

        const savedLeaveTime = localStorage.getItem(APP_ENTRY_LEAVE_TIME_KEY);
        lastAppEntryLeaveTimestamp = savedLeaveTime ? (parseInt(savedLeaveTime, 10) || 0) : 0;

        const savedAliveTime = localStorage.getItem(APP_ENTRY_LAST_ALIVE_KEY);
        lastAppEntryAliveTimestamp = savedAliveTime ? (parseInt(savedAliveTime, 10) || 0) : 0;
    } catch (e) {
        console.warn("게임 시작 퀴즈 인증 상태 복원 실패:", e);
    }
}
loadAppEntryAuthState();

function grantAppEntryAccess(nowTs = Date.now()) {
    isAppEntryQuizPassed = true;
    lastAppEntryLeaveTimestamp = 0;
    lastAppEntryAliveTimestamp = nowTs;
    try {
        localStorage.setItem(APP_ENTRY_QUIZ_PASSED_KEY, 'true');
        localStorage.setItem(APP_ENTRY_LEAVE_TIME_KEY, '0');
        localStorage.setItem(APP_ENTRY_LAST_ALIVE_KEY, String(nowTs));
    } catch (e) {}
    console.log("[게임 시작 인증 완료] 퀴즈 1세트 완료로 게임 진입 권한이 부여되었습니다.");
}

function markAppEntryActive(nowTs = Date.now()) {
    if (!isAppEntryQuizPassed) return;
    lastAppEntryLeaveTimestamp = 0;
    lastAppEntryAliveTimestamp = nowTs;
    try {
        localStorage.setItem(APP_ENTRY_LEAVE_TIME_KEY, '0');
        localStorage.setItem(APP_ENTRY_LAST_ALIVE_KEY, String(nowTs));
    } catch (e) {}
}

function checkAppEntryAccess(nowTs = Date.now(), options = {}) {
    const useLastAliveFallback = Boolean(options && options.useLastAliveFallback);
    loadAppEntryAuthState();
    if (!isAppEntryQuizPassed) return false;

    const refTs = lastAppEntryLeaveTimestamp > 0
        ? lastAppEntryLeaveTimestamp
        : (useLastAliveFallback ? lastAppEntryAliveTimestamp : 0);

    if (refTs > 0) {
        const elapsedMs = nowTs - refTs;
        if (elapsedMs >= APP_ENTRY_SKIP_WINDOW_MS) {
            isAppEntryQuizPassed = false;
            lastAppEntryLeaveTimestamp = 0;
            lastAppEntryAliveTimestamp = 0;
            try {
                localStorage.setItem(APP_ENTRY_QUIZ_PASSED_KEY, 'false');
                localStorage.setItem(APP_ENTRY_LEAVE_TIME_KEY, '0');
                localStorage.setItem(APP_ENTRY_LAST_ALIVE_KEY, '0');
            } catch (e) {}
            console.log(`[게임 시작 인증 만료] 이탈 후 ${Math.round(elapsedMs / 1000)}초 경과하여 인증이 만료되었습니다.`);
            return false;
        }
    }
    return true;
}

function isAppEntryQuizPending() {
    return !checkAppEntryAccess();
}

function handleAppEntryLeave(nowTs = Date.now()) {
    loadAppEntryAuthState();
    if (isAppEntryQuizPassed) {
        lastAppEntryLeaveTimestamp = nowTs;
        lastAppEntryAliveTimestamp = nowTs;
        try {
            localStorage.setItem(APP_ENTRY_LEAVE_TIME_KEY, String(nowTs));
            localStorage.setItem(APP_ENTRY_LAST_ALIVE_KEY, String(nowTs));
        } catch (e) {}
        console.log(`[게임 이탈 기록] ${new Date(nowTs).toLocaleTimeString()} (1분 내 재접속 시 퀴즈 스킵 가능)`);
    } else {
        lastAppEntryLeaveTimestamp = 0;
        lastAppEntryAliveTimestamp = 0;
        try {
            localStorage.setItem(APP_ENTRY_LEAVE_TIME_KEY, '0');
            localStorage.setItem(APP_ENTRY_LAST_ALIVE_KEY, '0');
        } catch (e) {}
    }
}

const APP_ENTRY_GATE_TOAST_MESSAGE = '단어퀴즈를 풀어야 게임 진행이 가능합니다.';
const APP_ENTRY_GATE_TOAST_DURATION_MS = 3000;

function handleAppEntryResume(nowTs = Date.now()) {
    if (checkAppEntryAccess(nowTs, { useLastAliveFallback: false })) {
        markAppEntryActive(nowTs);
        return true;
    }
    if (currentAppActiveTab !== 'quiz') {
        if (typeof showToast === 'function') {
            showToast(APP_ENTRY_GATE_TOAST_MESSAGE, APP_ENTRY_GATE_TOAST_DURATION_MS);
        }
        switchTab('quiz', { suppressQuizSetToast: true });
    }
    return false;
}

function initAppEntryGate(nowTs = Date.now()) {
    if (!checkAppEntryAccess(nowTs, { useLastAliveFallback: true })) {
        console.log("[게임 시작 가드] 최초 접속 또는 1분 초과 재접속 -> 단어퀴즈 탭으로 시작");
        if (typeof showToast === 'function') {
            showToast(APP_ENTRY_GATE_TOAST_MESSAGE, APP_ENTRY_GATE_TOAST_DURATION_MS);
        }
        switchTab('quiz', { suppressQuizSetToast: true });
        return false;
    }

    // 1분 이내 재접속: 퀴즈 스킵 가능
    markAppEntryActive(nowTs);
    let savedTab = '';
    try {
        savedTab = localStorage.getItem(APP_ENTRY_LAST_TAB_KEY) || '';
    } catch (e) {}

    const allowedDirectTabs = ['deck', 'squad', 'match', 'fame', 'quiz'];
    const canEnterMarket = (typeof checkMarketAccess === 'function') ? checkMarketAccess() : false;

    let targetTab = 'deck';
    if (allowedDirectTabs.includes(savedTab)) {
        targetTab = savedTab;
    } else if (savedTab === 'market' && canEnterMarket) {
        targetTab = 'market';
    } else if (!savedTab && canEnterMarket) {
        targetTab = 'market';
    }

    console.log(`[게임 시작 가드] 1분 내 재접속 확인 -> 퀴즈 스킵 (${targetTab} 탭 진입)`);
    switchTab(targetTab);
    return true;
}

function switchTab(tabName, options = {}) {
    if (tabName === 'pack') tabName = 'market';

    if (tabName === 'friend') {
        if (typeof showToast === 'function') {
            showToast('🌱 데이터 절약을 위해 친구 탭이 일시 비활성화되었습니다.');
        }
        return;
    }

    let suppressQuizSetToast = Boolean(options && options.suppressQuizSetToast);

    // 게임 시작 진입 퀴즈 가드: 미인증 또는 1분 초과 재접속 시 토스트 안내 후 단어 퀴즈 탭으로 고정
    if (tabName !== 'quiz') {
        if (typeof checkAppEntryAccess === 'function' && !checkAppEntryAccess()) {
            console.log("[게임 시작 가드] 진입 퀴즈 미완료 또는 1분 경과 -> 단어퀴즈 탭 유지");
            if (typeof showToast === 'function') {
                showToast(APP_ENTRY_GATE_TOAST_MESSAGE, APP_ENTRY_GATE_TOAST_DURATION_MS);
            }
            if (currentAppActiveTab === 'quiz') {
                return;
            }
            tabName = 'quiz';
            suppressQuizSetToast = true;
        }
    }

    // 이적시장 탭 접근 가드: 미인증 또는 1분 경과 시 단어 퀴즈 탭으로 강제 이동
    if (tabName === 'market') {
        if (typeof checkMarketAccess === 'function' && !checkMarketAccess()) {
            console.log("[이적시장 가드] 인증 미완료 또는 1분 경과 -> 단어퀴즈 탭으로 전환");
            if (typeof showToast === 'function') {
                showToast("📝 이적시장에 입장하려면 단어 퀴즈 1세트(5문제)를 완료해야 합니다.", 3000);
            }
            tabName = 'quiz';
            suppressQuizSetToast = true;
        }
    }

    // 이적시장 탭 이탈 시 타임스탬프 기록 (1분 쿨다운 체크용)
    if (currentAppActiveTab === 'market' && tabName !== 'market') {
        if (typeof handleMarketTabLeave === 'function') {
            handleMarketTabLeave();
        }
    }
    currentAppActiveTab = tabName;
    try {
        localStorage.setItem(APP_ENTRY_LAST_TAB_KEY, tabName);
    } catch (e) {}

    const tabs = {
        'market': {
            btn: document.getElementById('tabMarketBtn') || document.getElementById('tabPackBtn'),
            section: document.getElementById('marketSection') || document.getElementById('packSection')
        },
        'quiz': {
            btn: document.getElementById('tabQuizBtn'),
            section: document.getElementById('quizSection')
        },
        'deck': {
            btn: document.getElementById('tabDeckBtn'),
            section: document.getElementById('deckSection')
        },
        'squad': {
            btn: document.getElementById('tabSquadBtn'),
            section: document.getElementById('squadSection')
        },
        'match': {
            btn: document.getElementById('tabMatchBtn'),
            section: document.getElementById('matchSection')
        },
        'fame': {
            btn: document.getElementById('tabFameBtn'),
            section: document.getElementById('fameSection')
        },
        'friend': {
            btn: document.getElementById('tabFriendBtn'),
            section: document.getElementById('friendSection')
        }
    };

    Object.keys(tabs).forEach(key => {
        if (tabs[key].btn && tabs[key].section) {
            if (key === tabName) {
                tabs[key].btn.classList.add('active');
                tabs[key].section.classList.add('active');
            } else {
                tabs[key].btn.classList.remove('active');
                tabs[key].section.classList.remove('active');
            }
        }
    });

    if (tabName === 'market') {
        if (typeof initMarketTab === 'function') {
            initMarketTab();
        }
    } else if (tabName === 'deck') {
        renderDeck();
    } else if (tabName === 'squad') {
        renderSquadFormation();
    } else if (tabName === 'match') {
        switchMatchSubTab('league');
    } else if (tabName === 'quiz') {
        const needsFreshGateQuiz = (typeof checkAppEntryAccess === 'function' && !checkAppEntryAccess()) ||
            (typeof checkMarketAccess === 'function' && !checkMarketAccess());
        if (typeof quizQueue === 'undefined' || !quizQueue || quizQueue.length === 0 || (quizSolvedCount >= 5 && needsFreshGateQuiz)) {
            initQuizRound();
        } else {
            const completeOverlay = document.getElementById('quizCompleteOverlay');
            if (quizSolvedCount >= 5) {
                if (completeOverlay) completeOverlay.style.display = 'flex';
            } else {
                if (completeOverlay) completeOverlay.style.display = 'none';
                renderQuizCurrent();
            }
        }
        renderUserLevel();
        if (!suppressQuizSetToast && typeof showQuizSetToast === 'function') {
            showQuizSetToast();
        }
    } else if (tabName === 'fame') {
        renderHallOfFame();
    } else if (tabName === 'friend') {
        if (typeof initFriendTab === 'function') {
            initFriendTab();
        }
    }
    
    // 수석코치 조언 플로팅 버튼 노출 제어
    if (typeof updateFloatingAdvisorBtnVisibility === 'function') {
        updateFloatingAdvisorBtnVisibility(tabName);
    }
    
    renderUserPoints(); // Ensure header points are sync'd
}

// 리그에 따른 상단 헤더 로고 엠블럼 동적 갱신
function updateAppLogo() {
    const logoImg = document.getElementById('appLogoImg') || document.querySelector('#appLogo img');
    if (!logoImg) return;
    
    if (typeof LEAGUE_CONFIGS !== 'undefined' && typeof currentLeagueId !== 'undefined' && LEAGUE_CONFIGS[currentLeagueId]) {
        const config = LEAGUE_CONFIGS[currentLeagueId];
        logoImg.src = config.userTeamEmblem;
        logoImg.alt = config.userTeamName;
    } else if (typeof currentLeagueId !== 'undefined' && currentLeagueId === 'epl') {
        logoImg.src = 'img/mark_liverpool.png';
        logoImg.alt = '리버풀 FC';
    } else if (typeof currentLeagueId !== 'undefined' && currentLeagueId === 'jleague') {
        logoImg.src = 'img/mark_tokyo.png';
        logoImg.alt = 'FC 도쿄';
    } else {
        logoImg.src = 'img/mark_jb.svg';
        logoImg.alt = '전북 현대';
    }
}

// 리그에 따른 경기 서브 탭 텍스트 및 UI 갱신 (모든 리그에서 FA컵 및 챔스로 통일)
function updateMatchSubTabsUI() {
    const btnCup = document.getElementById('matchSubTabCup');
    const btnAcl = document.getElementById('matchSubTabAcl');
    if (!btnCup || !btnAcl) return;
    
    btnCup.innerHTML = `<i class="fa-solid fa-gem"></i><span>FA컵</span>`;
    btnCup.style.opacity = '1';
    
    btnAcl.innerHTML = `<i class="fa-solid fa-star"></i><span>챔스</span>`;
    btnAcl.style.opacity = '1';
}

// 경기진행 하위 탭 전환 함수
function switchMatchSubTab(tabId, isDevEntry = false) {
    const subTabs = {
        'league': {
            btn: document.getElementById('matchSubTabLeague'),
            layout: document.getElementById('matchLayoutLeague')
        },
        'cup': {
            btn: document.getElementById('matchSubTabCup'),
            layout: document.getElementById('matchLayoutCup')
        },
        'acl': {
            btn: document.getElementById('matchSubTabAcl'),
            layout: document.getElementById('matchLayoutAcl')
        },
        'friendly': {
            btn: document.getElementById('matchSubTabFriendly'),
            layout: document.getElementById('matchLayoutFriendly')
        },
        'national': {
            btn: document.getElementById('matchSubTabNational'),
            layout: document.getElementById('matchLayoutNational')
        }
    };

    Object.keys(subTabs).forEach(key => {
        const item = subTabs[key];
        if (item.btn && item.layout) {
            if (key === tabId) {
                item.btn.classList.add('active');
                // 리그, 친선경기, 코리아컵, 아챔은 기존 .match-layout(flex)을 사용하므로 flex로 보여주고, 나머지는 block
                item.layout.style.display = (key === 'league' || key === 'friendly' || key === 'cup' || key === 'acl' || key === 'national') ? 'flex' : 'block';
                item.layout.classList.add('active');
            } else {
                item.btn.classList.remove('active');
                item.layout.style.display = 'none';
                item.layout.classList.remove('active');
            }
        }
    });

    // 하위 탭 진입 시 전용 연동 호출
    if (tabId === 'friendly') {
        if (typeof initChallengeState === 'function') {
            initChallengeState();
        } else if (typeof initFriendlyMatchState === 'function') {
            initFriendlyMatchState();
        }
    } else if (tabId === 'league') {
        if (typeof syncJeonbukOvr === 'function') syncJeonbukOvr();
        if (typeof updateMatchPreviewBoard === 'function') updateMatchPreviewBoard();
        if (typeof renderLeagueTable === 'function') renderLeagueTable();
        if (typeof updateNationalNextSeasonAction === 'function') updateNationalNextSeasonAction();
    } else if (tabId === 'cup') {
        if (typeof initCupTab === 'function') initCupTab();
    } else if (tabId === 'acl') {
        if (typeof initAclTab === 'function') initAclTab();
    } else if (tabId === 'national') {
        if (typeof renderNationalMode === 'function') renderNationalMode();
    }

    // 클릭 사운드 피드백 (sound.js 연계)
    if (typeof playClickSound === 'function') {
        try {
            playClickSound();
        } catch (e) {
            console.warn("Sound play failed:", e);
        }
    }
}

// 10. INITIALIZATION
document.addEventListener('DOMContentLoaded', () => {
    if (typeof loadDifficultyConfig === 'function') {
        loadDifficultyConfig();
    }
    updateGlowTheme();
    updateTotalCardCount();
    renderSquadFormation(); // Initialize squad pitch rendering
    initLeague();           // Initialize K League Standing & Fixtures
    if (typeof updateAppLogo === 'function') updateAppLogo();
    if (typeof updateMatchSubTabsUI === 'function') updateMatchSubTabsUI();
    if (typeof initCup === 'function') initCup(); // Initialize KFA Cup State
    if (typeof initAcl === 'function') initAcl(); // Initialize ACL State
    renderUserPoints();     // Sync user gacha points on load
    // CARDS_DATABASE 포지션 유효성 검사 (ST, LW, RW, CM, CB, LB, RB, GK)
    try {
        const VALID_POSITIONS = ['ST', 'LW', 'RW', 'CM', 'CB', 'LB', 'RB', 'GK', 'CAM', 'AM'];
        Object.keys(CARDS_DATABASE).forEach(cardId => {
            const card = CARDS_DATABASE[cardId];
            if (card && card.position && !VALID_POSITIONS.includes(card.position)) {
                console.error(`[FC STAR 포지션 제한 오류] 카드 ID '${cardId}' (${card.name})의 포지션 '${card.position}'은(는) 허용되지 않는 값입니다. 'ST, LW, RW, CM, CB, LB, RB, GK, CAM, AM' 중 하나여야 합니다.`);
            }
        });
    } catch (e) {
        console.warn("Card database position assertion skipped:", e);
    }
    
    // Register PWA Service Worker (updateViaCache: 'all'로 브라우저 HTTP 재확인 절약)
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('sw.js', { updateViaCache: 'all' })
                .then(reg => {
                    window.__fcSwReg = reg;
                    if (window.OfflineSync && typeof window.OfflineSync.attachServiceWorker === 'function') {
                        window.OfflineSync.attachServiceWorker(reg);
                    }
                    console.log('Service Worker registered successfully!', reg);
                })
                .catch(err => console.error('Service Worker registration failed.', err));
        });
    }
    
    // Bind Enter key to quiz input
    const quizInput = document.getElementById('quizAnswerInput');
    if (quizInput) {
        quizInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                if (e.isComposing || e.keyCode === 229) return;
                submitQuizAnswer();
            }
        });
    }


    // 화면 이탈(백그라운드/다른 창 전환) 및 복귀 시 게임 시작 / 이적시장 1분 타이머 연동
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            handleAppEntryLeave();
            if (currentAppActiveTab === 'market' && typeof handleMarketTabLeave === 'function') {
                handleMarketTabLeave();
            }
        } else {
            handleAppEntryResume();
        }
    });

    // 강제 종료(스와이프 종료 등) 대비 10초 주기 생존 하트비트 기록
    if (appEntryHeartbeatTimer) clearInterval(appEntryHeartbeatTimer);
    appEntryHeartbeatTimer = setInterval(() => {
        if (!document.hidden && isAppEntryQuizPassed) {
            markAppEntryActive();
        }
    }, 10000);
    
    // Bind Enter key to Auth Input
    const authPwInput = document.getElementById('authUserPasswordInput');
    if (authPwInput) {
        authPwInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                handleAuthSubmit();
            }
        });
    }
    
    document.getElementById('appLogo').addEventListener('click', () => {
        initAudio();
    });
    
    // 오프라인-퍼스트 자동 세션 복원: 마지막 로그인/게스트 계정이 있으면 서버 통신 없이 즉시 진입
    let restoredOffline = false;
    try {
        if (typeof restoreOfflineSessionOnBoot === 'function') {
            restoredOffline = restoreOfflineSessionOnBoot();
        }
    } catch (e) {
        console.warn("오프라인 세션 복원 실패:", e);
        restoredOffline = false;
    }

    if (!restoredOffline) {
        try {
            localStorage.removeItem('fc_star_current_user');
            currentUser = null;
        } catch (e) {}
        setTimeout(() => {
            openAuthModal(true);
        }, 200);
    }

    // 게임 시작 퀴즈 게이트 초기화 (세션 복원 후 실행하여 복원된 계정 기준으로 진입 탭 결정)
    initAppEntryGate();
    
    // 모바일 브라우저 뒤로가기 버튼 더블클릭 종료 연동
    initMobileBackButtonControl();

    // 페이지를 닫거나 이탈할 때 이탈 시각 기록 및 최종 데이터 세이브
    const onAppExit = () => {
        handleAppEntryLeave();
        if (currentAppActiveTab === 'market' && typeof handleMarketTabLeave === 'function') {
            handleMarketTabLeave();
        }
        if (typeof saveUserProgress === 'function') {
            saveUserProgress();
        }
    };
    window.addEventListener('pagehide', onAppExit);
    window.addEventListener('beforeunload', onAppExit);
});

// 모바일 브라우저 뒤로가기 버튼 제어 (두 번 눌러 종료 & 모달 닫기)
let lastBackPressTime = 0;

function initMobileBackButtonControl() {
    // 최초 더미 히스토리 푸시
    history.pushState({ page: 'main' }, '');

    window.addEventListener('popstate', (event) => {
        // 활성화된 모달/레이어가 있다면 닫음
        const closedAny = checkAndCloseActiveModal();

        if (closedAny) {
            // 모달을 닫았으므로 히스토리 뎁스 유지
            history.pushState({ page: 'main' }, '');
        } else {
            // 모달이 없는 상태에서 뒤로가기 감지: 2초 내 더블 클릭 시 종료
            const now = Date.now();
            if (now - lastBackPressTime < 2000) {
                // 더블 클릭 시 히스토리를 한 단계 더 뒤로 이동시켜 실제 브라우저 종료/이전 페이지 이동을 허용
                history.back();
            } else {
                lastBackPressTime = now;
                if (typeof showToast === 'function') {
                    showToast("이전 버튼을 한 번 더 누르면 종료됩니다.");
                }
                // 뒤로가기 차단을 유지하기 위해 다시 히스토리 푸시
                history.pushState({ page: 'main' }, '');
            }
        }
    });
}

function checkAndCloseActiveModal() {
    const modals = [
        { id: 'drawerOverlay', active: (el) => el.classList.contains('active'), close: () => { if (typeof closeDrawer === 'function') closeDrawer(); } },
        { id: 'formationModal', active: (el) => el.classList.contains('active'), close: () => { if (typeof closeFormationModal === 'function') closeFormationModal(); } },
        { id: 'squadNumberModal', active: (el) => el.classList.contains('active'), close: () => { if (typeof closeSquadNumberModal === 'function') closeSquadNumberModal(); } },
        { id: 'authModal', active: (el) => el.classList.contains('active'), close: () => { if (typeof closeAuthModal === 'function') closeAuthModal(); } },
        { id: 'activityReportModal', active: (el) => el.classList.contains('active'), close: () => { if (typeof closeActivityReportModal === 'function') closeActivityReportModal(); } },
        { id: 'deckUpgradeModal', active: (el) => el.classList.contains('active') || el.style.display === 'flex', close: () => { if (typeof closeDeckUpgradeModal === 'function') closeDeckUpgradeModal(); } },
        { id: 'levelRewardModal', active: (el) => el.classList.contains('active'), close: () => { if (typeof closeLevelRewardModal === 'function') closeLevelRewardModal(); } },
        { id: 'friendlyMatchModal', active: (el) => el.style.display === 'flex' || el.classList.contains('active'), close: () => { if (typeof closeFriendlyMatchModal === 'function') closeFriendlyMatchModal(); } },
        { id: 'friendlyCloseModal', active: (el) => el.style.display === 'flex' || el.classList.contains('active'), close: () => { if (typeof closeFriendlyCloseModal === 'function') closeFriendlyCloseModal(); } },
        { id: 'revealModal', active: (el) => el.classList.contains('active'), close: () => { if (typeof closeRevealModal === 'function') closeRevealModal(); } },
        { id: 'updateLogModal', active: (el) => el.classList.contains('active'), close: () => { if (typeof closeUpdateLogModal === 'function') closeUpdateLogModal(); } },
        { id: 'advisorModal', active: (el) => el.classList.contains('active'), close: () => { if (typeof closeCoachAdvisorModal === 'function') closeCoachAdvisorModal(); } },
        { id: 'hardModeExplainModal', active: (el) => el.classList.contains('active') || el.style.display === 'flex', close: () => { if (typeof closeHardModeExplainModal === 'function') closeHardModeExplainModal(); } },
        { id: 'hardModeEntryModal', active: (el) => el.classList.contains('active') || el.style.display === 'flex', close: () => { if (typeof closeHardModeEntryModal === 'function') closeHardModeEntryModal(); } },
        { id: 'leagueTransferModal', active: (el) => el.classList.contains('active') || el.style.display === 'flex', close: () => { if (typeof closeLeagueTransferModal === 'function') closeLeagueTransferModal(); } },
        { id: 'achievementDetailModal', active: (el) => el.style.display === 'flex' || el.classList.contains('active'), close: () => { if (typeof closeAchievementModal === 'function') closeAchievementModal(); } }
    ];

    for (const m of modals) {
        const el = document.getElementById(m.id);
        if (el && m.active(el)) {
            m.close();
            return true;
        }
    }
    return false;
}

function openUpdateLogModal() {
    const modal = document.getElementById('updateLogModal');
    if (modal) modal.classList.add('active');
}

function closeUpdateLogModal() {
    const modal = document.getElementById('updateLogModal');
    if (modal) modal.classList.remove('active');
}

// ==========================================================================
// HARD MODE SYSTEM & SUB-TABS MANAGEMENT
// ==========================================================================

// 명예의 전당 하위 탭 전환
function switchFameSubTab(subTabName) {
    if (subTabName === 'hard' && !isHardMode) {
        openHardModeExplainModal();
        return;
    }
    
    if (subTabName === 'hell') {
        alert("준비중인 기능입니다!");
        return;
    }

    
    // active 탭 클래스 처리
    const btns = document.querySelectorAll('.fame-sub-btn');
    btns.forEach(btn => {
        if (btn.id === 'fameSubTab' + subTabName.charAt(0).toUpperCase() + subTabName.slice(1)) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    // layout 뷰 토글
    const layouts = ['Normal', 'Hard', 'Hell', 'Achievements', 'National'];
    layouts.forEach(l => {
        const layoutEl = document.getElementById('fameLayout' + l);
        if (layoutEl) {
            if (l.toLowerCase() === subTabName.toLowerCase()) {
                layoutEl.style.display = 'block';
                layoutEl.classList.add('active');
            } else {
                layoutEl.style.display = 'none';
                layoutEl.classList.remove('active');
            }
        }
    });

    // 리그 선택 탭 바 토글 (일반/어려움 모드에서만 표시)
    const leagueTabs = document.querySelector('.fame-league-tabs');
    if (leagueTabs) {
        leagueTabs.style.display = (subTabName === 'normal' || subTabName === 'hard') ? 'flex' : 'none';
    }
    
    if (subTabName === 'normal') {
        renderHallOfFameSub('normal');
    } else if (subTabName === 'hard') {
        renderHallOfFameSub('hard');
    } else if (subTabName === 'achievements') {
        if (typeof renderAchievements === 'function') {
            renderAchievements();
        }
    } else if (subTabName === 'national' && typeof renderNationalHallOfFame === 'function') {
        renderNationalHallOfFame();
    }

    
    if (typeof playClickSound === 'function') {
        try { playClickSound(); } catch (e) {}
    }
}

// 어려움 모드 안내 모달 제어 함수군
function openHardModeExplainModal() {
    const modal = document.getElementById('hardModeExplainModal');
    if (modal) {
        modal.style.display = 'flex';
        modal.classList.add('active');
    }
}

function closeHardModeExplainModal() {
    const modal = document.getElementById('hardModeExplainModal');
    if (modal) {
        modal.style.display = 'none';
        modal.classList.remove('active');
    }
}

function proceedToHardModeEntry() {
    closeHardModeExplainModal();
    openHardModeEntryModal();
}

// 어려움 진입 모달 오픈
function openHardModeEntryModal() {
    const modal = document.getElementById('hardModeEntryModal');
    if (!modal) return;
    
    // 현재 포메이션에 배치된 선수들 추출
    const squadCardIds = Object.values(squadFormation).filter(id => id);
    
    if (squadCardIds.length < 11) {
        alert("포메이션에 11명의 선수가 모두 배치되어 있어야 어려움 모드에 진입할 수 있습니다.\n포메이션 메뉴에서 선수를 모두 기용해주세요.");
        return;
    }
    
    // squadCardIds의 중복 제거 및 유효성 검사
    const uniqueIds = Array.from(new Set(squadCardIds));
    if (uniqueIds.length < 11) {
        alert("포메이션에 중복된 선수가 기용되어 있습니다. 11명의 서로 다른 선수를 기용해주세요.");
        return;
    }
    
    modal.style.display = 'flex';
    modal.classList.add('active');
    
    // HTML 목록 그리기
    const listEl = document.getElementById('hardModeSquadList');
    if (listEl) {
        listEl.innerHTML = '';
        uniqueIds.forEach(cardId => {
            const cardObj = playerDeck[cardId];
            if (!cardObj) return;
            
            const cardData = cardObj.card;
            const awakeningText = cardObj.awakening > 0 ? ` (+${cardObj.awakening})` : '';
            
            listEl.innerHTML += `
                <label style="display: flex; align-items: center; justify-content: space-between; background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.08); padding: 0.65rem 1rem; border-radius: 12px; cursor: pointer; transition: all 0.2s;" class="hard-mode-checkbox-label">
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <input type="checkbox" name="hardModeSquadCards" value="${cardId}" onchange="onHardModeCardSelectChange()" style="width: 18px; height: 18px; cursor: pointer; accent-color: #ff3e6c;">
                        <span style="font-size: 0.9rem; font-weight: 700; color: #fff;">${cardData.name} (${typeof formatCardPosition === 'function' ? formatCardPosition(cardData.position) : (cardData.position === 'CAM' ? 'AM' : cardData.position)})${awakeningText}</span>
                    </div>
                    <span style="font-size: 0.8rem; font-weight: 800; color: #ffd700;">OVR ${cardData.rating + (cardObj.awakening * 2)}</span>
                </label>
            `;
        });
    }
    
    // 드롭다운 초기화
    updateHardModeTargetSelect([]);
}

// 체크박스 선택 변경 핸들러
function onHardModeCardSelectChange() {
    const checkedBoxes = document.querySelectorAll('input[name="hardModeSquadCards"]:checked');
    const selectedIds = Array.from(checkedBoxes).map(cb => cb.value);
    
    // 스타일 업데이트 (선택된 항목 테두리 강조)
    const labels = document.querySelectorAll('.hard-mode-checkbox-label');
    labels.forEach(label => {
        const cb = label.querySelector('input[type="checkbox"]');
        if (cb && cb.checked) {
            label.style.borderColor = '#ff3e6c';
            label.style.background = 'rgba(255, 62, 108, 0.05)';
        } else {
            label.style.borderColor = 'rgba(255, 255, 255, 0.08)';
            label.style.background = 'rgba(255, 255, 255, 0.03)';
        }
    });

    // 선택 제한 (최대 3명)
    if (selectedIds.length > 3) {
        alert("최대 3명의 선수만 선택할 수 있습니다.");
        // 가장 마지막에 선택된 것 취소
        const lastChecked = checkedBoxes[checkedBoxes.length - 1];
        if (lastChecked) {
            lastChecked.checked = false;
            // 강제로 트리거
            onHardModeCardSelectChange();
            return;
        }
    }
    
    updateHardModeTargetSelect(selectedIds);
}

// 6강화 타겟 드롭다운 갱신
function updateHardModeTargetSelect(selectedIds) {
    const selectEl = document.getElementById('hardModeTargetCard');
    if (!selectEl) return;
    
    if (selectedIds.length === 0) {
        selectEl.innerHTML = '<option value="">이적할 선수를 먼저 선택하세요</option>';
        return;
    }
    
    selectEl.innerHTML = '<option value="">★6 각성 강화 보상을 받을 선수 선택 (1명)</option>';
    selectedIds.forEach(cardId => {
        const cardObj = playerDeck[cardId];
        if (cardObj) {
            selectEl.innerHTML += `<option value="${cardId}">${cardObj.card.name}</option>`;
        }
    });
}

// 어려움 모드 진입 모달 닫기
function closeHardModeEntryModal() {
    const modal = document.getElementById('hardModeEntryModal');
    if (modal) {
        modal.style.display = 'none';
        modal.classList.remove('active');
    }
}

// 어려움 모드 최종 진입 완료 처리
function submitHardModeEntry() {
    const checkedBoxes = document.querySelectorAll('input[name="hardModeSquadCards"]:checked');
    const selectedIds = Array.from(checkedBoxes).map(cb => cb.value);
    
    if (selectedIds.length !== 3) {
        alert("어려움 모드에 진입하기 위해 정확히 3명의 선수를 선택하셔야 합니다.");
        return;
    }
    
    const targetCardId = document.getElementById('hardModeTargetCard').value;
    if (!targetCardId) {
        alert("★6 각성 혜택을 적용할 선수를 1명 선택해주세요.");
        return;
    }
    
    const confirmFinal = confirm(
        "정말로 어려움 모드에 진입하시겠습니까?\n\n" +
        "[주의 및 규칙 확인]\n" +
        "- 선택한 3명 이외의 모든 카드와 리그/컵/아챔 성적이 전면 리셋됩니다.\n" +
        "- 지정하신 1명의 선수가 ★6 각성(최종 강화) 상태로 지급됩니다.\n" +
        "- 진입 선물 보너스로 10 FP 및 월드클래스 '리오넬 메시' 카드가 지급됩니다.\n" +
        "- 승리가 약간 어려워집니다 (공격 찬스 확률 -5%).\n" +
        "- 단어 퀴즈 클리어 시 2포인트를 줍니다.\n\n" +
        "이대로 어려움 모드를 시작하시겠습니까?"
    );
    if (!confirmFinal) return;
    
    // 1. 덱 필터링 (선택된 3명 제외 삭제)
    const newDeck = {};
    selectedIds.forEach(cardId => {
        if (playerDeck[cardId]) {
            newDeck[cardId] = playerDeck[cardId];
        }
    });
    playerDeck = newDeck;
    
    // 2. 1명 ★6 강화 혜택 적용
    if (playerDeck[targetCardId]) {
        playerDeck[targetCardId].awakening = 6;
        playerDeck[targetCardId].quantity = 1;
    }
    
    // 2.5. 어려움 모드 진입 보상으로 월드 클래스 카드(리오넬 메시) 지급
    const messiId = "lionel_messi";
    if (typeof CARDS_DATABASE !== 'undefined' && CARDS_DATABASE[messiId]) {
        playerDeck[messiId] = {
            card: CARDS_DATABASE[messiId],
            quantity: 1,
            awakening: 0
        };
    }
    
    // 3. 포메이션 초기화 (3명 제외 포지션 비우기)
    Object.keys(squadFormation).forEach(pos => {
        const currentId = squadFormation[pos];
        if (currentId && !selectedIds.includes(currentId)) {
            delete squadFormation[pos];
        }
    });
    
    // squadFormations의 모든 포메이션도 동일하게 3명 제외하고 제거 처리
    if (typeof squadFormations === 'object') {
        Object.keys(squadFormations).forEach(fKey => {
            const form = squadFormations[fKey];
            if (form && typeof form === 'object') {
                Object.keys(form).forEach(pos => {
                    const id = form[pos];
                    if (id && !selectedIds.includes(id)) {
                        delete form[pos];
                    }
                });
            }
        });
    }
    
    // squadBenches의 모든 포메이션 후보도 동일하게 3명 제외하고 제거 처리
    if (typeof squadBenches === 'object' && squadBenches) {
        Object.keys(squadBenches).forEach(fKey => {
            const bench = squadBenches[fKey];
            if (bench && typeof bench === 'object') {
                Object.keys(bench).forEach(slot => {
                    const id = bench[slot];
                    if (id && !selectedIds.includes(id)) {
                        delete bench[slot];
                    }
                });
            }
        });
        if (typeof squadBench !== 'undefined' && typeof currentFormation !== 'undefined') {
            squadBench = squadBenches[currentFormation] || {};
        }
    }

    // 4. 모드 전환 및 진입 선물 10 FP 지급
    isHardMode = true;
    if (typeof userPoints !== 'undefined') {
        userPoints += 10;
    } else {
        userPoints = 10;
    }
    
    // 5. 진행 상태 초기화 (시즌 리셋)
    leagueRound = 1;
    if (typeof resetLeagueSeasonState === 'function') {
        resetLeagueSeasonState();
    } else {
        // Fallback
        initLeague();
    }
    
    // 컵, 아챔 로컬 저장 데이터 클리어
    try {
        localStorage.removeItem('fc_star_cup_state');
        localStorage.removeItem('fc_star_acl_state');
        if (typeof initCup === 'function') initCup();
        if (typeof initAcl === 'function') initAcl();
    } catch(e) {}
    
    // 6. LocalStorage 동기화
    try {
        localStorage.setItem('fc_star_is_hard_mode', 'true');
        localStorage.setItem('fc_star_player_deck', JSON.stringify(playerDeck));
        localStorage.setItem('fc_star_squad_formations', JSON.stringify(squadFormations));
        localStorage.setItem('fc_star_squad_formation', JSON.stringify(squadFormation));
        localStorage.setItem('fc_star_league_round', '1');
        localStorage.setItem('fc_star_user_points', userPoints.toString());
    } catch(e) {}
    
    // 7. 클라우드 백업
    if (typeof saveUserProgress === 'function') {
        saveUserProgress();
    }
    
    // 8. 모달 닫기
    closeHardModeEntryModal();
    
    // 9. UI 전면 리프레시
    renderUserPoints();
    updateTotalCardCount();
    renderDeck();
    renderSquadFormation();
    if (typeof syncJeonbukOvr === 'function') syncJeonbukOvr();
    if (typeof updateMatchPreviewBoard === 'function') updateMatchPreviewBoard();
    if (typeof renderLeagueTable === 'function') renderLeagueTable();
    if (typeof renderLeagueStats === 'function') renderLeagueStats();
    
    // 10. 명예의 전당 탭으로 전환하여 어려움 모드 탭 활성화 확인
    switchFameSubTab('hard');
    
    // 파티클 축하 효과
    if (typeof celebrateQuizSuccess === 'function') {
        celebrateQuizSuccess();
    }
    
    // 테마 후광(Glow) 갱신
    updateGlowTheme();
    
    alert(`🔥 어려움 모드가 시작되었습니다! 🔥\n★6 각성 강화 혜택, 진입 선물 10 FP, 그리고 월드클래스 '리오넬 메시' 카드가 지급되었습니다!\n주력 선수를 앞세워 리그 정상을 향해 도전해보세요!`);
}

// 어려움/지옥모드 상태에 따른 팀 엠블럼 후광(Glow) 테마 갱신 헬퍼
function updateGlowTheme() {
    if (typeof isHardMode !== 'undefined' && isHardMode) {
        document.body.classList.add('hard-mode');
        document.body.classList.remove('hell-mode');
    } else if (typeof isHellMode !== 'undefined' && isHellMode) {
        document.body.classList.add('hell-mode');
        document.body.classList.remove('hard-mode');
    } else {
        document.body.classList.remove('hard-mode');
        document.body.classList.remove('hell-mode');
    }
}
