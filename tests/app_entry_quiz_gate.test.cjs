// tests/app_entry_quiz_gate.test.cjs - 게임 시작 퀴즈 게이트 및 1분 내 재접속 스킵 검증 테스트
const assert = require('assert');
const fs = require('fs');
const vm = require('vm');

const appSrc = fs.readFileSync('app.js', 'utf8');
const quizSrc = fs.readFileSync('quiz.js', 'utf8');

function createAppGateContext(options = {}) {
    const storage = new Map();
    const toasts = [];
    const elements = new Map();
    let quizInitCount = 0;
    let renderQuizCount = 0;
    let quizSetToastCount = 0;
    let marketAccessAllowed = Boolean(options.marketAccessAllowed);

    function makeEl(id) {
        return {
            id,
            style: {},
            classList: {
                _set: new Set(),
                add(c) { this._set.add(c); },
                remove(c) { this._set.delete(c); },
                contains(c) { return this._set.has(c); }
            },
            addEventListener() {}
        };
    }

    [
        'tabMarketBtn', 'marketSection',
        'tabQuizBtn', 'quizSection',
        'tabDeckBtn', 'deckSection',
        'tabSquadBtn', 'squadSection',
        'tabMatchBtn', 'matchSection',
        'tabFameBtn', 'fameSection',
        'tabFriendBtn', 'friendSection',
        'quizCompleteOverlay', 'appLogo'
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
        parseInt,
        setTimeout: () => 1,
        clearTimeout: () => {},
        setInterval: () => 1,
        clearInterval: () => {},
        localStorage: {
            getItem: (k) => (storage.has(k) ? storage.get(k) : null),
            setItem: (k, v) => storage.set(k, String(v)),
            removeItem: (k) => storage.delete(k)
        },
        document: {
            hidden: false,
            getElementById: (id) => elements.get(id) || null,
            querySelector: () => null,
            addEventListener: () => {}
        },
        window: {},
        navigator: {},
        history: { pushState() {}, back() {} },
        quizQueue: [{ word: 'apple', meaning: '사과' }],
        quizSolvedCount: options.quizSolvedCount ?? 0,
        initQuizRound: () => {
            quizInitCount += 1;
            context.quizSolvedCount = 0;
        },
        renderQuizCurrent: () => { renderQuizCount += 1; },
        showQuizSetToast: () => {
            quizSetToastCount += 1;
            toasts.push({ msg: 'QUIZ_SET_TOAST', duration: 3000 });
        },
        renderUserLevel: () => {},
        renderUserPoints: () => {},
        renderDeck: () => {},
        renderSquadFormation: () => {},
        renderHallOfFame: () => {},
        initMarketTab: () => {},
        handleMarketTabLeave: () => {},
        checkMarketAccess: () => marketAccessAllowed,
        setMarketAccessAllowed: (v) => { marketAccessAllowed = Boolean(v); },
        showToast: (msg, duration) => toasts.push({ msg, duration }),
        getQuizInitCount: () => quizInitCount,
        getRenderQuizCount: () => renderQuizCount,
        getQuizSetToastCount: () => quizSetToastCount
    };
    context.window = context;
    context.window.addEventListener = () => {};

    vm.createContext(context);
    vm.runInContext(appSrc, context);
    return { context, storage, toasts, elements };
}

