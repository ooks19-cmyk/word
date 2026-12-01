const assert = require('assert');
const fs = require('fs');
const vm = require('vm');

const playerDataSrc = fs.readFileSync('player_data.js', 'utf8');
const utilsSrc = fs.readFileSync('js/utils.js', 'utf8');
const squadSrc = fs.readFileSync('js/squad.js', 'utf8');
const otherTeamsSrc = fs.readFileSync('other_teams_data.js', 'utf8');
const matchAlgSrc = fs.readFileSync('js/match_algorithm.js', 'utf8');
const leagueSrc = fs.readFileSync('js/league.js', 'utf8');

function makeElement(id) {
    return {
        id,
        innerText: '',
        innerHTML: '',
        value: '',
        disabled: false,
        scrollTop: 0,
        scrollHeight: 0,
        style: {},
        classList: {
            add() {},
            remove() {},
            toggle() {},
            contains() { return false; }
        },
        appendChild() {},
        setAttribute() {},
        removeAttribute() {}
    };
}

function createLeagueContext(opts = {}) {
    const storage = new Map();
    const toasts = [];
    const alerts = [];
    const confirms = [];
    const prompts = [];
    const saveCalls = [];
    const elements = new Map();
    [
        'leagueSeasonYearText',
        'leagueHardModeIndicator',
        'matchTodayCountVal',
        'matchRoundContainer',
        'matchRoundVal',
        'btnStartMatch',
        'btnAutoMatch',
        'commentaryScroll',
        'sbTimeDisplay',
        'homeScore',
        'awayScore',
        'homeTeamName',
        'awayTeamName',
        'matchVenueDisplay',
        'leagueOpponentAnalysisCard',
        'leagueOpponentFormationText',
        'leagueOpponentMoodText',
        'leagueOpponentCompatibilityText',
        'leagueTableBody',
        'leagueGoalsBody',
        'leagueAssistsBody',
        'leagueTableTitle'
    ].forEach(id => elements.set(id, makeElement(id)));

    let intervalCallback = null;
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
        parseFloat,
        isNaN,
        setInterval: (fn) => {
            intervalCallback = fn;
            return 101;
        },
        clearInterval: () => {},
        setTimeout: () => 102,
        clearTimeout: () => {},
        localStorage: {
            getItem: (k) => (storage.has(k) ? storage.get(k) : null),
            setItem: (k, v) => storage.set(k, String(v)),
            removeItem: (k) => storage.delete(k)
        },
        document: {
            getElementById: (id) => {
                if (!id) return null;
                if (!elements.has(id)) elements.set(id, makeElement(id));
                return elements.get(id);
            },
            querySelector: () => null,
            querySelectorAll: () => [],
            createElement: (tag) => makeElement(tag),
            body: makeElement('body')
        },
        window: {},
        showToast: (msg) => toasts.push(msg),
        alert: (msg) => alerts.push(msg),
        confirm: (msg) => {
            confirms.push(msg);
            if (typeof opts.onConfirm === 'function') return opts.onConfirm(msg, confirms.length);
            return opts.confirmQueue && opts.confirmQueue.length > 0 ? opts.confirmQueue.shift() : true;
        },
        prompt: (msg, def) => {
            prompts.push({ msg, def });
            if (typeof opts.onPrompt === 'function') return opts.onPrompt(msg, def, prompts.length);
            return opts.promptQueue && opts.promptQueue.length > 0 ? opts.promptQueue.shift() : null;
        },
        playSound: () => {},
        renderUserPoints: () => {},
        saveUserProgress: (force) => saveCalls.push(Boolean(force)),
        isDeveloperMode: false,
        isHardMode: false,
        currentLeagueId: 'kleague1',
        leagueYear: 2026,
        userPoints: 100,
        userRP: opts.userRP ?? 5,
        matchLastDate: opts.matchLastDate ?? new Date().toLocaleDateString('ko-KR'),
        matchTodayCount: opts.matchTodayCount ?? 0,
        currentFormation: '4-3-3',
        currentTactic: 'balanced',
        squadFormation: {
            ST: 'cho_gue_sung',
            LW: 'son_heung_min',
            RW: 'song_min_kyu',
            CM1: 'paik_seung_ho',
            CM2: 'lee_jae_sung',
            CM3: 'hwang_in_beom',
            LB: 'kim_jin_su',
            CB1: 'hong_jeong_ho',
            CB2: 'kim_young_gwon',
            RB: 'kim_moon_hwan',
            GK: 'song_bum_keun'
        },
        squadBench: {},
        playerDeck: {
            cho_gue_sung: { quantity: 1, awakening: 0 },
            son_heung_min: { quantity: 1, awakening: 0 },
            song_min_kyu: { quantity: 1, awakening: 0 },
            paik_seung_ho: { quantity: 1, awakening: 0 },
            lee_jae_sung: { quantity: 1, awakening: 0 },
            hwang_in_beom: { quantity: 1, awakening: 0 },
            kim_jin_su: { quantity: 1, awakening: 0 },
            hong_jeong_ho: { quantity: 1, awakening: 0 },
            kim_young_gwon: { quantity: 1, awakening: 0 },
            kim_moon_hwan: { quantity: 1, awakening: 0 },
            song_bum_keun: { quantity: 1, awakening: 0 }
        },
        captainSlot: 'ST',
        squadCaptain: null,
        wingerStyles: { '4-3-3': { LW: 'dribble', RW: 'sprint' } },
        strikerStyles: { '4-3-3': { ST: 'targetman' } },
        getAwakenedCard: (id, deckArg) => {
            const deck = deckArg || context.playerDeck;
            const base = context.CARDS_DATABASE[id];
            if (!base) return null;
            const awk = (deck && deck[id] && deck[id].awakening) || 0;
            const cond = (deck && deck[id] && typeof deck[id].condition === 'number') ? deck[id].condition : 0;
            return { ...base, rating: base.rating + awk + cond, awakening: awk, condition: cond };
        },
        hallOfFame: [],
        currentWinStreak: 0,
        maxWinStreak: 0,
        careerStats: { w: 0, d: 0, l: 0, gf: 0, ga: 0, playerGoals: {}, playerAssists: {} },
        careerStatsHard: { w: 0, d: 0, l: 0, gf: 0, ga: 0, playerGoals: {}, playerAssists: {} },
        currentOpponentMood: { modifier: 0, label: '보통', emoji: '😐' }
    };

    context.window = context;
    vm.createContext(context);
    vm.runInContext(playerDataSrc, context);
    context.CARDS_DATABASE = vm.runInContext('CARDS_DATABASE', context);
    vm.runInContext(utilsSrc, context);
    context.showToast = (msg) => toasts.push(msg);
    context.alert = (msg) => alerts.push(msg);
    context.renderUserPoints = () => {};
    vm.runInContext(squadSrc, context);
    vm.runInContext(otherTeamsSrc, context);
    vm.runInContext(matchAlgSrc, context);
    vm.runInContext(leagueSrc, context);
    vm.runInContext(`
        leagueTeams = K_LEAGUE_TEAMS_PRESET.map(t => ({ ...t }));
        leagueRound = ${opts.leagueRound ?? 1};
    `, context);

    return {
        context,
        elements,
        storage,
        toasts,
        alerts,
        confirms,
        prompts,
        saveCalls,
        getIntervalCallback: () => intervalCallback
    };
}

