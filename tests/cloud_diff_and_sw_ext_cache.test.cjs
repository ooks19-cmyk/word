const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');

// ---------------------------------------------------------------------------
// 1. Service Worker: external CDN cache & opaque response handling
// ---------------------------------------------------------------------------
function testServiceWorkerExternalCache() {
  const swSource = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert.ok(swSource.includes("const CACHE_NAME = 'fc-star-v504'"), 'sw.js CACHE_NAME should be fc-star-v504');
  assert.ok(swSource.includes("const EXTERNAL_CACHE_NAME = 'fc-star-ext-v1'"), 'sw.js should define EXTERNAL_CACHE_NAME');

  const listeners = {};
  const cacheStore = {
    'fc-star-v503': new Map(),
    'fc-star-v504': new Map(),
    'fc-star-images-v1': new Map(),
    'fc-star-ext-v1': new Map()
  };
  const postedMessages = [];

  const mockSelf = {
    location: { origin: 'https://fc-star.example.com' },
    clients: {
      claim: () => Promise.resolve(),
      matchAll: () => Promise.resolve([{ postMessage: (msg) => postedMessages.push(msg) }])
    },
    skipWaiting: () => Promise.resolve(),
    addEventListener: (name, fn) => {
      listeners[name] = fn;
    }
  };

  const mockCaches = {
    keys: () => Promise.resolve(Object.keys(cacheStore)),
    delete: (key) => {
      delete cacheStore[key];
      return Promise.resolve(true);
    },
    open: (name) => {
      if (!cacheStore[name]) cacheStore[name] = new Map();
      const map = cacheStore[name];
      return Promise.resolve({
        match: (req) => Promise.resolve(map.get(typeof req === 'string' ? req : req.url) || null),
        put: (req, res) => {
          map.set(typeof req === 'string' ? req : req.url, res);
          return Promise.resolve();
        },
        addAll: () => Promise.resolve()
      });
    },
    match: (req) => {
      const key = typeof req === 'string' ? req : req.url;
      for (const map of Object.values(cacheStore)) {
        if (map.has(key)) return Promise.resolve(map.get(key));
      }
      return Promise.resolve(null);
    }
  };

  const fetchCalls = [];
  let opaqueBodyCalled = false;
  const mockFetch = (req) => {
    const url = typeof req === 'string' ? req : req.url;
    fetchCalls.push(url);
    if (url.includes('flagcdn.com')) {
      return Promise.resolve({
        type: 'opaque',
        status: 0,
        headers: { get: () => null },
        clone() { return this; },
        arrayBuffer() {
          opaqueBodyCalled = true;
          return Promise.resolve(new ArrayBuffer(8));
        }
      });
    }
    return Promise.resolve({
      type: 'cors',
      status: 200,
      headers: { get: (k) => (k.toLowerCase() === 'content-length' ? '2048' : null) },
      clone() { return this; },
      arrayBuffer() { return Promise.resolve(new ArrayBuffer(2048)); }
    });
  };

  const ctx = {
    self: mockSelf,
    caches: mockCaches,
    fetch: mockFetch,
    URL,
    console: { log: () => {}, warn: () => {}, error: () => {} },
    Promise,
    Set,
    setTimeout,
    clearTimeout
  };
  ctx.self.self = ctx.self;
  vm.runInNewContext(swSource, ctx);

  // Check ASSETS existence
  const assetsMatch = swSource.match(/const ASSETS = \[([\s\S]*?)\];/);
  assert.ok(assetsMatch, 'ASSETS array missing in sw.js');
  const assetUrls = [...assetsMatch[1].matchAll(/'([^']+)'/g)].map(m => m[1]);
  assetUrls.forEach((entry) => {
    if (entry === './') return;
    const rel = entry.replace(/^\.\//, '').split('?')[0];
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing SW pre-cache asset: ${rel}`);
  });

  // Run activate event -> should keep v504, images-v1, ext-v1 and delete v503
  let activatePromise = null;
  listeners.activate({ waitUntil: (p) => { activatePromise = p; } });

  return Promise.resolve(activatePromise).then(async () => {
    assert.ok(!cacheStore['fc-star-v503'], 'Old cache fc-star-v503 should be deleted on activate');
    assert.ok(cacheStore['fc-star-v504'], 'fc-star-v504 must remain');
    assert.ok(cacheStore['fc-star-images-v1'], 'fc-star-images-v1 must remain');
    assert.ok(cacheStore['fc-star-ext-v1'], 'fc-star-ext-v1 must remain');

    // Firestore API must NOT be intercepted
    let firestoreIntercepted = false;
    listeners.fetch({
      request: { method: 'GET', url: 'https://firestore.googleapis.com/v1/projects/foo/databases/(default)/documents/fc_star_users/test' },
      respondWith: () => { firestoreIntercepted = true; }
    });
    assert.strictEqual(firestoreIntercepted, false, 'firestore.googleapis.com must NOT be intercepted by SW');

    // External static CDNs SHOULD be intercepted and cached permanently
    const extUrls = [
      'https://flagcdn.com/w40/kr.png',
      'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore-compat.js',
      'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js',
      'https://fonts.googleapis.com/css2?family=Noto+Sans+KR&display=swap',
      'https://fonts.gstatic.com/s/notosanskr/v36/font.woff2'
    ];

    for (const u of extUrls) {
      let respPromise = null;
      listeners.fetch({
        request: { method: 'GET', url: u },
        respondWith: (p) => { respPromise = p; }
      });
      assert.ok(respPromise, `Expected SW fetch interception for ${u}`);
      await respPromise;
    }

    assert.strictEqual(opaqueBodyCalled, false, 'Opaque flagcdn response must not call arrayBuffer()');
    assert.strictEqual(fetchCalls.length, extUrls.length, 'First request for each CDN URL fetches once');

    // Re-requesting flagcdn should hit fc-star-ext-v1 with 0 new network fetches
    let secondResp = null;
    listeners.fetch({
      request: { method: 'GET', url: 'https://flagcdn.com/w40/kr.png' },
      respondWith: (p) => { secondResp = p; }
    });
    await secondResp;
    assert.strictEqual(fetchCalls.length, extUrls.length, 'Second request for flagcdn must serve from cache without fetch');

    await new Promise(r => setTimeout(r, 20));
    const extMsgs = postedMessages.filter(m => m && m.type === 'SW_TRAFFIC_LOG' && m.category === 'external');
    assert.ok(extMsgs.some(m => m.fromCache === true && m.url.includes('flagcdn.com')), 'SW must notify TrafficLogger with category=external and fromCache=true');
  });
}

// ---------------------------------------------------------------------------
// 2. TrafficLogger: sw.external tracking & report formatting
// ---------------------------------------------------------------------------
function testTrafficLoggerExternalCategory() {
  const loggerSource = fs.readFileSync(path.join(ROOT, 'js/traffic_logger.js'), 'utf8');
  const storage = {};
  const ctx = {
    window: {
      location: { search: '' },
      navigator: { serviceWorker: null },
      addEventListener: () => {}
    },
    localStorage: {
      getItem: (k) => (k in storage ? storage[k] : null),
      setItem: (k, v) => { storage[k] = String(v); },
      removeItem: (k) => { delete storage[k]; }
    },
    document: { getElementById: () => null },
    performance: { now: () => 1000, getEntriesByType: () => [] },
    navigator: {},
    Date,
    Math,
    JSON,
    console: { log: () => {}, warn: () => {}, error: () => {} }
  };
  ctx.window.window = ctx.window;
  vm.runInNewContext(loggerSource, ctx);

  ctx.window.TrafficLogger.reset();
  ctx.window.TrafficLogger.recordSwFetch({
    url: 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js',
    cacheName: 'fc-star-ext-v1',
    fromCache: false,
    bytes: 4096,
    category: 'external'
  });
  ctx.window.TrafficLogger.recordSwFetch({
    url: 'https://flagcdn.com/w40/kr.png',
    cacheName: 'fc-star-ext-v1',
    fromCache: true,
    bytes: 0,
    category: 'external'
  });

  const summary = ctx.window.TrafficLogger.getSummary();
  assert.strictEqual(summary.hasSwTelemetry, true);
  assert.strictEqual(summary.state.sw.external.fetches, 1);
  assert.strictEqual(summary.state.sw.external.hits, 1);
  assert.strictEqual(summary.state.sw.external.bytes, 4096);
  assert.strictEqual(summary.estimatedTotalBytes, 4096);

  const report = ctx.window.TrafficLogger.formatTextReport();
  assert.ok(report.includes('SW 외부 CDN(국기/폰트 등): 캐시히트 1건 / 실제다운 1건'), 'Report should render SW external CDN summary');
}

// ---------------------------------------------------------------------------
// 3. auth.js: Firestore diff partial payload & login/logout skip checks
// ---------------------------------------------------------------------------
function testAuthDiffHelpers() {
  const authSource = fs.readFileSync(path.join(ROOT, 'js/auth.js'), 'utf8');

  // Extract the pure snapshot/diff block safely into a VM context
  const startIdx = authSource.indexOf('const CLOUD_SAVE_INTERVAL = 60000;');
  const endIdx = authSource.indexOf('function startInitialCloudSync(');
  assert.ok(startIdx !== -1 && endIdx > startIdx, 'Could not locate snapshot/diff section in js/auth.js');

  let mockProgressData = null;
  const ctx = {
    playerDeck: {},
    currentUser: 'userA',
    cloudSaveTimeoutId: null,
    isCloudDataSynced: true,
    lastCloudUploadTime: 0,
    dbService: { cloudSaveUserId: 'userA' },
    normalizeUserId: (id) => String(id || '').trim().toLowerCase(),
    collectCurrentUserProgressData: () => mockProgressData,
    clearTimeout,
    JSON,
    Object,
    Array
  };
  vm.runInNewContext(authSource.slice(startIdx, endIdx), ctx);

  const baselineData = {
    userPoints: 100,
    lastLoginDate: '2026. 12. 1.',
    isDataSaverMode: false,
    playerDeck: { messi: { quantity: 1, awakening: 2 }, son: { quantity: 2, awakening: 0 } },
    cupState: { round: 4, team: 'KOR' }
  };

  // Without baseline -> returns full payload copy
  const initialFull = ctx.buildProgressDiffPayload(baselineData, 'userA');
  assert.deepStrictEqual(Object.keys(initialFull).sort(), Object.keys(baselineData).sort());

  // Set baseline for userA
  mockProgressData = baselineData;
  ctx.captureCloudBaselineSnapshot('userA');

  // Identical values even with different object key insertion order -> empty diff (0 B)
  const reorderedData = {
    userPoints: 100,
    lastLoginDate: '2026. 12. 1.',
    isDataSaverMode: false,
    playerDeck: { son: { awakening: 0, quantity: 2 }, messi: { awakening: 2, quantity: 1 } },
    cupState: { team: 'KOR', round: 4 }
  };
  const noChangeDiff = ctx.buildProgressDiffPayload(reorderedData, 'userA');
  assert.deepStrictEqual(Object.keys(noChangeDiff), [], 'Identical data with reordered keys must produce 0 changed fields');

  // Login +3 FP reward scenario -> only userPoints & lastLoginDate in diff (omitting playerDeck, cupState)
  const rewardedData = {
    ...reorderedData,
    userPoints: 103,
    lastLoginDate: '2026. 12. 2.'
  };
  const rewardDiff = ctx.buildProgressDiffPayload(rewardedData, 'userA');
  assert.deepStrictEqual(JSON.parse(JSON.stringify(rewardDiff)), {
    userPoints: 103,
    lastLoginDate: '2026. 12. 2.'
  });

  // Data saver toggle scenario -> only isDataSaverMode
  ctx.setCloudBaselineSnapshot(rewardedData, 'userA');
  const saverToggleDiff = ctx.buildProgressDiffPayload({ ...rewardedData, isDataSaverMode: true }, 'userA');
  assert.deepStrictEqual(JSON.parse(JSON.stringify(saverToggleDiff)), { isDataSaverMode: true });

  // Different user -> must NOT reuse userA baseline; returns full payload
  const otherUserDiff = ctx.buildProgressDiffPayload(rewardedData, 'userB');
  assert.deepStrictEqual(Object.keys(otherUserDiff).sort(), Object.keys(rewardedData).sort());

  // Source-level assertions for login / logout / data saver flows
  assert.ok(authSource.includes('captureCloudBaselineSnapshot(targetUserId);'), 'syncUserDataOnLogin should capture baseline before +3 FP check');
  assert.ok(!authSource.includes('2차 안전 백업도 진행'), 'Duplicate 2.5s post-login upload timer should be removed');
  assert.ok(authSource.includes('변경된 데이터가 없어 로그아웃 클라우드 저장을 건너뜁니다 (0 B)'), 'handleLogout should skip Firestore write when diff is empty');
  assert.ok(authSource.includes('절약 모드 설정 자체는 diff payload(isDataSaverMode 1필드)만 즉시 클라우드에 동기화'), 'toggleDataSaverMode should sync isDataSaverMode toggle via diff');
}

// ---------------------------------------------------------------------------
// 4. Option B: Friend tab blocked & full-collection reads disabled (0 B)
// ---------------------------------------------------------------------------
async function testFriendAndFullCollectionReadDisabled() {
  const htmlSource = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const appSource = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  const dbSource = fs.readFileSync(path.join(ROOT, 'db.js'), 'utf8');
  const friendSource = fs.readFileSync(path.join(ROOT, 'js/friend.js'), 'utf8');

  // 4-1. index.html hides & disables #tabFriendBtn + bumps script versions
  assert.ok(
    /<button[^>]*id="tabFriendBtn"[^>]*style="display:\s*none;"[^>]*disabled/.test(htmlSource),
    'index.html must hide and disable #tabFriendBtn'
  );
  assert.ok(htmlSource.includes('src="db.js?v=2.10"'), 'index.html should load db.js?v=2.10');
  assert.ok(htmlSource.includes('src="js/friend.js?v=1.6"'), 'index.html should load js/friend.js?v=1.6');
  assert.ok(htmlSource.includes('src="app.js?v=4.6"'), 'index.html should load app.js?v=4.6');

  // 4-2. app.js switchTab('friend') exits before activating friendSection or initFriendTab
  let toastMsg = null;
  let friendInitCalled = false;
  const friendBtnClasses = new Set();
  const friendSectionClasses = new Set();
  const makeClassList = (set) => ({
    add: (c) => set.add(c),
    remove: (c) => set.delete(c)
  });
  const appCtx = {
    document: {
      getElementById: (id) => {
        if (id === 'tabFriendBtn') return { classList: makeClassList(friendBtnClasses) };
        if (id === 'friendSection') return { classList: makeClassList(friendSectionClasses) };
        return { classList: makeClassList(new Set()) };
      },
      querySelector: () => null,
      addEventListener: () => {}
    },
    window: { addEventListener: () => {} },
    currentAppActiveTab: 'market',
    navigator: {},
    localStorage: { getItem: () => null, setItem: () => {} },
    showToast: (m) => { toastMsg = m; },
    initFriendTab: () => { friendInitCalled = true; },
    renderUserPoints: () => {},
    console: { log: () => {}, warn: () => {}, error: () => {} },
    Object
  };
  const switchTabStart = appSource.indexOf('function switchTab(');
  const switchTabEnd = appSource.indexOf('// 리그에 따른 상단 헤더 로고 엠블럼 동적 갱신');
  assert.ok(switchTabStart !== -1 && switchTabEnd > switchTabStart, 'Could not locate switchTab in app.js');
  vm.runInNewContext(appSource.slice(switchTabStart, switchTabEnd), appCtx);
  appCtx.switchTab('friend');
  assert.strictEqual(friendInitCalled, false, 'switchTab("friend") must NOT call initFriendTab()');
  assert.strictEqual(friendSectionClasses.has('active'), false, 'switchTab("friend") must NOT activate friendSection');
  assert.ok(toastMsg && toastMsg.includes('비활성화'), 'switchTab("friend") should show disabled toast');

  // 4-3. db.js fetchRankings() & fetchFriendlyOpponents() must make 0 Firestore collection queries
  let firestoreCollectionCalls = 0;
  const dbCtx = {
    window: {},
    firebase: undefined,
    localStorage: { getItem: () => null, setItem: () => {} },
    console: { log: () => {}, warn: () => {}, error: () => {} },
    Date,
    Object,
    Array,
    JSON,
    Promise
  };
  vm.runInNewContext(dbSource + '\n;this.__dbService = dbService;', dbCtx);
  dbCtx.__dbService.isFirebase = true;
  dbCtx.__dbService.firestore = {
    collection: () => {
      firestoreCollectionCalls++;
      throw new Error('Should not query fc_star_users collection');
    }
  };

  const rankings = await dbCtx.__dbService.fetchRankings();
  assert.deepStrictEqual(JSON.parse(JSON.stringify(rankings)), [], 'fetchRankings() must return [] without querying Firestore');
  assert.strictEqual(firestoreCollectionCalls, 0);

  const opponents = await dbCtx.__dbService.fetchFriendlyOpponents('userA');
  assert.strictEqual(opponents.length, 3, 'fetchFriendlyOpponents() must return 3 local mock opponents');
  assert.ok(opponents.every(o => o.isMock === true), 'Returned friendly opponents must all be local mock bots');
  assert.strictEqual(firestoreCollectionCalls, 0);

  // 4-4. js/friend.js initFriendTab() returns [] cleanly without calling fetchRankings or touching localStorage
  let fetchRankingsCalled = false;
  let localStorageReadCalled = false;
  const listEl = { innerHTML: '' };
  const friendCtx = {
    document: {
      getElementById: (id) => (id === 'friendListScroll' ? listEl : null),
      addEventListener: () => {}
    },
    localStorage: {
      getItem: () => { localStorageReadCalled = true; return null; },
      setItem: () => {}
    },
    dbService: {
      fetchRankings: () => {
        fetchRankingsCalled = true;
        return Promise.resolve([]);
      }
    },
    console: { log: () => {}, warn: () => {}, error: () => {} },
    Promise
  };
  vm.runInNewContext(friendSource, friendCtx);
  const friendRes = await friendCtx.initFriendTab(true);
  assert.deepStrictEqual(JSON.parse(JSON.stringify(friendRes)), []);
  assert.strictEqual(fetchRankingsCalled, false, 'initFriendTab() must NOT call dbService.fetchRankings()');
  assert.strictEqual(localStorageReadCalled, false, 'initFriendTab() must NOT read localStorage cache while disabled');
  assert.ok(listEl.innerHTML.includes('일시 비활성화'), 'initFriendTab() should render disabled placeholder text');
}

Promise.resolve()
  .then(() => testServiceWorkerExternalCache())
  .then(() => testTrafficLoggerExternalCategory())
  .then(() => testAuthDiffHelpers())
  .then(() => testFriendAndFullCollectionReadDisabled())
  .then(() => {
    console.log('✅ cloud_diff_and_sw_ext_cache.test.cjs PASSED');
  })
  .catch((err) => {
    console.error('❌ Test failed:', err);
    process.exit(1);
  });
