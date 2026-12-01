const CACHE_NAME = 'fc-star-v504';
const IMAGE_CACHE_NAME = 'fc-star-images-v1';
const EXTERNAL_CACHE_NAME = 'fc-star-ext-v1';

const CACHEABLE_EXTERNAL_HOSTS = new Set([
  'flagcdn.com',
  'www.gstatic.com',
  'cdnjs.cloudflare.com',
  'fonts.googleapis.com',
  'fonts.gstatic.com'
]);

function isCacheableExternalRequest(url) {
  return Boolean(url && CACHEABLE_EXTERNAL_HOSTS.has(url.hostname));
}
const ASSETS = [
  './index.html',
  './difficulty_config.json',
  './style.css',
  './css/global.css',
  './css/card.css',
  './css/pack.css',
  './css/market.css',
  './css/squad.css',
  './css/quiz.css',
  './css/match.css',
  './css/friend.css',
  './css/realtime.css',
  './js/traffic_logger.js',
  './js/state.js',
  './js/utils.js',
  './js/card.js',
  './js/pack.js',
  './js/market.js',
  './js/deck.js',
  './js/squad.js',
  './js/difficulty_config.js',
  './js/match_algorithm.js',
  './js/league.js',
  './js/cup.js',
  './js/acl.js',
  './js/friendly.js',
  './js/update_data.js',
  './js/auth.js',
  './js/friend.js',
  './js/realtime.js',
  './js/achievements.js',
  './js/national_data.js',
  './js/national_squad.js',
  './js/national.js',
  './js/national_hof.js',
  './js/coach_advisor.js',
  './app.js',
  './db.js',
  './sound.js',
  './quiz.js',
  './manifest.json',
  './player_data.js',
  './quiz_data.js',
  './other_teams_data.js',
  './other_teams_data_epl.js',
  './other_teams_data_jleague.js',
  './other_teams_data_ligue1.js',
  './img/mark_jb.svg',
  './img/mark_psg.png'
];

// Install Service Worker and cache essential assets
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[Service Worker] Caching all essential game assets');
      return cache.addAll(ASSETS);
    })
  );
  self.skipWaiting();
});

// Activate Service Worker and clean up old app caches (preserve permanent image & external CDN caches)
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME && key !== IMAGE_CACHE_NAME && key !== EXTERNAL_CACHE_NAME) {
            console.log('[Service Worker] Removing old cache', key);
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

function isImageRequest(url) {
  const path = decodeURIComponent(url.pathname).toLowerCase();
  return (
    path.startsWith('/player/') ||
    path.startsWith('/player2/') ||
    path.startsWith('/img/') ||
    path.includes('/player/') ||
    path.includes('/player2/') ||
    path.includes('/img/') ||
    /\.(webp|png|jpe?g|svg|gif|ico)$/.test(path)
  );
}

function isVersionedStaticAsset(url) {
  const path = url.pathname.toLowerCase();
  return url.searchParams.has('v') && /\.(js|css)$/.test(path);
}

function notifySwTraffic(urlStr, cacheName, fromCache, bytes, category) {
  self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
    const msg = {
      type: 'SW_TRAFFIC_LOG',
      url: urlStr,
      cacheName,
      fromCache,
      bytes: bytes || 0,
      category,
      ts: Date.now()
    };
    clients.forEach((client) => {
      try {
        client.postMessage(msg);
      } catch (e) {}
    });
  }).catch(() => {});
}

function measureAndNotifyNetworkResponse(urlStr, cacheName, response, category) {
  if (!response || response.type === 'opaque') {
    notifySwTraffic(urlStr, cacheName, false, 0, category);
    return;
  }
  const cl = parseInt(response.headers.get('content-length') || '0', 10);
  if (cl > 0) {
    notifySwTraffic(urlStr, cacheName, false, cl, category);
    return;
  }
  try {
    response.clone().arrayBuffer()
      .then((buf) => notifySwTraffic(urlStr, cacheName, false, buf.byteLength, category))
      .catch(() => notifySwTraffic(urlStr, cacheName, false, 0, category));
  } catch (e) {
    notifySwTraffic(urlStr, cacheName, false, 0, category);
  }
}

async function cacheFirst(request, cacheName, allowIgnoreSearchFallback = false, category = 'other') {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) {
    notifySwTraffic(request.url, cacheName, true, 0, category);
    return cached;
  }
  try {
    const networkResponse = await fetch(request);
    if (networkResponse && (networkResponse.status === 200 || networkResponse.type === 'opaque')) {
      cache.put(request, networkResponse.clone()).catch(() => {});
      measureAndNotifyNetworkResponse(request.url, cacheName, networkResponse, category);
    }
    return networkResponse;
  } catch (err) {
    const anyCached = await caches.match(request, allowIgnoreSearchFallback ? { ignoreSearch: true } : undefined);
    if (anyCached) {
      notifySwTraffic(request.url, cacheName, true, 0, category);
      return anyCached;
    }
    throw err;
  }
}

async function networkFirst(request, cacheName, category = 'other') {
  try {
    const networkResponse = await fetch(request);
    if (networkResponse && networkResponse.status === 200) {
      const cache = await caches.open(cacheName);
      cache.put(request, networkResponse.clone());
      measureAndNotifyNetworkResponse(request.url, cacheName, networkResponse, category);
    }
    return networkResponse;
  } catch (err) {
    const cached = await caches.match(request);
    if (cached) {
      notifySwTraffic(request.url, cacheName, true, 0, category);
      return cached;
    }
    throw err;
  }
}

// Fetch intercepted requests: Cache-First for images, versioned assets & static CDNs; Network-First for HTML/others
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') {
    return;
  }

  let url;
  try {
    url = new URL(e.request.url);
  } catch (err) {
    return;
  }

  if (!e.request.url.startsWith(self.location.origin)) {
    if (isCacheableExternalRequest(url)) {
      e.respondWith(cacheFirst(e.request, EXTERNAL_CACHE_NAME, false, 'external'));
    }
    return;
  }

  if (isImageRequest(url)) {
    e.respondWith(cacheFirst(e.request, IMAGE_CACHE_NAME, false, 'image'));
    return;
  }

  if (isVersionedStaticAsset(url)) {
    e.respondWith(cacheFirst(e.request, CACHE_NAME, true, 'asset'));
    return;
  }

  e.respondWith(networkFirst(e.request, CACHE_NAME, 'other'));
});
