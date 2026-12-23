/* js/offline_sync.js - Android Wi-Fi 감지 및 반자동 오프라인-퍼스트 동기화 매니저 */
(function (global) {
    'use strict';

    const APP_VERSION = 'v510';
    const KEY_UNSYNCED = 'fc_star_unsynced_changes';
    const KEY_LAST_BACKUP_AT = 'fc_star_last_cloud_backup_at';
    const KEY_LAST_WIFI_SYNC_DATE = 'fc_star_last_wifi_auto_sync_date';
    const KEY_ALLOW_AUTO_DEVICE = 'fc_star_allow_auto_sync_device';
    const KEY_EXPLICIT_LOGOUT = 'fc_star_explicit_logout';
    const KEY_IMAGE_PRECACHE_DONE = 'fc_star_image_precache_done';

    let isManualSyncRunning = false;
    let isUpdateCheckRunning = false;
    let isPrecacheRunning = false;
    let precacheCellularArmed = false;
    let precacheCellularResetTimer = null;
    let pendingAppUpdate = false;
    let remoteAvailableVersion = '';
    let lastUpdateCheckStatus = null; // { tone: 'info' | 'ok' | 'warn' | 'error', message: string }
    let networkListenersBound = false;

    function setUpdateCheckStatus(tone, message) {
        if (!message) {
            lastUpdateCheckStatus = null;
        } else {
            lastUpdateCheckStatus = { tone: tone || 'info', message };
        }
        renderUpdateCheckStatus();
    }

    function renderUpdateCheckStatus() {
        const statusEl = document.getElementById('offlineUpdateStatusText');
        const checkBtn = document.getElementById('btnCheckAppUpdate');
        if (checkBtn) {
            checkBtn.disabled = isUpdateCheckRunning;
        }
        if (!statusEl) return;
        if (!lastUpdateCheckStatus || !lastUpdateCheckStatus.message) {
            statusEl.style.display = 'none';
            statusEl.textContent = '';
            return;
        }
        statusEl.style.display = 'block';
        statusEl.textContent = lastUpdateCheckStatus.message;
        const toneColorMap = {
            ok: '#4ade80',
            update: '#fde047',
            warn: '#fbbf24',
            error: '#fca5a5',
            info: '#7dd3fc'
        };
        statusEl.style.color = toneColorMap[lastUpdateCheckStatus.tone] || '#94a3b8';
    }

    function safeToast(msg) {
        if (typeof showToast === 'function') {
            showToast(msg);
        }
    }

    function getTodayDateString() {
        if (typeof getTodayDateNormalized === 'function') {
            return getTodayDateNormalized();
        }
        const d = new Date();
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    function formatBackupTime(isoStr) {
        if (!isoStr) return '기록 없음';
        try {
            const d = new Date(isoStr);
            if (isNaN(d.getTime())) return '기록 없음';
            const mm = String(d.getMonth() + 1).padStart(2, '0');
            const dd = String(d.getDate()).padStart(2, '0');
            const hh = String(d.getHours()).padStart(2, '0');
            const mi = String(d.getMinutes()).padStart(2, '0');
            return `${mm}/${dd} ${hh}:${mi}`;
        } catch (e) {
            return '기록 없음';
        }
    }

    function getNetworkInfo() {
        if (typeof navigator !== 'undefined' && navigator.onLine === false) {
            return {
                state: 'offline',
                label: '오프라인 (로컬 플레이 중)',
                isConfirmedWifi: false,
                isCellular: false,
                saveData: false
            };
        }

        const conn = (typeof navigator !== 'undefined')
            ? (navigator.connection || navigator.mozConnection || navigator.webkitConnection || null)
            : null;

        if (conn && conn.saveData === true) {
            return {
                state: 'save-data',
                label: '데이터 절약 켜짐 (자동 통신 차단)',
                isConfirmedWifi: false,
                isCellular: conn.type === 'cellular',
                saveData: true
            };
        }

        if (conn && (conn.type === 'wifi' || conn.type === 'ethernet')) {
            return {
                state: 'wifi',
                label: conn.type === 'wifi' ? 'Wi-Fi 연결됨 (자동 동기화 가능)' : '유선 네트워크 연결됨',
                isConfirmedWifi: true,
                isCellular: false,
                saveData: false
            };
        }

        if (conn && conn.type === 'cellular') {
            return {
                state: 'cellular',
                label: '모바일 데이터 (자동 통신 차단)',
                isConfirmedWifi: false,
                isCellular: true,
                saveData: false
            };
        }

        return {
            state: 'unknown',
            label: '연결 종류 미확인 (수동 모드)',
            isConfirmedWifi: false,
            isCellular: false,
            saveData: false
        };
    }

    function isAllowAutoSyncOnDevice() {
        try {
            return localStorage.getItem(KEY_ALLOW_AUTO_DEVICE) === 'true';
        } catch (e) {
            return false;
        }
    }

    function setAllowAutoSyncOnDevice(enabled) {
        const flag = !!enabled;
        try {
            localStorage.setItem(KEY_ALLOW_AUTO_DEVICE, flag ? 'true' : 'false');
        } catch (e) {}
        updateOfflineSyncUI();
        safeToast(flag
            ? '이 기기(연결 미확인 환경)에서도 하루 1회 자동 동기화를 허용합니다. (모바일 데이터에서는 항상 차단)'
            : '이 기기 자동 동기화 예외 허용을 해제했습니다.');
        if (flag) {
            runWifiDailyAutoSyncIfEligible('device_toggle');
        }
    }

    function canAutoSyncNow() {
        const info = getNetworkInfo();
        if (info.state === 'offline' || info.saveData || info.isCellular) {
            return false;
        }
        if (info.isConfirmedWifi) {
            return true;
        }
        if (info.state === 'unknown') {
            return isAllowAutoSyncOnDevice();
        }
        return false;
    }

    function getActiveUserId(explicitUserId) {
        if (explicitUserId && typeof explicitUserId === 'string') {
            return explicitUserId.trim().toLowerCase();
        }
        if (typeof currentUser === 'string' && currentUser.trim()) {
            return currentUser.trim().toLowerCase();
        }
        try {
            const saved = localStorage.getItem('fc_star_current_user') || localStorage.getItem('fc_star_local_data_owner') || '';
            return saved.trim().toLowerCase();
        } catch (e) {
            return '';
        }
    }

    function getUserScopedKey(baseKey, explicitUserId) {
        const uid = getActiveUserId(explicitUserId);
        return uid ? `${baseKey}_${uid}` : baseKey;
    }

    function readUserScopedValue(baseKey, explicitUserId) {
        const uid = getActiveUserId(explicitUserId);
        try {
            if (uid) {
                const scopedVal = localStorage.getItem(`${baseKey}_${uid}`);
                if (scopedVal !== null) {
                    return scopedVal;
                }
                const legacyOwner = (localStorage.getItem('fc_star_local_data_owner') || '').trim().toLowerCase();
                if (legacyOwner === uid) {
                    return localStorage.getItem(baseKey);
                }
                return null;
            }
            return localStorage.getItem(baseKey);
        } catch (e) {
            return null;
        }
    }

    function writeUserScopedValue(baseKey, value, explicitUserId) {
        const uid = getActiveUserId(explicitUserId);
        try {
            if (uid) {
                localStorage.setItem(`${baseKey}_${uid}`, value);
            }
            if (!uid || (localStorage.getItem('fc_star_local_data_owner') || '').trim().toLowerCase() === uid) {
                localStorage.setItem(baseKey, value);
            }
        } catch (e) {}
    }

    function getLastBackupAt(explicitUserId) {
        return readUserScopedValue(KEY_LAST_BACKUP_AT, explicitUserId) || '';
    }

    function hasUnsyncedChanges(explicitUserId) {
        return readUserScopedValue(KEY_UNSYNCED, explicitUserId) === 'true';
    }

    function markUnsynced(explicitUserId) {
        writeUserScopedValue(KEY_UNSYNCED, 'true', explicitUserId);
        updateOfflineSyncUI();
    }

    function markSynced(timestampIso, explicitUserId) {
        const stamp = timestampIso || new Date().toISOString();
        writeUserScopedValue(KEY_UNSYNCED, 'false', explicitUserId);
        writeUserScopedValue(KEY_LAST_BACKUP_AT, stamp, explicitUserId);
        updateOfflineSyncUI();
    }

    function listSavedLocalAccounts() {
        const activeId = getActiveUserId();
        const accounts = [];
        try {
            if (typeof localStorage === 'undefined') return accounts;
            const prefix = 'fc_star_user_';
            for (let i = 0; i < localStorage.length; i += 1) {
                const key = localStorage.key(i);
                if (!key || !key.startsWith(prefix)) continue;
                const uid = key.slice(prefix.length).trim().toLowerCase();
                if (!/^[a-z0-9_.-]{1,40}$/i.test(uid)) continue;
                try {
                    const raw = localStorage.getItem(key);
                    if (!raw) continue;
                    const doc = JSON.parse(raw);
                    if (!doc || typeof doc !== 'object') continue;
                    const deck = doc.playerDeck && typeof doc.playerDeck === 'object' ? doc.playerDeck : {};
                    accounts.push({
                        id: uid,
                        userPoints: Number(doc.userPoints) || 0,
                        userLevel: Number(doc.userLevel) || 1,
                        cardCount: Object.keys(deck).length,
                        localLastUpdated: Number(doc.localLastUpdated) || 0,
                        hasUnsynced: hasUnsyncedChanges(uid),
                        lastBackupAt: getLastBackupAt(uid),
                        isCurrent: Boolean(activeId && uid === activeId)
                    });
                } catch (e) {}
            }
        } catch (e) {}

        accounts.sort((a, b) => {
            if (a.isCurrent !== b.isCurrent) return a.isCurrent ? -1 : 1;
            return b.localLastUpdated - a.localLastUpdated;
        });
        return accounts;
    }

    function buildSavedAccountItemNode(acc) {
        const row = document.createElement('div');
        row.className = 'offline-account-item';
        if (acc.isCurrent) {
            row.classList.add('is-current');
        }

        const infoCol = document.createElement('div');
        infoCol.className = 'offline-account-info';

        const titleRow = document.createElement('div');
        titleRow.className = 'offline-account-name-row';

        const nameSpan = document.createElement('span');
        nameSpan.className = 'offline-account-name';
        nameSpan.textContent = acc.id.startsWith('guest_')
            ? `게스트 (${acc.id.slice(6).toUpperCase()})`
            : acc.id.toUpperCase();
        titleRow.appendChild(nameSpan);

        if (acc.hasUnsynced) {
            const unsyncedBadge = document.createElement('span');
            unsyncedBadge.className = 'offline-account-badge is-unsynced';
            unsyncedBadge.textContent = '미백업';
            titleRow.appendChild(unsyncedBadge);
        }

        const metaDiv = document.createElement('div');
        metaDiv.className = 'offline-account-meta';
        metaDiv.textContent = `Lv.${acc.userLevel} · ${acc.userPoints} FP · ${acc.cardCount}장`;

        infoCol.appendChild(titleRow);
        infoCol.appendChild(metaDiv);
        row.appendChild(infoCol);

        if (acc.isCurrent) {
            const curTag = document.createElement('span');
            curTag.className = 'offline-account-badge is-active';
            curTag.textContent = '사용 중';
            row.appendChild(curTag);
        } else {
            const switchBtn = document.createElement('button');
            switchBtn.type = 'button';
            switchBtn.className = 'offline-switch-btn';
            switchBtn.textContent = '전환';
            switchBtn.addEventListener('click', () => {
                if (typeof switchToSavedLocalAccount === 'function') {
                    switchToSavedLocalAccount(acc.id);
                }
            });
            row.appendChild(switchBtn);
        }

        return row;
    }

    function renderSavedAccountsUI() {
        const accounts = listSavedLocalAccounts();

        const loggedInList = document.getElementById('offlineSavedAccountList');
        if (loggedInList) {
            if (accounts.length === 0) {
                const emptyDiv = document.createElement('div');
                emptyDiv.className = 'offline-account-meta';
                emptyDiv.textContent = '이 기기에 저장된 계정이 아직 없습니다.';
                loggedInList.replaceChildren(emptyDiv);
            } else {
                const nodes = accounts.map((acc) => buildSavedAccountItemNode(acc));
                loggedInList.replaceChildren(...nodes);
            }
        }

        const loggedOutBox = document.getElementById('offlineLoggedOutAccountsBox');
        const loggedOutList = document.getElementById('offlineLoggedOutSavedAccountList');
        if (loggedOutBox && loggedOutList) {
            if (accounts.length === 0) {
                loggedOutBox.style.display = 'none';
                loggedOutList.replaceChildren();
            } else {
                loggedOutBox.style.display = 'flex';
                const nodes = accounts.map((acc) => buildSavedAccountItemNode(acc));
                loggedOutList.replaceChildren(...nodes);
            }
        }
    }

    function requestPersistentStorage() {
        try {
            if (typeof navigator !== 'undefined' && navigator.storage && typeof navigator.storage.persist === 'function') {
                navigator.storage.persist().catch(() => {});
            }
        } catch (e) {}
    }

    function attachServiceWorker(reg) {
        if (!reg) return;
        global.__fcSwReg = reg;
        try {
            if (reg.waiting) {
                pendingAppUpdate = true;
                updateOfflineSyncUI();
            }
            reg.addEventListener('updatefound', () => {
                const installing = reg.installing;
                if (!installing) return;
                installing.addEventListener('statechange', () => {
                    if (installing.state === 'installed' && navigator.serviceWorker && navigator.serviceWorker.controller) {
                        pendingAppUpdate = true;
                        updateOfflineSyncUI();
                    }
                });
            });
        } catch (e) {}
    }

    function applyPendingAppUpdate() {
        try {
            const reg = global.__fcSwReg;
            if (reg && reg.waiting) {
                reg.waiting.postMessage({ type: 'SKIP_WAITING' });
            }
        } catch (e) {}
        pendingAppUpdate = false;
        safeToast('✨ 새 버전을 적용하기 위해 앱을 다시 불러옵니다...');
        setTimeout(() => {
            try {
                global.location.reload();
            } catch (e) {}
        }, 400);
    }

    async function checkAppUpdate(manual = true) {
        if (isUpdateCheckRunning) return false;
        if (global.location && global.location.protocol === 'file:') {
            const msg = '로컬 파일(file://) 환경에서는 업데이트 확인이 지원되지 않습니다. 웹 주소(HTTPS/localhost)에서 이용해 주세요.';
            setUpdateCheckStatus('warn', `⚠️ ${msg}`);
            if (manual) {
                safeToast(msg);
            }
            return false;
        }
        if (typeof navigator !== 'undefined' && navigator.onLine === false) {
            const msg = '오프라인 상태입니다. Wi-Fi 연결 후 다시 시도해 주세요.';
            setUpdateCheckStatus('warn', `📴 ${msg}`);
            if (manual) {
                safeToast(msg);
            }
            return false;
        }

        isUpdateCheckRunning = true;
        setUpdateCheckStatus('info', '🔄 업데이트 확인 중...');
        updateOfflineSyncUI();

        try {
            let remoteData = null;
            let versionFetchOk = false;
            let diffUpdated = false;
            let appUpdated = false;

            const prevDiffUpdatedAt = (typeof getDifficultyConfig === 'function' && getDifficultyConfig())
                ? (getDifficultyConfig().updatedAt || '')
                : '';

            try {
                const res = await fetch(`version.json?t=${Date.now()}`, { cache: 'no-store' });
                if (res && res.ok) {
                    remoteData = await res.json();
                    versionFetchOk = !!(remoteData && typeof remoteData === 'object');
                }
            } catch (e) {}

            if (typeof loadDifficultyConfig === 'function') {
                const cfg = await loadDifficultyConfig('difficulty_config.json', { forceNetwork: true });
                const newDiffUpdatedAt = (cfg && cfg.updatedAt) ? cfg.updatedAt : '';
                if (newDiffUpdatedAt && prevDiffUpdatedAt && newDiffUpdatedAt !== prevDiffUpdatedAt) {
                    diffUpdated = true;
                } else if (remoteData && remoteData.difficultyUpdatedAt && prevDiffUpdatedAt && remoteData.difficultyUpdatedAt !== prevDiffUpdatedAt) {
                    diffUpdated = true;
                }
            }

            if (remoteData && typeof remoteData.appVersion === 'string' && remoteData.appVersion.trim() && remoteData.appVersion.trim() !== APP_VERSION) {
                appUpdated = true;
                remoteAvailableVersion = remoteData.appVersion.trim();
                pendingAppUpdate = true;
                if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator && typeof navigator.serviceWorker.register === 'function') {
                    try {
                        const freshReg = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
                        attachServiceWorker(freshReg);
                        if (freshReg && typeof freshReg.update === 'function') {
                            await freshReg.update().catch(() => {});
                        }
                    } catch (swErr) {}
                } else if (global.__fcSwReg && typeof global.__fcSwReg.update === 'function') {
                    await global.__fcSwReg.update().catch(() => {});
                }
            } else if (manual && global.__fcSwReg && typeof global.__fcSwReg.update === 'function') {
                await global.__fcSwReg.update().catch(() => {});
            }

            if (appUpdated) {
                const msg = `✨ 새 버전(${remoteAvailableVersion})이 준비되었습니다. 아래 버튼으로 적용해 주세요.`;
                setUpdateCheckStatus('update', msg);
                safeToast(msg);
            } else if (diffUpdated) {
                const msg = '⚙️ 최신 난이도 설정이 반영되었습니다.';
                setUpdateCheckStatus('ok', msg);
                safeToast(msg);
            } else if (!versionFetchOk) {
                const msg = '업데이트 서버 확인에 실패했습니다. 네트워크 연결을 확인해 주세요.';
                setUpdateCheckStatus('error', `⚠️ ${msg}`);
                if (manual) {
                    safeToast(msg);
                }
            } else {
                const msg = `✅ 현재 최신 버전(${APP_VERSION})입니다.`;
                setUpdateCheckStatus('ok', msg);
                if (manual) {
                    safeToast(msg);
                }
            }

            return appUpdated || diffUpdated;
        } catch (err) {
            const msg = '업데이트 확인에 실패했습니다. 잠시 후 다시 시도해 주세요.';
            setUpdateCheckStatus('error', `⚠️ ${msg}`);
            if (manual) {
                safeToast(msg);
            }
            return false;
        } finally {
            isUpdateCheckRunning = false;
            updateOfflineSyncUI();
        }
    }

    async function manualCloudBackup(options = {}) {
        const isSilent = !!(options && options.silent);
        if (isManualSyncRunning) return false;

        const userId = (typeof currentUser === 'string' && currentUser) ? currentUser.trim().toLowerCase() : '';
        if (!userId) {
            if (!isSilent) safeToast('로그인 후 클라우드 백업을 이용할 수 있습니다.');
            return false;
        }
        if (typeof navigator !== 'undefined' && navigator.onLine === false) {
            if (!isSilent) safeToast('오프라인 상태입니다. 네트워크 연결 후 백업해 주세요.');
            return false;
        }
        if (typeof dbService === 'undefined' || !dbService) {
            return false;
        }

        isManualSyncRunning = true;
        updateOfflineSyncUI();

        try {
            return await dbService.withOnlineNetwork(async () => {
                let serverData = null;
                try {
                    serverData = await dbService.getUserData(userId);
                } catch (e) {
                    if (!isSilent) safeToast('서버 연결에 실패했습니다. 잠시 후 다시 시도해 주세요.');
                    return false;
                }

                // 서버에 문서가 없는 신규 게스트인 경우 문서 자동 생성 시도
                if (!serverData && userId.startsWith('guest_')) {
                    try {
                        serverData = await dbService.register(userId, 'fc_star_guest_pwd');
                    } catch (regErr) {
                        serverData = null;
                    }
                }

                if (!serverData) {
                    if (!isSilent) safeToast('서버에서 계정 정보를 찾을 수 없습니다. 다시 로그인해 주세요.');
                    return false;
                }

                const clientSyncedAt = (typeof global.lastSyncedUpdatedAt === 'string') ? global.lastSyncedUpdatedAt : '';
                const serverUpdatedAt = serverData.updatedAt || '';

                if (serverUpdatedAt && (!clientSyncedAt || clientSyncedAt !== serverUpdatedAt)) {
                    if (isSilent) {
                        // Wi-Fi 자동 동기화 중 다른 기기 변경이 감지되면 덮어쓰지 않고 보류
                        return false;
                    }
                    try {
                        Object.defineProperty(serverData, '_serverVerified', { value: true });
                    } catch (e) {
                        serverData._serverVerified = true;
                    }
                    const localProgress = (typeof collectCurrentUserProgressData === 'function')
                        ? collectCurrentUserProgressData(userId)
                        : { userPoints: typeof userPoints !== 'undefined' ? userPoints : 0, playerDeck: typeof playerDeck !== 'undefined' ? playerDeck : {} };
                    if (typeof showSyncConflictModal === 'function') {
                        showSyncConflictModal(localProgress, serverData);
                    }
                    return false;
                }

                dbService.cloudSaveUserId = userId;
                if (typeof isCloudDataSynced !== 'undefined') {
                    isCloudDataSynced = true;
                }
                if (typeof setCloudBaselineSnapshot === 'function') {
                    setCloudBaselineSnapshot(serverData, userId);
                }

                const progressData = (typeof collectCurrentUserProgressData === 'function')
                    ? collectCurrentUserProgressData(userId)
                    : null;
                if (!progressData) return false;

                const diffPayload = (typeof buildProgressDiffPayload === 'function')
                    ? buildProgressDiffPayload(progressData, userId)
                    : progressData;

                if (!diffPayload || Object.keys(diffPayload).length === 0) {
                    markSynced(serverUpdatedAt || new Date().toISOString(), userId);
                    if (!isSilent) safeToast('☁️ 이미 클라우드와 최신 상태입니다. (전송 0 B)');
                    return true;
                }

                await dbService.saveProgress(userId, diffPayload, false);

                if (typeof setCloudBaselineSnapshot === 'function') {
                    setCloudBaselineSnapshot(progressData, userId);
                }
                if (typeof lastUploadedPoints !== 'undefined') {
                    lastUploadedPoints = progressData.userPoints;
                }
                if (typeof lastUploadedDeckJson !== 'undefined' && typeof getCardOwnershipSignature === 'function') {
                    lastUploadedDeckJson = getCardOwnershipSignature(progressData.playerDeck);
                }

                markSynced(global.lastSyncedUpdatedAt || new Date().toISOString(), userId);
                if (!isSilent) {
                    safeToast(`☁️ 클라우드 백업 완료! (${Object.keys(diffPayload).length}개 변경 항목 전송)`);
                }
                return true;
            });
        } catch (err) {
            if (!isSilent) {
                safeToast('클라우드 백업 중 오류가 발생했습니다: ' + (err && err.message ? err.message : '알 수 없는 오류'));
            }
            return false;
        } finally {
            isManualSyncRunning = false;
            updateOfflineSyncUI();
        }
    }

    async function manualCloudRestore() {
        if (isManualSyncRunning) return false;
        const userId = (typeof currentUser === 'string' && currentUser) ? currentUser.trim().toLowerCase() : '';
        if (!userId) {
            safeToast('로그인 후 클라우드 불러오기를 이용할 수 있습니다.');
            return false;
        }
        if (typeof navigator !== 'undefined' && navigator.onLine === false) {
            safeToast('오프라인 상태입니다. 네트워크 연결 후 다시 시도해 주세요.');
            return false;
        }
        if (typeof dbService === 'undefined' || !dbService) return false;

        isManualSyncRunning = true;
        updateOfflineSyncUI();

        try {
            const serverData = await dbService.withOnlineNetwork(async () => {
                return await dbService.getUserData(userId);
            });

            if (!serverData) {
                safeToast('클라우드에 저장된 계정 데이터가 없습니다.');
                return false;
            }

            try {
                Object.defineProperty(serverData, '_serverVerified', { value: true });
            } catch (e) {
                serverData._serverVerified = true;
            }

            const localProgress = (typeof collectCurrentUserProgressData === 'function')
                ? collectCurrentUserProgressData(userId)
                : { userPoints: typeof userPoints !== 'undefined' ? userPoints : 0, playerDeck: typeof playerDeck !== 'undefined' ? playerDeck : {} };

            if (typeof showSyncConflictModal === 'function') {
                showSyncConflictModal(localProgress, serverData);
            }
            return true;
        } catch (err) {
            safeToast('클라우드 데이터 조회에 실패했습니다.');
            return false;
        } finally {
            isManualSyncRunning = false;
            updateOfflineSyncUI();
        }
    }

    async function precacheAllImagesOnWifi() {
        if (isPrecacheRunning) return false;
        const info = getNetworkInfo();
        if (info.state === 'offline') {
            safeToast('오프라인 상태입니다. Wi-Fi 연결 후 이용해 주세요.');
            return false;
        }

        if (!info.isConfirmedWifi && !precacheCellularArmed) {
            precacheCellularArmed = true;
            safeToast('⚠️ Wi-Fi 연결이 아닙니다. 모바일 데이터 소모에 주의하며, 한 번 더 누르면 전체 이미지를 저장합니다.');
            updateOfflineSyncUI();
            if (precacheCellularResetTimer) clearTimeout(precacheCellularResetTimer);
            precacheCellularResetTimer = setTimeout(() => {
                precacheCellularArmed = false;
                updateOfflineSyncUI();
            }, 8000);
            return false;
        }

        precacheCellularArmed = false;
        if (precacheCellularResetTimer) {
            clearTimeout(precacheCellularResetTimer);
            precacheCellularResetTimer = null;
        }

        if (typeof caches === 'undefined') {
            safeToast('이 브라우저는 오프라인 캐시 저장을 지원하지 않습니다.');
            return false;
        }

        isPrecacheRunning = true;
        const statusEl = document.getElementById('offlinePrecacheStatus');
        if (statusEl) statusEl.textContent = '이미지 목록 확인 중...';
        updateOfflineSyncUI();

        try {
            const urlMap = new Map();
            urlMap.set('./img/mark_jb.svg', 'fc-star-images-v1');
            urlMap.set('./img/mark_psg.png', 'fc-star-images-v1');

            if (typeof CARDS_DATABASE !== 'undefined' && CARDS_DATABASE) {
                Object.keys(CARDS_DATABASE).forEach((cardId) => {
                    const card = CARDS_DATABASE[cardId];
                    if (!card) return;
                    if (card.image && typeof card.image === 'string') {
                        const isExternal = card.image.startsWith('http://') || card.image.startsWith('https://');
                        const targetUrl = isExternal ? card.image : `./${card.image.replace(/^\.\//, '')}`;
                        urlMap.set(targetUrl, isExternal ? 'fc-star-ext-v1' : 'fc-star-images-v1');
                    }
                    if (card.nationFlag && typeof card.nationFlag === 'string') {
                        const isExternalFlag = card.nationFlag.startsWith('http://') || card.nationFlag.startsWith('https://');
                        const targetFlag = isExternalFlag ? card.nationFlag : `./${card.nationFlag.replace(/^\.\//, '')}`;
                        urlMap.set(targetFlag, isExternalFlag ? 'fc-star-ext-v1' : 'fc-star-images-v1');
                    }
                });
            }

            const imgCache = await caches.open('fc-star-images-v1');
            const extCache = await caches.open('fc-star-ext-v1');
            const entries = Array.from(urlMap.entries());
            let completed = 0;
            let fetchedCount = 0;
            const total = entries.length;
            const BATCH_SIZE = 4;

            for (let i = 0; i < entries.length; i += BATCH_SIZE) {
                const batch = entries.slice(i, i + BATCH_SIZE);
                await Promise.all(batch.map(async ([urlStr, cacheName]) => {
                    const targetCache = cacheName === 'fc-star-ext-v1' ? extCache : imgCache;
                    try {
                        const existing = await targetCache.match(urlStr);
                        if (!existing) {
                            const req = cacheName === 'fc-star-ext-v1'
                                ? new Request(urlStr, { mode: 'no-cors' })
                                : new Request(urlStr);
                            const resp = await fetch(req);
                            if (resp && (resp.status === 200 || resp.type === 'opaque')) {
                                await targetCache.put(req, resp.clone());
                                fetchedCount += 1;
                            }
                        }
                    } catch (e) {}
                    completed += 1;
                    if (statusEl) {
                        statusEl.textContent = `저장 진행: ${completed} / ${total} (신규 ${fetchedCount}장)`;
                    }
                }));
            }

            try {
                localStorage.setItem(KEY_IMAGE_PRECACHE_DONE, 'true');
            } catch (e) {}
            if (statusEl) {
                statusEl.textContent = `완료: 총 ${total}장 캐시 확인 (신규 ${fetchedCount}장 저장)`;
            }
            safeToast(`📦 전체 이미지 오프라인 저장 완료! (신규 ${fetchedCount}장)`);
            return true;
        } catch (err) {
            if (statusEl) statusEl.textContent = '저장 중 일부 오류 발생';
            safeToast('이미지 미리 저장 중 오류가 발생했습니다.');
            return false;
        } finally {
            isPrecacheRunning = false;
            updateOfflineSyncUI();
        }
    }

    async function runWifiDailyAutoSyncIfEligible(trigger = 'boot') {
        if (!canAutoSyncNow()) return false;
        const activeId = getActiveUserId();
        const today = getTodayDateString();
        if (readUserScopedValue(KEY_LAST_WIFI_SYNC_DATE, activeId) === today) {
            return false;
        }
        writeUserScopedValue(KEY_LAST_WIFI_SYNC_DATE, today, activeId);

        console.log(`📶 [Wi-Fi Auto Sync] 하루 1회 자동 확인 시작 (${trigger})`);
        await checkAppUpdate(false);

        if (activeId && hasUnsyncedChanges(activeId)) {
            await manualCloudBackup({ silent: true, reason: 'wifi_daily_auto' });
        }
        return true;
    }

    function bindNetworkListenersOnce() {
        if (networkListenersBound) return;
        networkListenersBound = true;

        try {
            global.addEventListener('online', () => {
                updateOfflineSyncUI();
                runWifiDailyAutoSyncIfEligible('online');
            });
            global.addEventListener('offline', () => {
                updateOfflineSyncUI();
            });
            const conn = (typeof navigator !== 'undefined')
                ? (navigator.connection || navigator.mozConnection || navigator.webkitConnection || null)
                : null;
            if (conn && typeof conn.addEventListener === 'function') {
                conn.addEventListener('change', () => {
                    updateOfflineSyncUI();
                    runWifiDailyAutoSyncIfEligible('connection_change');
                });
            }
        } catch (e) {}
    }

    function onBootComplete() {
        requestPersistentStorage();
        bindNetworkListenersOnce();
        updateOfflineSyncUI();
        setTimeout(() => {
            runWifiDailyAutoSyncIfEligible('boot');
        }, 1500);
    }

    function updateOfflineSyncUI() {
        const info = getNetworkInfo();
        const activeId = getActiveUserId();
        const unsynced = activeId ? hasUnsyncedChanges(activeId) : false;

        // 헤더 계정 버튼 미백업 점 및 툴팁 갱신
        const authBtn = document.getElementById('headerAuthBtn');
        const dot = document.getElementById('headerUnsyncedDot');
        if (authBtn) {
            authBtn.title = unsynced
                ? '미백업 변경사항 있음 — 눌러서 백업/동기화하기'
                : '계정 및 오프라인 동기화 설정';
        }
        if (dot) {
            dot.style.display = unsynced ? 'block' : 'none';
        }

        // 모달 내 네트워크 상태 배지
        const netBadge = document.getElementById('offlineNetStatusBadge');
        if (netBadge) {
            netBadge.textContent = info.label;
            netBadge.className = 'offline-status-pill';
            if (info.isConfirmedWifi) {
                netBadge.classList.add('is-wifi');
            } else if (info.isCellular || info.saveData) {
                netBadge.classList.add('is-cellular');
            } else if (info.state === 'offline') {
                netBadge.classList.add('is-offline');
            } else {
                netBadge.classList.add('is-unknown');
            }
        }

        // 마지막 백업 시각 및 미백업 안내
        const backupText = document.getElementById('offlineBackupStatusText');
        if (backupText) {
            const lastBackupAt = activeId ? getLastBackupAt(activeId) : '';
            const formattedTime = formatBackupTime(lastBackupAt);
            backupText.textContent = unsynced
                ? `미백업 변경사항 있음 · 마지막 백업: ${formattedTime}`
                : `백업 최신 · 마지막 백업: ${formattedTime} (버전 ${APP_VERSION})`;
            backupText.style.color = unsynced ? '#fbbf24' : '#94a3b8';
        }

        // 기기 자동 동기화 토글
        const autoCheck = document.getElementById('offlineAutoDeviceCheckbox');
        if (autoCheck) {
            autoCheck.checked = isAllowAutoSyncOnDevice();
        }

        // 새 버전 적용 버튼 노출
        const btnApply = document.getElementById('btnApplyAppUpdate');
        if (btnApply) {
            btnApply.style.display = pendingAppUpdate ? 'inline-flex' : 'none';
            if (pendingAppUpdate && remoteAvailableVersion) {
                btnApply.textContent = `✨ 새 버전(${remoteAvailableVersion}) 지금 적용`;
            }
        }

        // 전체 이미지 미리 저장 버튼 문구
        const btnPrecache = document.getElementById('btnPrecacheImages');
        if (btnPrecache && !isPrecacheRunning) {
            btnPrecache.textContent = precacheCellularArmed
                ? '⚠️ 모바일 데이터 주의! 한 번 더 누르면 시작'
                : '📦 전체 이미지 미리 저장 (Wi-Fi 권장)';
        }

        // 업데이트 확인 결과 문구 유지 갱신
        renderUpdateCheckStatus();

        // 저장된 계정 빠른 전환 리스트 최신화
        renderSavedAccountsUI();
    }

    global.OfflineSync = {
        APP_VERSION,
        KEY_UNSYNCED,
        KEY_LAST_BACKUP_AT,
        KEY_LAST_WIFI_SYNC_DATE,
        KEY_ALLOW_AUTO_DEVICE,
        KEY_EXPLICIT_LOGOUT,
        getActiveUserId,
        getUserScopedKey,
        getLastBackupAt,
        getNetworkInfo,
        isAllowAutoSyncOnDevice,
        setAllowAutoSyncOnDevice,
        canAutoSyncNow,
        hasUnsyncedChanges,
        markUnsynced,
        markSynced,
        listSavedLocalAccounts,
        renderSavedAccountsUI,
        requestPersistentStorage,
        attachServiceWorker,
        applyPendingAppUpdate,
        checkAppUpdate,
        manualCloudBackup,
        manualCloudRestore,
        precacheAllImagesOnWifi,
        runWifiDailyAutoSyncIfEligible,
        onBootComplete,
        updateOfflineSyncUI
    };
})(window);