// 1. 최초 시작: 미인증 -> 단어 퀴즈 탭 강제 진입 및 타 탭 차단
{
    const { context, toasts } = createAppGateContext({ marketAccessAllowed: false });
    const t0 = 1_700_000_000_000;

    const skipped = context.initAppEntryGate(t0);
    assert.strictEqual(skipped, false, '최초 접속 시 퀴즈 스킵 불가');
    assert.strictEqual(context.localStorage.getItem('fc_star_last_active_tab'), 'quiz');
    assert.strictEqual(toasts[toasts.length - 1].msg, '단어퀴즈를 풀어야 게임 진행이 가능합니다.');
    assert.strictEqual(toasts[toasts.length - 1].duration, 3000);
    assert.strictEqual(context.getQuizSetToastCount(), 0, '게이트 토스트가 퀴즈 세트 토스트로 덮어쓰여서는 안 됩니다.');

    // 미인증 상태에서 다른 탭(내 컬렉션, 경기 진행, 포메이션, 명예의 전당, 이적시장) 선택 시
    // 정확히 3초 토스트 출력 + 퀴즈 탭 유지 + 풀던 문제 리렌더링 금지
    const renderBefore = context.getRenderQuizCount();
    ['deck', 'squad', 'match', 'fame', 'market'].forEach(tab => {
        const beforeLen = toasts.length;
        context.switchTab(tab);
        assert.strictEqual(
            context.localStorage.getItem('fc_star_last_active_tab'),
            'quiz',
            `미인증 상태에서 ${tab} 탭 진입은 퀴즈 탭으로 차단되어야 합니다.`
        );
        assert.strictEqual(toasts.length, beforeLen + 1, `${tab} 탭 차단 시 토스트가 정확히 1회 떠야 합니다.`);
        assert.strictEqual(toasts[toasts.length - 1].msg, '단어퀴즈를 풀어야 게임 진행이 가능합니다.');
        assert.strictEqual(toasts[toasts.length - 1].duration, 3000);
    });
    assert.strictEqual(context.getRenderQuizCount(), renderBefore, '이미 퀴즈 탭일 때 다른 탭 클릭 시 풀던 문제가 리렌더링되면 안 됩니다.');

    // utils.js showToast 3초 타이머 & 연속 호출 시 이전 타이머 취소 검증
    const utilsSrc = fs.readFileSync('js/utils.js', 'utf8');
    const scheduled = [];
    const cleared = [];
    const toastEl = {
        classList: {
            _set: new Set(),
            add(c) { this._set.add(c); },
            remove(c) { this._set.delete(c); },
            contains(c) { return this._set.has(c); }
        }
    };
    const toastMsgEl = { innerText: '' };
    const utilsCtx = {
        console,
        setTimeout: (fn, ms) => {
            const id = scheduled.length + 1;
            scheduled.push({ id, fn, ms });
            return id;
        },
        clearTimeout: (id) => cleared.push(id),
        document: {
            getElementById: (id) => (id === 'toastContainer' ? toastEl : (id === 'toastMessage' ? toastMsgEl : null))
        }
    };
    vm.createContext(utilsCtx);
    vm.runInContext(utilsSrc, utilsCtx);
    utilsCtx.showToast('이전 메시지', 3000);
    utilsCtx.showToast('단어퀴즈를 풀어야 게임 진행이 가능합니다.', 3000);
    assert.deepStrictEqual(cleared, [1], '연속 토스트 호출 시 이전 숨김 타이머를 취소해야 합니다.');
    assert.strictEqual(scheduled[1].ms, 3000, '토스트 지속 시간은 3000ms(3초)여야 합니다.');
    assert.strictEqual(toastMsgEl.innerText, '단어퀴즈를 풀어야 게임 진행이 가능합니다.');
    assert.strictEqual(toastEl.classList.contains('show'), true);
    scheduled[1].fn();
    assert.strictEqual(toastEl.classList.contains('show'), false);

    // 미인증 상태에서 이탈 후 10초 만에 재접속해도 스킵 불가
    context.handleAppEntryLeave(t0 + 5000);
    assert.strictEqual(context.initAppEntryGate(t0 + 15000), false);
}

// 2. 퀴즈 완료 후 모든 탭 잠금 해제 + 1분(60초) 내 재접속 시 퀴즈 스킵 및 직전 탭 복원
{
    const { context } = createAppGateContext({ marketAccessAllowed: false });
    const t0 = 1_700_000_000_000;

    context.grantAppEntryAccess(t0);
    context.switchTab('match');
    assert.strictEqual(context.localStorage.getItem('fc_star_last_active_tab'), 'match');

    // 이탈 후 59초 만에 재접속 -> 이적시장이 만료(false)라도 퀴즈 스킵 & match 탭 복원!
    context.handleAppEntryLeave(t0 + 10000);
    const skipped59s = context.initAppEntryGate(t0 + 10000 + 59000);
    assert.strictEqual(skipped59s, true, '이탈 후 59초 재접속은 퀴즈를 스킵해야 합니다.');
    assert.strictEqual(context.localStorage.getItem('fc_star_last_active_tab'), 'match');
}

// 3. 이탈 후 60초(1분) 이상 경과 후 재접속 -> 인증 만료 & 이전 완료 퀴즈 자동 리셋
{
    const { context } = createAppGateContext({ marketAccessAllowed: false, quizSolvedCount: 5 });
    const t0 = 1_700_000_000_000;

    context.grantAppEntryAccess(t0);
    context.switchTab('deck');
    context.handleAppEntryLeave(t0 + 5000);

    // 60초 경과 후 재접속 -> 퀴즈 탭 이동 + 완료된 이전 라운드 대신 새 라운드 자동 시작
    const skipped60s = context.initAppEntryGate(t0 + 5000 + 60000);
    assert.strictEqual(skipped60s, false, '이탈 후 60초 이상 경과 시 재접속 퀴즈가 필요합니다.');
    assert.strictEqual(context.localStorage.getItem('fc_star_last_active_tab'), 'quiz');
    assert.strictEqual(context.getQuizInitCount(), 1, '이전 완료 상태(5문제)는 새 라운드로 초기화되어야 합니다.');
}

