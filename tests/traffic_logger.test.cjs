const assert = require('assert');
const fs = require('fs');
const vm = require('vm');

const trafficLoggerSrc = fs.readFileSync('js/traffic_logger.js', 'utf8');
const authSrc = fs.readFileSync('js/auth.js', 'utf8');

function createLoggerContext(options = {}) {
    const storage = new Map();
    const toasts = [];
    const elements = new Map();
    const observerCallbacks = [];
    const swListeners = [];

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

    elements.set('trafficReportModal', makeEl('trafficReportModal'));
    elements.set('trafficReportContent', makeEl('trafficReportContent'));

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
        TextEncoder,
        setTimeout,
        clearTimeout,
        localStorage: {
            getItem: (k) => (storage.has(k) ? storage.get(k) : null),
            setItem: (k, v) => storage.set(k, String(v)),
            removeItem: (k) => storage.delete(k)
        },
        location: { origin: 'https://fc-star.example.com' },
        navigator: {
            serviceWorker: {
                controller: options.hasSwController ? {} : null,
                addEventListener: (ev, fn) => swListeners.push({ ev, fn })
            }
        },
        PerformanceObserver: class {
            constructor(cb) {
                observerCallbacks.push(cb);
            }
            observe() {}
        },
        document: {
            hidden: false,
            getElementById: (id) => elements.get(id) || null,
            addEventListener: () => {},
            createElement: () => makeEl('dyn'),
            body: { appendChild() {}, removeChild() {} }
        },
        isDataSaverMode: options.isDataSaverMode ?? true,
        showToast: (msg) => toasts.push(msg)
    };
    context.window = context;
    context.window.addEventListener = () => {};

    vm.createContext(context);
    vm.runInContext(trafficLoggerSrc, context);

    return { context, storage, toasts, elements, observerCallbacks, swListeners };
}

// 1. SW cache hits vs network fetches
{
    const { context, swListeners } = createLoggerContext({ hasSwController: true });
    const TL = context.TrafficLogger;
    TL.reset();

    const msgListener = swListeners.find(l => l.ev === 'message');
    assert.ok(msgListener, 'Should register serviceWorker message listener');

    msgListener.fn({
        data: {
            type: 'SW_TRAFFIC_LOG',
            url: 'https://fc-star.example.com/player/손흥민.webp',
            cacheName: 'fc-star-images-v1',
            fromCache: true,
            bytes: 0,
            category: 'image'
        }
    });
    msgListener.fn({
        data: {
            type: 'SW_TRAFFIC_LOG',
            url: 'https://fc-star.example.com/player2/케파.webp',
            cacheName: 'fc-star-images-v1',
            fromCache: false,
            bytes: 28574,
            category: 'image'
        }
    });
    msgListener.fn({
        data: {
            type: 'SW_TRAFFIC_LOG',
            url: 'https://fc-star.example.com/js/league.js?v=6.1',
            cacheName: 'fc-star-v503',
            fromCache: false,
            bytes: 180000,
            category: 'asset'
        }
    });

    const summary = TL.getSummary();
    assert.strictEqual(summary.state.sw.images.hits, 1);
    assert.strictEqual(summary.state.sw.images.fetches, 1);
    assert.strictEqual(summary.state.sw.images.bytes, 28574);
    assert.strictEqual(summary.state.sw.assets.fetches, 1);
    assert.strictEqual(summary.swNetworkBytes, 208574);
}

