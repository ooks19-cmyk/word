"""tests/test_offline_mode.py - 안드로이드용 옵션 B 오프라인-퍼스트 PWA 아키텍처 검증 테스트"""

import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


class TestOfflineFirstHybridMode(unittest.TestCase):
    def test_01_version_manifest_and_sw_sync(self) -> None:
        version_data = json.loads((ROOT / "version.json").read_text(encoding="utf-8"))
        diff_data = json.loads((ROOT / "difficulty_config.json").read_text(encoding="utf-8"))
        sw_js = (ROOT / "sw.js").read_text(encoding="utf-8")
        offline_js = (ROOT / "js" / "offline_sync.js").read_text(encoding="utf-8")

        app_ver = version_data.get("appVersion")
        self.assertEqual(app_ver, "v520")
        self.assertEqual(version_data.get("difficultyUpdatedAt"), diff_data.get("updatedAt"))
        self.assertIn(f"const CACHE_NAME = 'fc-star-{app_ver}';", sw_js)
        self.assertIn(f"const APP_VERSION = '{app_ver}';", offline_js)

    def test_02_sw_full_cache_first_policy(self) -> None:
        sw_js = (ROOT / "sw.js").read_text(encoding="utf-8")

        self.assertIn("'./js/offline_sync.js'", sw_js)
        self.assertIn("'./difficulty_config.json'", sw_js)
        self.assertIn("'./js/difficulty_config.js'", sw_js)
        self.assertIn("SKIP_WAITING", sw_js)
        self.assertIn("isNetworkOnlyRequest", sw_js)
        self.assertIn("version.json", sw_js)
        self.assertIn("force_network", sw_js)
        self.assertIn("IMAGE_CACHE_NAME", sw_js)
        self.assertIn("EXTERNAL_CACHE_NAME", sw_js)

        # 일반 요청이 더 이상 networkFirst로 가지 않고 cacheFirst를 사용하는지 검증
        self.assertNotIn("async function networkFirst", sw_js)
        self.assertIn("e.respondWith(cacheFirst(e.request, CACHE_NAME, true, 'other'));", sw_js)

    def test_03_difficulty_config_offline_cache_first(self) -> None:
        diff_js = (ROOT / "js" / "difficulty_config.js").read_text(encoding="utf-8")
        self.assertIn("fc_star_difficulty_config_cache", diff_js)
        self.assertIn("hydrateDifficultyConfigFromLocalCache", diff_js)
        self.assertIn("force_network=1", diff_js)
        # 부팅 시 네트워크 fetch 대신 로컬 캐시 복원만 호출하는지 확인
        tail = diff_js[diff_js.index("if (typeof window !== 'undefined')") :]
        self.assertIn("hydrateDifficultyConfigFromLocalCache()", tail)

    def test_04_db_and_realtime_ondemand_network(self) -> None:
        db_js = (ROOT / "db.js").read_text(encoding="utf-8")
        realtime_js = (ROOT / "js" / "realtime.js").read_text(encoding="utf-8")

        self.assertIn("disableNetwork()", db_js)
        self.assertIn("setNetworkEnabled", db_js)
        self.assertIn("withOnlineNetwork", db_js)
        self.assertIn("window.__fcPvpActive = true;", realtime_js)
        self.assertIn("window.__fcPvpActive = false;", realtime_js)
        self.assertIn("window.dbService.setNetworkEnabled(true)", realtime_js)
        self.assertIn("window.dbService.setNetworkEnabled(false)", realtime_js)

    def test_05_boot_offline_restore_and_always_offline_first(self) -> None:
        app_js = (ROOT / "app.js").read_text(encoding="utf-8")
        state_js = (ROOT / "js" / "state.js").read_text(encoding="utf-8")
        auth_js = (ROOT / "js" / "auth.js").read_text(encoding="utf-8")
        global_css = (ROOT / "css" / "global.css").read_text(encoding="utf-8")

        self.assertIn("updateViaCache: 'all'", app_js)
        self.assertIn("attachServiceWorker", app_js)
        self.assertIn("restoreOfflineSessionOnBoot()", app_js)
        self.assertIn("function restoreOfflineSessionOnBoot()", auth_js)
        self.assertIn("fc_star_explicit_logout", auth_js)
        self.assertIn("if (!isLoginBackup)", auth_js)

        # 구 데이터 절약 모드 상태·함수·스타일 완전 제거 확인
        self.assertNotIn("isDataSaverMode", state_js)
        self.assertNotIn("isDataSaverMode", auth_js)
        self.assertNotIn("toggleDataSaverMode", auth_js)
        self.assertNotIn("header-data-saver-badge", global_css)
        self.assertNotIn("data-saver-card", global_css)

    def test_06_offline_sync_wifi_failsafe_and_security(self) -> None:
        offline_js = (ROOT / "js" / "offline_sync.js").read_text(encoding="utf-8")

        # Wi-Fi / 셀룰러 / saveData 판별 필수 요소
        self.assertIn("navigator.connection", offline_js)
        self.assertIn("conn.type === 'wifi'", offline_js)
        self.assertIn("conn.type === 'cellular'", offline_js)
        self.assertIn("conn.saveData === true", offline_js)
        self.assertIn("navigator.storage.persist", offline_js)
        self.assertIn("precacheAllImagesOnWifi", offline_js)

        # 보안 규칙: unsafe DOM sink 및 native dialog 전면 차단
        self.assertIsNone(re.search(r"innerHTML|outerHTML|insertAdjacentHTML|document\.write", offline_js))
        self.assertIsNone(re.search(r"\b(alert|confirm|prompt)\s*\(", offline_js))

    def test_07_existing_cloud_throttle_regex_preserved(self) -> None:
        auth_js = (ROOT / "js" / "auth.js").read_text(encoding="utf-8")
        sig_pattern = re.compile(
            r"function getCardOwnershipSignature\(deck = playerDeck\) \{[\s\S]*?\}\r?\n\r?\n// 캐시"
        )
        baseline_pattern = re.compile(
            r"lastUploadedPoints = progressData\.userPoints;\s*lastUploadedDeckJson = getCardOwnershipSignature\(progressData\.playerDeck\);"
        )
        self.assertIsNotNone(sig_pattern.search(auth_js))
        self.assertIsNotNone(baseline_pattern.search(auth_js))

    def test_08_index_html_ui_and_script_order(self) -> None:
        index_html = (ROOT / "index.html").read_text(encoding="utf-8")
        required_ids = [
            "headerUnsyncedDot",
            "offlineNetStatusBadge",
            "offlineBackupStatusText",
            "btnPrecacheImages",
            "offlinePrecacheStatus",
            "btnApplyAppUpdate",
            "btnCheckAppUpdate",
            "offlineUpdateStatusText",
            "offlineAutoDeviceCheckbox",
            "offlineSavedAccountList",
            "offlineLoggedOutAccountsBox",
            "offlineLoggedOutSavedAccountList",
            "btnCancelSwitchLogin",
            "switchAccountUnsyncedNotice",
            "btnOpenActivityReport",
            "activityReportModal",
            "activityStatPlayTime",
            "activityStatQuizCount",
            "activityStatMatchCount",
            "activityReportContent",
        ]
        for dom_id in required_ids:
            self.assertIn(f'id="{dom_id}"', index_html)

        # 구 데이터 절약 모드 UI 요소 완전 제거 확인
        for legacy_id in ["headerDataSaverBadge", "dataSaverCheckbox", "dataSaverStatusDesc", "data-saver-card", "trafficReportModal"]:
            self.assertNotIn(legacy_id, index_html)

        self.assertIn('src="js/activity_logger.js?v=1.1"', index_html)
        self.assertIn('src="js/offline_sync.js?v=2.7"', index_html)
        self.assertLess(
            index_html.index('src="js/auth.js'),
            index_html.index('src="js/offline_sync.js'),
        )
        self.assertLess(
            index_html.index('src="js/offline_sync.js'),
            index_html.index('src="app.js'),
        )

    def test_09_sw_assets_all_exist_on_disk(self) -> None:
        sw_js = (ROOT / "sw.js").read_text(encoding="utf-8")
        m = re.search(r"const ASSETS = \[(.*?)\];", sw_js, re.DOTALL)
        self.assertIsNotNone(m)
        assets = re.findall(r"'([^']+)'", m.group(1))
        self.assertGreater(len(assets), 40)
        for rel in assets:
            clean_rel = rel[2:] if rel.startswith("./") else rel
            self.assertTrue((ROOT / clean_rel).exists(), f"Missing SW asset: {clean_rel}")

    def test_10_scoped_backup_keys_and_fast_account_switch(self) -> None:
        offline_js = (ROOT / "js" / "offline_sync.js").read_text(encoding="utf-8")
        auth_js = (ROOT / "js" / "auth.js").read_text(encoding="utf-8")
        db_js = (ROOT / "db.js").read_text(encoding="utf-8")

        self.assertIn("getUserScopedKey", offline_js)
        self.assertIn("readUserScopedValue", offline_js)
        self.assertIn("writeUserScopedValue", offline_js)
        self.assertIn("listSavedLocalAccounts", offline_js)
        self.assertIn("renderSavedAccountsUI", offline_js)
        self.assertIn("protocol === 'file:'", offline_js)
        self.assertIn("versionFetchOk", offline_js)
        self.assertIn("updateViaCache: 'none'", offline_js)
        self.assertIn("setUpdateCheckStatus", offline_js)
        self.assertIn("offlineUpdateStatusText", offline_js)

        self.assertIn("fc_star_last_synced_updated_at_${normalizedId}", db_js)
        self.assertIn("fc_star_last_synced_updated_at_${uid}", auth_js)
        self.assertIn("function switchToSavedLocalAccount(targetUserId)", auth_js)
        self.assertIn("function openOtherAccountLogin()", auth_js)
        self.assertIn("function cancelOtherAccountLogin()", auth_js)

    def test_11_auth_modal_vertical_scroll_css(self) -> None:
        global_css = (ROOT / "css" / "global.css").read_text(encoding="utf-8")
        self.assertIn("max-height: 88dvh !important;", global_css)
        self.assertIn("overflow-y: auto !important;", global_css)
        self.assertIn("min-height: 0;", global_css)
        self.assertIn("overscroll-behavior: contain;", global_css)

    def test_12_deck_upgrade_scroll_preservation(self) -> None:
        deck_js = (ROOT / "js" / "deck.js").read_text(encoding="utf-8")
        index_html = (ROOT / "index.html").read_text(encoding="utf-8")
        app_js = (ROOT / "app.js").read_text(encoding="utf-8")

        for sym in [
            "renderGridWithScrollLock",
            "createDocumentFragment",
            "grid.style.minHeight",
            "window.scrollTo(0, savedScrollY)",
            "openDeckUpgradeModal",
            "confirmDeckCardUpgrade",
            "closeDeckUpgradeModal",
            "upgradeCardStep",
            "btn-quick-upgrade-step",
        ]:
            self.assertIn(sym, deck_js)

        # 강화 흐름에서 네이티브 dialog(alert/confirm) 미사용 확인
        upgrade_block = deck_js[deck_js.index("let pendingDeckUpgradeState = null;") :]
        self.assertIsNone(re.search(r"\b(alert|confirm|prompt)\s*\(", upgrade_block))
        self.assertIsNone(re.search(r"innerHTML|outerHTML|insertAdjacentHTML|document\.write", upgrade_block))

        self.assertIn('id="deckUpgradeModal"', index_html)
        self.assertIn('src="js/deck.js?v=3.3"', index_html)
        self.assertIn("deckUpgradeModal", app_js)

    def test_13_card_portrait_glow_fallback(self) -> None:
        card_js = (ROOT / "js" / "card.js").read_text(encoding="utf-8")
        index_html = (ROOT / "index.html").read_text(encoding="utf-8")

        self.assertIn("getHexColorLuminance", card_js)
        self.assertIn("resolvePortraitGlowColor", card_js)
        self.assertIn("transparent 82%", card_js)
        self.assertIn('src="js/card.js?v=2.7"', index_html)


if __name__ == "__main__":
    unittest.main()