// 4. 백그라운드 전환 후 포그라운드 복귀 (handleAppEntryResume)
{
    const { context } = createAppGateContext({ marketAccessAllowed: false });
    const t0 = 1_700_000_000_000;

    context.grantAppEntryAccess(t0);
    context.switchTab('squad');
    context.handleAppEntryLeave(t0 + 1000);

    // 30초 후 복귀 -> 스킵, squad 유지
    assert.strictEqual(context.handleAppEntryResume(t0 + 31000), true);
    assert.strictEqual(context.localStorage.getItem('fc_star_last_active_tab'), 'squad');

    // 다시 이탈 후 61초 뒤 복귀 -> 만료, quiz 전환
    context.handleAppEntryLeave(t0 + 40000);
    assert.strictEqual(context.handleAppEntryResume(t0 + 101000), false);
    assert.strictEqual(context.localStorage.getItem('fc_star_last_active_tab'), 'quiz');
}

// 5. 앱 강제 종료(leaveTime === 0, lastAliveTime만 존재) 시 1분 기준 판정
{
    const { context } = createAppGateContext({ marketAccessAllowed: false });
    const t0 = 1_700_000_000_000;

    context.grantAppEntryAccess(t0);
    context.switchTab('deck');
    // leaveTime은 0(강제 종료로 pagehide 미실행), lastAliveTime만 t0
    assert.strictEqual(context.initAppEntryGate(t0 + 40000), true, '강제 종료 후 40초 내 재실행은 스킵');
    assert.strictEqual(context.localStorage.getItem('fc_star_last_active_tab'), 'deck');

    // 강제 종료 후 70초 뒤 재실행 -> lastAliveTime 기준으로 1분 초과 감지
    assert.strictEqual(context.initAppEntryGate(t0 + 40000 + 70000), false, '강제 종료 후 70초 뒤 재실행은 퀴즈 필요');
    assert.strictEqual(context.localStorage.getItem('fc_star_last_active_tab'), 'quiz');
}