// 1. Verify getLeagueDailyMatchStatus() across free, RP extra, max cap, and date rollover
{
    const { context } = createLeagueContext({ matchTodayCount: 0, userRP: 3 });
    let s = context.getLeagueDailyMatchStatus();
    assert.strictEqual(s.played, 0);
    assert.strictEqual(s.freeRemaining, 10);
    assert.strictEqual(s.extraUsed, 0);
    assert.strictEqual(s.extraRemaining, 5);
    assert.strictEqual(s.needsRp, false);
    assert.strictEqual(s.isMaxReached, false);

    vm.runInContext('matchTodayCount = 10;', context);
    s = context.getLeagueDailyMatchStatus();
    assert.strictEqual(s.freeRemaining, 0);
    assert.strictEqual(s.extraUsed, 0);
    assert.strictEqual(s.extraRemaining, 5);
    assert.strictEqual(s.needsRp, true);
    assert.strictEqual(s.isMaxReached, false);

    vm.runInContext('matchTodayCount = 14;', context);
    s = context.getLeagueDailyMatchStatus();
    assert.strictEqual(s.extraUsed, 4);
    assert.strictEqual(s.extraRemaining, 1);
    assert.strictEqual(s.needsRp, true);
    assert.strictEqual(s.isMaxReached, false);

    vm.runInContext('matchTodayCount = 15;', context);
    s = context.getLeagueDailyMatchStatus();
    assert.strictEqual(s.extraUsed, 5);
    assert.strictEqual(s.extraRemaining, 0);
    assert.strictEqual(s.needsRp, false);
    assert.strictEqual(s.isMaxReached, true);

    vm.runInContext('matchLastDate = "1999. 1. 1.";', context);
    s = context.getLeagueDailyMatchStatus();
    assert.strictEqual(s.played, 0, 'Date rollover must report 0 played');
    assert.strictEqual(s.freeRemaining, 10);
    assert.strictEqual(s.isMaxReached, false);
}

