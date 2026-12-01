/* js/traffic_logger.js - Local-only data/network traffic diagnostic logger */
(function (global) {
    'use strict';

    const STORAGE_KEY = 'fc_star_traffic_log_v1';
    const MAX_EVENTS = 80;
    const MAX_HISTORY = 20;
    const MAX_URLS = 40;
    const SAVE_THROTTLE_MS = 5000;

    function createEmptyState() {
        return {
            version: 1,
            startedAt: Date.now(),
            lastUpdatedAt: Date.now(),
            pageLoads: 0,
            sw: {
                images: { hits: 0, fetches: 0, bytes: 0 },
                assets: { hits: 0, fetches: 0, bytes: 0 },
                external: { hits: 0, fetches: 0, bytes: 0 },
                other: { hits: 0, fetches: 0, bytes: 0 }
            },
            resources: {
                sameOriginImages: { count: 0, transferBytes: 0, cachedCount: 0 },
                sameOriginAssets: { count: 0, transferBytes: 0, cachedCount: 0 },
                externalByHost: {}
            },
            firestore: {
                writes: { count: 0, bytes: 0, byOp: {}, lastTopFields: [] },
                reads: { count: 0, docs: 0, bytes: 0, networkBytes: 0, cacheHits: 0, byOp: {} },
                dataSaverBlockedWrites: 0
            },
            dataSaverHistory: [],
            cacheErrors: [],
            friendCacheHits: 0,
            tts: {
                count: 0,
                localCount: 0,
                networkCount: 0,
                unknownCount: 0,
                voices: {}
            },
            topUrls: {},
            recentEvents: []
        };
    }

    function normalizeState(raw) {
        const base = createEmptyState();
        if (!raw || typeof raw !== 'object') return base;
        if (typeof raw.startedAt === 'number' && raw.startedAt > 0) base.startedAt = raw.startedAt;
        if (typeof raw.lastUpdatedAt === 'number') base.lastUpdatedAt = raw.lastUpdatedAt;
        if (typeof raw.pageLoads === 'number') base.pageLoads = raw.pageLoads;

        if (raw.sw && typeof raw.sw === 'object') {
            ['images', 'assets', 'external', 'other'].forEach(k => {
                if (raw.sw[k]) {
                    base.sw[k].hits = Number(raw.sw[k].hits) || 0;
                    base.sw[k].fetches = Number(raw.sw[k].fetches) || 0;
                    base.sw[k].bytes = Number(raw.sw[k].bytes) || 0;
                }
            });
        }
        if (raw.resources && typeof raw.resources === 'object') {
            ['sameOriginImages', 'sameOriginAssets'].forEach(k => {
                if (raw.resources[k]) {
                    base.resources[k].count = Number(raw.resources[k].count) || 0;
                    base.resources[k].transferBytes = Number(raw.resources[k].transferBytes) || 0;
                    base.resources[k].cachedCount = Number(raw.resources[k].cachedCount) || 0;
                }
            });
            if (raw.resources.externalByHost && typeof raw.resources.externalByHost === 'object') {
                base.resources.externalByHost = raw.resources.externalByHost;
            }
        }
        if (raw.firestore && typeof raw.firestore === 'object') {
            if (raw.firestore.writes) {
                base.firestore.writes.count = Number(raw.firestore.writes.count) || 0;
                base.firestore.writes.bytes = Number(raw.firestore.writes.bytes) || 0;
                base.firestore.writes.byOp = raw.firestore.writes.byOp || {};
                base.firestore.writes.lastTopFields = Array.isArray(raw.firestore.writes.lastTopFields) ? raw.firestore.writes.lastTopFields : [];
            }
            if (raw.firestore.reads) {
                base.firestore.reads.count = Number(raw.firestore.reads.count) || 0;
                base.firestore.reads.docs = Number(raw.firestore.reads.docs) || 0;
                base.firestore.reads.bytes = Number(raw.firestore.reads.bytes) || 0;
                base.firestore.reads.networkBytes = Number(raw.firestore.reads.networkBytes) || 0;
                base.firestore.reads.cacheHits = Number(raw.firestore.reads.cacheHits) || 0;
                base.firestore.reads.byOp = raw.firestore.reads.byOp || {};
            }
            base.firestore.dataSaverBlockedWrites = Number(raw.firestore.dataSaverBlockedWrites) || 0;
        }
        if (Array.isArray(raw.dataSaverHistory)) base.dataSaverHistory = raw.dataSaverHistory.slice(-MAX_HISTORY);
        if (Array.isArray(raw.cacheErrors)) base.cacheErrors = raw.cacheErrors.slice(-MAX_HISTORY);
        base.friendCacheHits = Number(raw.friendCacheHits) || 0;
        if (raw.tts && typeof raw.tts === 'object') {
            base.tts.count = Number(raw.tts.count) || 0;
            base.tts.localCount = Number(raw.tts.localCount) || 0;
            base.tts.networkCount = Number(raw.tts.networkCount) || 0;
            base.tts.unknownCount = Number(raw.tts.unknownCount) || 0;
            base.tts.voices = raw.tts.voices || {};
        }
        if (raw.topUrls && typeof raw.topUrls === 'object') base.topUrls = raw.topUrls;
        if (Array.isArray(raw.recentEvents)) base.recentEvents = raw.recentEvents.slice(-MAX_EVENTS);
        return base;
    }

    function utf8ByteLength(str) {
        if (typeof str !== 'string' || !str) return 0;
        try {
            if (typeof TextEncoder !== 'undefined') {
                return new TextEncoder().encode(str).length;
            }
            return unescape(encodeURIComponent(str)).length;
        } catch (e) {
            return str.length * 2;
        }
    }

    function estimateJsonBytes(obj) {
        if (obj === null || obj === undefined) return 0;
        try {
            const str = (typeof obj === 'string') ? obj : JSON.stringify(obj);
            return utf8ByteLength(str || '');
        } catch (e) {
            return 0;
        }
    }

    function computeTopFields(obj, limit = 5) {
        if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return [];
        const list = [];
        Object.keys(obj).forEach(key => {
            try {
                const bytes = estimateJsonBytes(obj[key]);
                list.push({ key, bytes });
            } catch (e) {}
        });
        list.sort((a, b) => b.bytes - a.bytes);
        return list.slice(0, limit);
    }

    function formatBytes(bytes) {
        const b = Number(bytes) || 0;
        if (b < 1024) return `${b} B`;
        if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
        return `${(b / (1024 * 1024)).toFixed(2)} MB`;
    }

    function shortenUrl(rawUrl) {
        if (!rawUrl || typeof rawUrl !== 'string') return '';
        try {
            const origin = (typeof location !== 'undefined' && location.origin) ? location.origin : '';
            const u = new URL(rawUrl, origin || 'http://localhost');
            if (origin && u.origin === origin) {
                return decodeURIComponent(u.pathname) + (u.search || '');
            }
            if (u.host === 'firestore.googleapis.com') {
                return `${u.host}/google.firestore.v1.Firestore/...`;
            }
            return `${u.host}${decodeURIComponent(u.pathname)}`;
        } catch (e) {
            return rawUrl.slice(0, 120);
        }
    }

    function isImagePath(urlStr) {
        const lower = (urlStr || '').toLowerCase();
        return (
            lower.includes('/player/') ||
            lower.includes('/player2/') ||
            lower.includes('/img/') ||
            /\.(webp|png|jpe?g|svg|gif|ico)(\?|$)/.test(lower)
        );
    }

    let state = createEmptyState();
    let saveTimer = null;
    let lastSaveTs = 0;

    function loadState() {
        try {
            if (typeof localStorage === 'undefined') return;
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
                state = normalizeState(JSON.parse(saved));
            }
        } catch (e) {
            state = createEmptyState();
        }
    }

    function persistNow() {
        try {
            if (typeof localStorage === 'undefined') return;
            state.lastUpdatedAt = Date.now();
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
            lastSaveTs = Date.now();
        } catch (e) {
            // Do not recurse into recordCacheError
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

    function pushEvent(kind, label, bytes, detail) {
        state.recentEvents.push({
            ts: Date.now(),
            kind,
            label: String(label || ''),
            bytes: Number(bytes) || 0,
            detail: detail ? String(detail) : ''
        });
        if (state.recentEvents.length > MAX_EVENTS) {
            state.recentEvents.splice(0, state.recentEvents.length - MAX_EVENTS);
        }
    }

    function trackUrl(shortUrl, bytes, fromCache) {
        if (!shortUrl) return;
        const entry = state.topUrls[shortUrl] || { count: 0, bytes: 0, hits: 0, fetches: 0 };
        entry.count += 1;
        entry.bytes += Number(bytes) || 0;
        if (fromCache === true) entry.hits += 1;
        else if (fromCache === false) entry.fetches += 1;
        state.topUrls[shortUrl] = entry;

        const keys = Object.keys(state.topUrls);
        if (keys.length > MAX_URLS + 10) {
            keys.sort((a, b) => (state.topUrls[b].bytes - state.topUrls[a].bytes) || (state.topUrls[b].count - state.topUrls[a].count));
            keys.slice(MAX_URLS).forEach(k => delete state.topUrls[k]);
        }
    }

    const TrafficLogger = {
        STORAGE_KEY,

        recordSwFetch({ url, cacheName, fromCache, bytes, category } = {}) {
            let cat = 'other';
            if (category === 'image' || category === 'images') {
                cat = 'images';
            } else if (category === 'asset' || category === 'assets') {
                cat = 'assets';
            } else if (category === 'external') {
                cat = 'external';
            }
            const bucket = state.sw[cat];
            const byteNum = Number(bytes) || 0;
            const shortUrl = shortenUrl(url);

            if (fromCache) {
                bucket.hits += 1;
                trackUrl(shortUrl, 0, true);
            } else {
                bucket.fetches += 1;
                bucket.bytes += byteNum;
                trackUrl(shortUrl, byteNum, false);
                pushEvent('sw_fetch', `[SW ${cat}] ${shortUrl}`, byteNum, cacheName || '');
            }
            schedulePersist();
        },

        recordResourceEntry(entry) {
            if (!entry || !entry.name) return;
            const name = String(entry.name);
            if (name.startsWith('data:') || name.startsWith('blob:')) return;

            const transfer = Number(entry.transferSize) || 0;
            const encoded = Number(entry.encodedBodySize) || 0;
            const origin = (typeof location !== 'undefined' && location.origin) ? location.origin : '';
            let isSameOrigin = false;
            let host = 'unknown';

            try {
                const u = new URL(name, origin || 'http://localhost');
                host = u.host || 'unknown';
                isSameOrigin = !!origin && u.origin === origin;
            } catch (e) {
                isSameOrigin = !/^https?:\/\//i.test(name);
            }

            const shortUrl = shortenUrl(name);

            if (isSameOrigin) {
                const bucket = isImagePath(name) ? state.resources.sameOriginImages : state.resources.sameOriginAssets;
                bucket.count += 1;
                if (transfer > 0) {
                    bucket.transferBytes += transfer;
                    trackUrl(shortUrl, transfer, false);
                    pushEvent('res_net', `[NET] ${shortUrl}`, transfer, entry.initiatorType || '');
                } else {
                    bucket.cachedCount += 1;
                }
            } else {
                const hostBucket = state.resources.externalByHost[host] || { count: 0, transferBytes: 0, encodedBytes: 0 };
                hostBucket.count += 1;
                hostBucket.transferBytes += transfer;
                hostBucket.encodedBytes += encoded;
                state.resources.externalByHost[host] = hostBucket;
                trackUrl(shortUrl, transfer, transfer === 0 ? null : false);
                if (host !== 'firestore.googleapis.com' || transfer > 0) {
                    pushEvent('ext_res', `[EXT] ${shortUrl}`, transfer || encoded, entry.initiatorType || '');
                }
            }
            schedulePersist();
        },

        recordFirestoreWrite(op, payloadObj) {
            const bytes = estimateJsonBytes(payloadObj);
            const opKey = op || 'update';
            const writes = state.firestore.writes;
            writes.count += 1;
            writes.bytes += bytes;
            const prevOp = writes.byOp[opKey] || { count: 0, bytes: 0 };
            prevOp.count += 1;
            prevOp.bytes += bytes;
            writes.byOp[opKey] = prevOp;
            if (payloadObj && typeof payloadObj === 'object' && !Array.isArray(payloadObj)) {
                writes.lastTopFields = computeTopFields(payloadObj, 5);
            }
            pushEvent('fs_write', `Firestore 쓰기 (${opKey})`, bytes, '');
            schedulePersist();
        },

        recordFirestoreRead(op, docCount, payloadObj, fromCache = false) {
            const bytes = estimateJsonBytes(payloadObj);
            const opKey = op || 'get';
            const reads = state.firestore.reads;
            reads.count += 1;
            reads.docs += Number(docCount) || 0;
            reads.bytes += bytes;
            if (fromCache) {
                reads.cacheHits += 1;
            } else {
                reads.networkBytes += bytes;
            }
            const prevOp = reads.byOp[opKey] || { count: 0, docs: 0, bytes: 0, networkBytes: 0, cacheHits: 0 };
            prevOp.count += 1;
            prevOp.docs += Number(docCount) || 0;
            prevOp.bytes += bytes;
            if (fromCache) prevOp.cacheHits += 1;
            else prevOp.networkBytes += bytes;
            reads.byOp[opKey] = prevOp;

            pushEvent(
                'fs_read',
                `Firestore 읽기 (${opKey}, ${Number(docCount) || 0}문서)`,
                fromCache ? 0 : bytes,
                fromCache ? `cache(${formatBytes(bytes)})` : 'server'
            );
            schedulePersist();
        },

        recordDataSaverBlocked(reason) {
            state.firestore.dataSaverBlockedWrites += 1;
            pushEvent('saver_block', '절약모드 업로드 차단', 0, reason || '');
            schedulePersist();
        },

        recordDataSaverState(enabled, source) {
            state.dataSaverHistory.push({
                ts: Date.now(),
                enabled: Boolean(enabled),
                source: String(source || 'unknown')
            });
            if (state.dataSaverHistory.length > MAX_HISTORY) {
                state.dataSaverHistory.splice(0, state.dataSaverHistory.length - MAX_HISTORY);
            }
            pushEvent('saver_state', `절약모드 ${enabled ? 'ON' : 'OFF'}`, 0, source || '');
            schedulePersist();
        },

        recordCacheError(key, err, payloadBytes = 0) {
            const msg = err && err.message ? err.message : String(err || 'unknown error');
            state.cacheErrors.push({
                ts: Date.now(),
                key: String(key || ''),
                message: msg,
                payloadBytes: Number(payloadBytes) || 0
            });
            if (state.cacheErrors.length > MAX_HISTORY) {
                state.cacheErrors.splice(0, state.cacheErrors.length - MAX_HISTORY);
            }
            pushEvent('cache_err', `캐시 오류 (${key})`, payloadBytes, msg);
            schedulePersist();
        },

        recordFriendCacheHit(userCount) {
            state.friendCacheHits += 1;
            pushEvent('friend_cache', `친구 순위표 로컬 캐시 히트 (${userCount || 0}명)`, 0, '');
            schedulePersist();
        },

        recordTts(word, voice) {
            state.tts.count += 1;
            let locality = 'unknown';
            let voiceName = 'default';
            if (voice && typeof voice === 'object') {
                voiceName = voice.name || voice.voiceURI || 'unnamed';
                if (voice.localService === true) {
                    state.tts.localCount += 1;
                    locality = 'local';
                } else if (voice.localService === false) {
                    state.tts.networkCount += 1;
                    locality = 'network';
                } else {
                    state.tts.unknownCount += 1;
                }
            } else {
                state.tts.unknownCount += 1;
            }
            const vKey = `${voiceName} [${locality}]`;
            state.tts.voices[vKey] = (state.tts.voices[vKey] || 0) + 1;
            if (locality === 'network') {
                pushEvent('tts_net', `TTS 네트워크 음성 (${word || ''})`, 0, voiceName);
            }
            schedulePersist();
        },

        getSummary() {
            const now = Date.now();
            const elapsedMs = Math.max(1000, now - (state.startedAt || now));
            const elapsedMin = elapsedMs / 60000;

            const swNetworkBytes =
                (state.sw.images.bytes || 0) +
                (state.sw.assets.bytes || 0) +
                ((state.sw.external && state.sw.external.bytes) || 0) +
                (state.sw.other.bytes || 0);
            const directSameOriginBytes =
                (state.resources.sameOriginImages.transferBytes || 0) +
                (state.resources.sameOriginAssets.transferBytes || 0);

            let externalTransferBytes = 0;
            Object.values(state.resources.externalByHost || {}).forEach(h => {
                externalTransferBytes += Number(h.transferBytes) || 0;
            });

            const fsWriteBytes = Number(state.firestore.writes.bytes) || 0;
            const fsReadNetworkBytes = Number(state.firestore.reads.networkBytes) || 0;

            const extSw = state.sw.external || { hits: 0, fetches: 0 };
            const hasSwTelemetry = (state.sw.images.hits + state.sw.images.fetches + state.sw.assets.hits + state.sw.assets.fetches + extSw.hits + extSw.fetches + state.sw.other.hits + state.sw.other.fetches) > 0;
            const hasSwController = Boolean(typeof navigator !== 'undefined' && navigator.serviceWorker && navigator.serviceWorker.controller);

            const localNetworkBytes = hasSwTelemetry ? swNetworkBytes : directSameOriginBytes;
            const estimatedTotalBytes = localNetworkBytes + externalTransferBytes + fsWriteBytes + fsReadNetworkBytes;
            const projectedHourlyMB = elapsedMs >= 10000
                ? (estimatedTotalBytes / (1024 * 1024)) * (3600000 / elapsedMs)
                : null;

            let lsDataSaver = null;
            try {
                if (typeof localStorage !== 'undefined') lsDataSaver = localStorage.getItem('fc_star_data_saver');
            } catch (e) {}

            return {
                elapsedMs,
                elapsedMin,
                hasSwController,
                hasSwTelemetry,
                runtimeDataSaver: (typeof isDataSaverMode !== 'undefined') ? Boolean(isDataSaverMode) : null,
                localStorageDataSaver: lsDataSaver,
                swNetworkBytes,
                directSameOriginBytes,
                externalTransferBytes,
                fsWriteBytes,
                fsReadNetworkBytes,
                estimatedTotalBytes,
                projectedHourlyMB,
                state
            };
        },

        formatTextReport() {
            const s = this.getSummary();
            const st = s.state;
            const lines = [];
            lines.push('=== FC STAR 데이터 사용량 진단 리포트 ===');
            lines.push(`측정 경과: ${s.elapsedMin.toFixed(1)}분 (페이지 로드 ${st.pageLoads}회)`);
            lines.push(`추정 총 네트워크: ${formatBytes(s.estimatedTotalBytes)} | 시간당 환산: ${s.projectedHourlyMB === null ? '측정 중(10초 이상 필요)' : s.projectedHourlyMB.toFixed(2) + ' MB/시간'}`);
            lines.push(`SW 컨트롤러: ${s.hasSwController ? '활성 (ON)' : '비활성/미적용 (OFF)'} | 절약모드(메모리/저장소): ${s.runtimeDataSaver} / ${s.localStorageDataSaver}`);
            lines.push('');

            const swImgTotal = st.sw.images.hits + st.sw.images.fetches;
            const swImgHitRate = swImgTotal > 0 ? ((st.sw.images.hits / swImgTotal) * 100).toFixed(1) : '0.0';
            lines.push('[1] 이미지 & 정적 파일 (SW 계측)');
            lines.push(`- SW 이미지: 캐시히트 ${st.sw.images.hits}건 / 실제다운 ${st.sw.images.fetches}건 (${formatBytes(st.sw.images.bytes)}) · 히트율 ${swImgHitRate}%`);
            lines.push(`- SW JS/CSS: 캐시히트 ${st.sw.assets.hits}건 / 실제다운 ${st.sw.assets.fetches}건 (${formatBytes(st.sw.assets.bytes)})`);
            const extSw = st.sw.external || { hits: 0, fetches: 0, bytes: 0 };
            lines.push(`- SW 외부 CDN(국기/폰트 등): 캐시히트 ${extSw.hits}건 / 실제다운 ${extSw.fetches}건 (${formatBytes(extSw.bytes)})`);
            lines.push(`- SW 기타(HTML 등): 캐시히트 ${st.sw.other.hits}건 / 실제다운 ${st.sw.other.fetches}건 (${formatBytes(st.sw.other.bytes)})`);
            lines.push(`- Performance API 내부 이미지: 총 ${st.resources.sameOriginImages.count}건 (캐시 ${st.resources.sameOriginImages.cachedCount} / 직접전송 ${formatBytes(st.resources.sameOriginImages.transferBytes)})`);
            lines.push('');

            lines.push('[2] Firestore 클라우드 송수신');
            lines.push(`- 쓰기(업로드): ${st.firestore.writes.count}회 · ${formatBytes(st.firestore.writes.bytes)} (절약모드 차단 ${st.firestore.dataSaverBlockedWrites}회)`);
            lines.push(`- 읽기(다운로드): ${st.firestore.reads.count}회 (${st.firestore.reads.docs}문서) · 서버전송 ${formatBytes(st.firestore.reads.networkBytes)} (캐시 ${st.firestore.reads.cacheHits}회)`);
            const writeOps = Object.entries(st.firestore.writes.byOp || {});
            if (writeOps.length > 0) {
                lines.push(`  · 쓰기 상세: ${writeOps.map(([k, v]) => `${k} ${v.count}회(${formatBytes(v.bytes)})`).join(', ')}`);
            }
            const readOps = Object.entries(st.firestore.reads.byOp || {});
            if (readOps.length > 0) {
                lines.push(`  · 읽기 상세: ${readOps.map(([k, v]) => `${k} ${v.count}회/${v.docs}문서(${formatBytes(v.networkBytes)})`).join(', ')}`);
            }
            if (st.firestore.writes.lastTopFields && st.firestore.writes.lastTopFields.length > 0) {
                lines.push(`  · 최근 업로드 큰 필드 Top5: ${st.firestore.writes.lastTopFields.map(f => `${f.key}=${formatBytes(f.bytes)}`).join(', ')}`);
            }
            lines.push(`- 친구 순위표 캐시히트: ${st.friendCacheHits}회`);
            lines.push('');

            lines.push('[3] 외부 도메인 요청 (flagcdn/CDN/Firebase)');
            const extHosts = Object.entries(st.resources.externalByHost || {});
            if (extHosts.length === 0) {
                lines.push('- 없음');
            } else {
                extHosts.sort((a, b) => (b[1].transferBytes - a[1].transferBytes) || (b[1].count - a[1].count));
                extHosts.forEach(([h, v]) => {
                    lines.push(`- ${h}: ${v.count}회 (transfer ${formatBytes(v.transferBytes)} / encoded ${formatBytes(v.encodedBytes)})`);
                });
            }
            lines.push('');

            lines.push('[4] 단어 퀴즈 TTS & 상태 이상');
            lines.push(`- TTS 발화: 총 ${st.tts.count}회 (로컬 ${st.tts.localCount} / 네트워크음성 ${st.tts.networkCount} / 미상 ${st.tts.unknownCount})`);
            const voiceEntries = Object.entries(st.tts.voices || {});
            if (voiceEntries.length > 0) {
                lines.push(`  · 사용 음성: ${voiceEntries.map(([k, v]) => `${k} x${v}`).join(', ')}`);
            }
            if (st.dataSaverHistory.length > 0) {
                const histStr = st.dataSaverHistory.slice(-5).map(h => `${new Date(h.ts).toTimeString().slice(0, 8)} ${h.enabled ? 'ON' : 'OFF'}(${h.source})`).join(' -> ');
                lines.push(`- 절약모드 변경 이력: ${histStr}`);
            }
            if (st.cacheErrors.length > 0) {
                lines.push(`- ⚠️ 캐시 오류(${st.cacheErrors.length}건): ${st.cacheErrors.slice(-3).map(e => `${e.key}:${e.message}(${formatBytes(e.payloadBytes)})`).join('; ')}`);
            }
            lines.push('');

            lines.push('[5] 네트워크 전송량 상위 URL (Top 10)');
            const topUrls = Object.entries(st.topUrls || {})
                .sort((a, b) => (b[1].bytes - a[1].bytes) || (b[1].count - a[1].count))
                .slice(0, 10);
            if (topUrls.length === 0) {
                lines.push('- 없음');
            } else {
                topUrls.forEach(([u, info], idx) => {
                    lines.push(`${idx + 1}. ${u} — ${formatBytes(info.bytes)} (요청 ${info.count}회, 캐시히트 ${info.hits}, 다운 ${info.fetches})`);
                });
            }

            return lines.join('\n');
        },

        reset() {
            state = createEmptyState();
            state.pageLoads = 1;
            if (saveTimer) {
                clearTimeout(saveTimer);
                saveTimer = null;
            }
            try {
                if (typeof localStorage !== 'undefined') localStorage.removeItem(STORAGE_KEY);
            } catch (e) {}
            persistNow();
            const pre = (typeof document !== 'undefined') ? document.getElementById('trafficReportContent') : null;
            if (pre) pre.textContent = this.formatTextReport();
        },

        getRawState() {
            return state;
        },

        downloadJson() {
            try {
                if (typeof document === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined') return;
                const payload = {
                    summary: this.getSummary(),
                    reportText: this.formatTextReport(),
                    exportedAt: new Date().toISOString()
                };
                const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 12);
                a.href = url;
                a.download = `fc_star_traffic_log_${stamp}.json`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                setTimeout(() => URL.revokeObjectURL(url), 1000);
            } catch (e) {
                console.warn('트래픽 로그 JSON 저장 실패:', e);
            }
        }
    };

    function initBrowserCollectors() {
        loadState();
        state.pageLoads += 1;

        if (typeof PerformanceObserver !== 'undefined') {
            try {
                const observer = new PerformanceObserver((list) => {
                    list.getEntries().forEach((entry) => TrafficLogger.recordResourceEntry(entry));
                });
                observer.observe({ type: 'resource', buffered: true });
            } catch (e) {
                if (typeof performance !== 'undefined' && typeof performance.getEntriesByType === 'function') {
                    performance.getEntriesByType('resource').forEach((entry) => TrafficLogger.recordResourceEntry(entry));
                }
            }
        } else if (typeof performance !== 'undefined' && typeof performance.getEntriesByType === 'function') {
            performance.getEntriesByType('resource').forEach((entry) => TrafficLogger.recordResourceEntry(entry));
        }

        if (typeof navigator !== 'undefined' && navigator.serviceWorker && typeof navigator.serviceWorker.addEventListener === 'function') {
            navigator.serviceWorker.addEventListener('message', (event) => {
                if (event && event.data && event.data.type === 'SW_TRAFFIC_LOG') {
                    TrafficLogger.recordSwFetch(event.data);
                }
            });
        }

        if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
            document.addEventListener('visibilitychange', () => {
                if (document.hidden) persistNow();
            });
        }
        if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
            window.addEventListener('pagehide', persistNow);
        }

        schedulePersist();
    }

    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
        initBrowserCollectors();
    }

    global.TrafficLogger = TrafficLogger;

    global.openTrafficReportModal = function () {
        const modal = (typeof document !== 'undefined') ? document.getElementById('trafficReportModal') : null;
        const contentEl = (typeof document !== 'undefined') ? document.getElementById('trafficReportContent') : null;
        if (contentEl) {
            contentEl.textContent = TrafficLogger.formatTextReport();
        }
        if (modal) {
            modal.classList.add('active');
        }
    };

    global.closeTrafficReportModal = function () {
        const modal = (typeof document !== 'undefined') ? document.getElementById('trafficReportModal') : null;
        if (modal) {
            modal.classList.remove('active');
        }
    };

    global.copyTrafficReportText = function () {
        const text = TrafficLogger.formatTextReport();
        if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(() => {
                if (typeof showToast === 'function') showToast('📋 데이터 진단 리포트를 클립보드에 복사했습니다.');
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
            if (typeof showToast === 'function') showToast('📋 데이터 진단 리포트를 복사했습니다.');
        } catch (e) {
            if (typeof showToast === 'function') showToast('⚠️ 복사에 실패했습니다. 화면 텍스트를 직접 선택해 복사해주세요.');
        }
    }

    global.downloadTrafficReportJson = function () {
        TrafficLogger.downloadJson();
        if (typeof showToast === 'function') showToast('💾 데이터 진단 로그 JSON 파일을 저장했습니다.');
    };

    global.resetTrafficReportLog = function () {
        TrafficLogger.reset();
        if (typeof showToast === 'function') showToast('🧹 데이터 진단 로그를 초기화했습니다.');
    };
})(typeof window !== 'undefined' ? window : globalThis);