// 6. quiz.js 객관식/주관식 완료 경로 및 게임 시작 시 객관식 출제 분기 검증
{
    const matches = quizSrc.match(/grantAppEntryAccess\s*\(\s*\)/g) || [];
    assert.strictEqual(matches.length, 2, 'quiz.js 객관식/주관식 완료 2곳 모두 grantAppEntryAccess()를 호출해야 합니다.');

    // 런타임 검증: 화요일(일반 주관식 요일)이라도 게임 시작 퀴즈(isAppEntryQuizPending() === true)이면 객관식 렌더링,
    // 통과(grantAppEntryAccess) 후에는 주관식 입력 모드로 복귀하는지 확인
    const { context } = createAppGateContext({ marketAccessAllowed: false });
    assert.strictEqual(context.isAppEntryQuizPending(), true, '미인증 상태에서는 isAppEntryQuizPending()이 true여야 합니다.');

    const choicesEl = { style: {}, innerHTML: '', appendChild() {} };
    const inputWrap = { style: {} };
    const submitBtn = { style: {} };
    const actionBtns = { style: {} };
    const qLabel = { innerText: '' };
    const inputField = { value: '', style: {}, disabled: false, focus() {} };

    const quizCtx = {
        console,
        Math,
        Date,
        Set,
        Array,
        Object,
        JSON,
        setTimeout: () => 1,
        clearTimeout: () => {},
        localStorage: { getItem: () => null, setItem: () => {} },
        QUIZ_WORDS: [
            { word: 'apple', meaning: '사과' },
            { word: 'banana', meaning: '바나나' },
            { word: 'cat', meaning: '고양이' },
            { word: 'dog', meaning: '강아지' }
        ],
        QUIZ_WORDS_BY_DATE: {},
        isAppEntryQuizPending: () => context.isAppEntryQuizPending(),
        document: {
            getElementById: (id) => ({
                quizQuestionWord: { innerText: '' },
                quizProgressText: { innerText: '' },
                quizProgressBar: { style: {} },
                quizChoicesWrapper: choicesEl,
                btnQuizSubmit: submitBtn,
                quizAnswerInput: inputField
            }[id] || null),
            querySelector: (sel) => ({
                '.quiz-input-wrapper': inputWrap,
                '.quiz-action-buttons': actionBtns,
                '.quiz-question-label': qLabel
            }[sel] || null),
            createElement: () => ({ className: '', innerText: '', onclick: null })
        }
    };
    quizCtx.window = quizCtx;
    vm.createContext(quizCtx);
    vm.runInContext(quizSrc, quizCtx);

    // 화요일(복습일 아님)로 isReviewDay 고정
    vm.runInContext('isReviewDay = () => false; isQuizTtsAutoplay = false; quizQueue = [{ word: "apple", meaning: "사과" }]; quizCurrentIndex = 0; quizSolvedCount = 0;', quizCtx);

    // 1) 게임 시작 전 (pending=true): 객관식 표시, 주관식 숨김
    quizCtx.renderQuizCurrent();
    assert.strictEqual(choicesEl.style.display, 'grid', '게임 시작 퀴즈는 평일에도 객관식(grid)으로 표시되어야 합니다.');
    assert.strictEqual(inputWrap.style.display, 'none', '게임 시작 퀴즈에서는 주관식 입력창이 숨겨져야 합니다.');
    assert.ok(qLabel.innerText.includes('게임 시작 퀴즈'));

    // 2) 게임 시작 객관식 퀴즈 5번째 문제 완료 시 RP(+1) & FP(+1) 지급 + 진입 권한 해제 검증
    let renderedPoints = 0;
    let savedQuizCount = 0;
    const rewardValEl = { innerText: '' };
    const compLvlEl = { innerText: '' };
    const compOverlayEl = { style: { display: 'none' } };
    const quizStorage = new Map();
    const quizCtxReward = {
        console,
        Math,
        Date,
        Set,
        Array,
        Object,
        JSON,
        setTimeout: (fn) => { fn(); return 1; },
        clearTimeout: () => {},
        localStorage: {
            getItem: (k) => (quizStorage.has(k) ? quizStorage.get(k) : null),
            setItem: (k, v) => quizStorage.set(k, String(v))
        },
        userPoints: 10,
        userRP: 3,
        userLevel: 5,
        isHardMode: false,
        quizOffset: 0,
        quizLastDate: '',
        QUIZ_WORDS: [{ word: 'apple', meaning: '사과' }],
        QUIZ_WORDS_BY_DATE: {},
        createSparkParticles: () => {},
        playSound: () => {},
        renderUserPoints: () => { renderedPoints += 1; },
        renderUserLevel: () => {},
        grantAppEntryAccess: () => context.grantAppEntryAccess(Date.now()),
        grantMarketAccess: () => {},
        checkLevelUpRewards: () => {},
        saveUserProgress: () => { savedQuizCount += 1; },
        isAppEntryQuizPending: () => context.isAppEntryQuizPending(),
        document: {
            querySelectorAll: () => [],
            getElementById: (id) => ({
                completeLevelVal: compLvlEl,
                quizRewardPointVal: rewardValEl,
                quizCompleteOverlay: compOverlayEl
            }[id] || null)
        }
    };
    quizCtxReward.window = quizCtxReward;
    vm.createContext(quizCtxReward);
    vm.runInContext(quizSrc, quizCtxReward);
    vm.runInContext('quizQueue = [{ word: "apple", meaning: "사과" }]; quizCurrentIndex = 0; quizSolvedCount = 4; isQuizAnswering = false;', quizCtxReward);

    const mockBtn = { classList: { add() {}, remove() {} } };
    quizCtxReward.selectChoice(mockBtn, '사과', '사과');

    assert.strictEqual(quizCtxReward.userRP, 4, '게임 시작 객관식 퀴즈 완료 시 userRP가 +1 지급되어야 합니다.');
    assert.strictEqual(quizStorage.get('fc_star_user_rp'), '4', 'localStorage fc_star_user_rp에 +1 RP가 저장되어야 합니다.');
    assert.strictEqual(quizCtxReward.userPoints, 11, '게임 시작 퀴즈 완료 시 FP도 정상 지급되어야 합니다.');
    assert.strictEqual(renderedPoints, 1, '보상 지급 후 renderUserPoints()가 호출되어야 합니다.');
    assert.ok(rewardValEl.innerText.includes('+1 RP'), '완료 화면에 +1 RP 획득 안내가 표시되어야 합니다.');
    assert.strictEqual(context.isAppEntryQuizPending(), false, '완료 후 게임 시작 게이트가 해제되어야 합니다.');

    // 3) 게임 시작 퀴즈 통과 후 (pending=false): 일반 화요일 주관식 복귀
    quizCtx.renderQuizCurrent();
    assert.strictEqual(choicesEl.style.display, 'none', '게임 시작 통과 후 평일 일반 퀴즈는 객관식이 숨겨져야 합니다.');
    assert.strictEqual(inputWrap.style.display, 'block', '게임 시작 통과 후 평일 일반 퀴즈는 주관식 입력창이 표시되어야 합니다.');
}

console.log('PASS: All app entry quiz gate tests passed!');