// 2. Verify startMatchSimulation() RP gating, confirm cancel, deduction, and 15-game max cap
{
    // 2a. 10 played, 0 RP -> blocked
    const ctxNoRp = createLeagueContext({ matchTodayCount: 10, userRP: 0 });
    ctxNoRp.context.startMatchSimulation();
    assert.strictEqual(vm.runInContext('isMatchRunning', ctxNoRp.context), false);
    assert.strictEqual(vm.runInContext('userRP', ctxNoRp.context), 0);
    assert.ok(ctxNoRp.toasts.some(t => t.includes('1 RP가 필요')), 'Should warn missing RP');

    // 2b. 10 played, 3 RP, user cancels confirm -> 0 RP spent
    const ctxCancel = createLeagueContext({ matchTodayCount: 10, userRP: 3, confirmQueue: [false] });
    ctxCancel.context.startMatchSimulation();
    assert.strictEqual(vm.runInContext('isMatchRunning', ctxCancel.context), false);
    assert.strictEqual(vm.runInContext('userRP', ctxCancel.context), 3);
    assert.strictEqual(ctxCancel.confirms.length, 1);
    assert.strictEqual(ctxCancel.saveCalls.length, 0);

    // 2c. 10 played, 3 RP, user confirms -> deducts 1 RP immediately, syncs cloud, starts match
    const ctxOk = createLeagueContext({ matchTodayCount: 10, userRP: 3, confirmQueue: [true] });
    ctxOk.context.startMatchSimulation();
    assert.strictEqual(vm.runInContext('isMatchRunning', ctxOk.context), true);
    assert.strictEqual(vm.runInContext('userRP', ctxOk.context), 2);
    assert.strictEqual(ctxOk.storage.get('fc_star_user_rp'), '2');
    assert.deepStrictEqual(ctxOk.saveCalls, [true]);
    assert.ok(ctxOk.toasts.some(t => t.includes('1 RP를 소모하여 추가 리그 경기(1/5)')));

    // 2d. 15 played, 10 RP -> blocked at 15-match daily cap
    const ctxCap = createLeagueContext({ matchTodayCount: 15, userRP: 10 });
    ctxCap.context.startMatchSimulation();
    assert.strictEqual(vm.runInContext('isMatchRunning', ctxCap.context), false);
    assert.strictEqual(vm.runInContext('userRP', ctxCap.context), 10);
    assert.ok(ctxCap.toasts.some(t => t.includes('모두 완료했습니다')));
}