// 2. PerformanceResourceTiming same-origin and external hosts
{
    const { context, observerCallbacks } = createLoggerContext({ hasSwController: false });
    const TL = context.TrafficLogger;
    TL.reset();

    assert.strictEqual(observerCallbacks.length, 1);
    observerCallbacks[0]({
        getEntries: () => [
            { name: 'https://fc-star.example.com/player/메시.webp', transferSize: 24000, encodedBodySize: 23500, initiatorType: 'img' },
            { name: 'https://fc-star.example.com/player/메시.webp', transferSize: 0, encodedBodySize: 23500, initiatorType: 'img' },
            { name: 'https://flagcdn.com/w40/kr.png', transferSize: 1200, encodedBodySize: 900, initiatorType: 'img' },
            { name: 'https://firestore.googleapis.com/google.firestore.v1.Firestore/Listen/channel', transferSize: 4500, encodedBodySize: 4200, initiatorType: 'xmlhttprequest' }
        ]
    });

    const st = TL.getRawState();
    assert.strictEqual(st.resources.sameOriginImages.count, 2);
    assert.strictEqual(st.resources.sameOriginImages.transferBytes, 24000);
    assert.strictEqual(st.resources.sameOriginImages.cachedCount, 1);
    assert.strictEqual(st.resources.externalByHost['flagcdn.com'].count, 1);
    assert.strictEqual(st.resources.externalByHost['flagcdn.com'].transferBytes, 1200);
    assert.strictEqual(st.resources.externalByHost['firestore.googleapis.com'].transferBytes, 4500);
}

// 3. Firestore writes (top fields), reads, Data Saver flips/blocks, cache errors, TTS, modal, reset
{
    const { context, elements, storage } = createLoggerContext({ hasSwController: true, isDataSaverMode: true });
    const TL = context.TrafficLogger;
    TL.reset();

    TL.recordFirestoreWrite('saveProgress', {
        userPoints: 10,
        playerDeck: { son_heung_min: { quantity: 2, awakening: 3 } },
        cupStateEpl: { teams: new Array(20).fill({ name: 'Team', pts: 10 }) }
    });
    TL.recordFirestoreRead('fetchRankings', 15, [{ id: 'a' }, { id: 'b' }], false);
    TL.recordFirestoreRead('login', 1, { id: 'a' }, true);
    TL.recordDataSaverBlocked('data_saver_mode');
    TL.recordDataSaverState(false, 'cloud_overwrite');
    TL.recordCacheError('friend_rankings_cache', new Error('QuotaExceededError'), 5200000);
    TL.recordFriendCacheHit(15);
    TL.recordTts('apple', { name: 'Google US English', localService: false });
    TL.recordTts('banana', { name: 'Samsung English', localService: true });

    const st = TL.getRawState();
    assert.strictEqual(st.firestore.writes.count, 1);
    assert.ok(st.firestore.writes.bytes > 0);
    assert.strictEqual(st.firestore.writes.lastTopFields[0].key, 'cupStateEpl');
    assert.strictEqual(st.firestore.reads.count, 2);
    assert.strictEqual(st.firestore.reads.docs, 16);
    assert.strictEqual(st.firestore.reads.cacheHits, 1);
    assert.strictEqual(st.firestore.dataSaverBlockedWrites, 1);
    assert.strictEqual(st.dataSaverHistory[0].source, 'cloud_overwrite');
    assert.strictEqual(st.cacheErrors.length, 1);
    assert.strictEqual(st.friendCacheHits, 1);
    assert.strictEqual(st.tts.count, 2);
    assert.strictEqual(st.tts.networkCount, 1);
    assert.strictEqual(st.tts.localCount, 1);

    // Artificially set startedAt back 60s so projectedHourlyMB is calculated
    st.startedAt = Date.now() - 60000;
    const report = TL.formatTextReport();
    assert.ok(report.includes('FC STAR 데이터 사용량 진단 리포트'));
    assert.ok(report.includes('MB/시간'));
    assert.ok(report.includes('cloud_overwrite'));
    assert.ok(report.includes('QuotaExceededError'));
    assert.ok(report.includes('cupStateEpl='));

    context.openTrafficReportModal();
    assert.strictEqual(elements.get('trafficReportModal').classList.contains('active'), true);
    assert.strictEqual(elements.get('trafficReportContent').textContent, report);

    context.closeTrafficReportModal();
    assert.strictEqual(elements.get('trafficReportModal').classList.contains('active'), false);

    context.resetTrafficReportLog();
    assert.strictEqual(TL.getRawState().firestore.writes.count, 0);
    assert.ok(storage.has(TL.STORAGE_KEY));
}

// 4. Verify collectCurrentUserProgressData does not include traffic log key
{
    assert.ok(!authSrc.includes('fc_star_traffic_log_v1'), 'auth.js must not upload traffic log key');
}

console.log('PASS: All traffic logger tests passed!');