// 3. Verify startLeagueAutoSimulation() across free+RP boundary, confirm cancel, RP shortage, max cap, and FA Cup lock
{
    // 3a. 8 played, request 6, userRP 10, confirm true -> 2 free + 4 RP extra = 6 matches
    const ctxSpan = createLeagueContext({
        matchTodayCount: 8,
        userRP: 10,
        promptQueue: ['6'],
        confirmQueue: [true]
    });
    ctxSpan.context.startLeagueAutoSimulation();
    assert.strictEqual(vm.runInContext('matchTodayCount', ctxSpan.context), 14);
    assert.strictEqual(vm.runInContext('userRP', ctxSpan.context), 6);
    assert.strictEqual(vm.runInContext('leagueRound', ctxSpan.context), 7);
    assert.strictEqual(ctxSpan.storage.get('fc_star_user_rp'), '6');
    assert.strictEqual(ctxSpan.saveCalls[ctxSpan.saveCalls.length - 1], true);
    assert.ok(ctxSpan.confirms[0].includes('추가 4경기'));

    // 3b. 8 played, request 6, userRP 10, confirm false -> runs 2 free matches ONLY, 0 RP deducted
    const ctxSpanCancel = createLeagueContext({
        matchTodayCount: 8,
        userRP: 10,
        promptQueue: ['6'],
        confirmQueue: [false]
    });
    ctxSpanCancel.context.startLeagueAutoSimulation();
    assert.strictEqual(vm.runInContext('matchTodayCount', ctxSpanCancel.context), 10);
    assert.strictEqual(vm.runInContext('userRP', ctxSpanCancel.context), 10);
    assert.strictEqual(ctxSpanCancel.saveCalls[ctxSpanCancel.saveCalls.length - 1], false);

    // 3c. 9 played, request 5, userRP 2 -> runs 1 free + 2 RP extra = 3 matches, stops with 0 RP
    const ctxPartial = createLeagueContext({
        matchTodayCount: 9,
        userRP: 2,
        promptQueue: ['5'],
        confirmQueue: [true]
    });
    ctxPartial.context.startLeagueAutoSimulation();
    assert.strictEqual(vm.runInContext('matchTodayCount', ctxPartial.context), 12);
    assert.strictEqual(vm.runInContext('userRP', ctxPartial.context), 0);
    assert.ok(ctxPartial.alerts.some(a => a.includes('RP가 부족하여')));

    // 3d. 12 played, request 10, userRP 10 -> runs 3 extra matches up to 15 max cap
    const ctxMaxCap = createLeagueContext({
        matchTodayCount: 12,
        userRP: 10,
        promptQueue: ['10'],
        confirmQueue: [true]
    });
    ctxMaxCap.context.startLeagueAutoSimulation();
    assert.strictEqual(vm.runInContext('matchTodayCount', ctxMaxCap.context), 15);
    assert.strictEqual(vm.runInContext('userRP', ctxMaxCap.context), 7);
    assert.ok(ctxMaxCap.alerts.some(a => a.includes('하루 최대 15경기')));

    // 3e. Final round FA Cup check runs BEFORE RP deduction so blocked round costs 0 RP
    const ctxCupLock = createLeagueContext({
        matchTodayCount: 10,
        userRP: 5,
        leagueRound: 33,
        promptQueue: ['1'],
        confirmQueue: [true]
    });
    ctxCupLock.context.startLeagueAutoSimulation();
    assert.strictEqual(vm.runInContext('matchTodayCount', ctxCupLock.context), 10);
    assert.strictEqual(vm.runInContext('userRP', ctxCupLock.context), 5, 'FA Cup lock must not spend RP');
    assert.strictEqual(ctxCupLock.confirms.length, 0);
    assert.ok(ctxCupLock.alerts.some(a => a.includes('FA컵 결승전')));
}

// 4. Verify UI updates on #matchRoundContainer, #btnStartMatch, #btnAutoMatch
{
    const { context, elements } = createLeagueContext({ matchTodayCount: 4, userRP: 3 });
    context.updateMatchPreviewBoard();
    assert.ok(elements.get('matchRoundContainer').innerHTML.includes('RP +5 가능'));
    assert.ok(elements.get('btnStartMatch').innerHTML.includes('경기 시작'));
    assert.ok(elements.get('btnAutoMatch').innerHTML.includes('리그 자동 진행'));

    vm.runInContext('matchTodayCount = 11;', context);
    context.updateMatchPreviewBoard();
    assert.ok(elements.get('matchRoundContainer').innerHTML.includes('RP 추가 1/5'));
    assert.ok(elements.get('btnStartMatch').innerHTML.includes('1 RP 소모하고 추가 경기 (2/5 · 보유 3 RP)'));
    assert.ok(elements.get('btnAutoMatch').innerHTML.includes('RP 자동 진행 (경기당 1 RP · 잔여 4경기)'));

    vm.runInContext('matchTodayCount = 15;', context);
    context.updateMatchPreviewBoard();
    assert.ok(elements.get('matchRoundContainer').innerHTML.includes('RP 추가 5/5'));
    assert.ok(elements.get('btnStartMatch').innerHTML.includes('오늘의 리그 경기 완료'));
    assert.ok(elements.get('btnAutoMatch').innerHTML.includes('15/15'));
}

console.log('PASS: All league daily RP extra match (10 free + up to 5 at 1 RP each) tests passed!');
