# ⚽ FC STAR 축구 카드 게임 개발 기록 (log.md)

이 파일은 **FC STAR 축구 카드 게임**의 개발 및 수정 이력을 실시간으로 상세히 기록하는 로그 파일입니다. 추가적인 작업이 진행될 때마다 지속적으로 업데이트됩니다.

---

## 📌 1. 프로젝트 개요
**FC STAR 축구 카드 게임**은 영어 단어 퀴즈를 풀고 획득한 포인트(FP)로 축구 선수 카드 팩을 오픈하여 자신만의 구단을 성장시키는 웹 기반의 교육용 카드 수집 게임입니다.
- **주요 기술**: HTML5, Vanilla CSS, Vanilla JavaScript, Firebase Firestore (로컬 모의 클라우드 지원)
- **핵심 요소**: 3D 카드 효과, 영어 단어 퀴즈 채점 시스템, 카드 수집 및 각성(Awakening) 시스템

---

## 🏗️ 2. 프로그램 전체 구조
```mermaid
graph TD
    A[index.html - UI 레이어] --> B[style.css - 스타일 및 3D 이펙트]
    A --> C[app.js - 메인 게임 비즈니스 로직]
    C --> D[player/player_data.js - 선수 데이터베이스]
    C --> E[db.js - 유저 인증 및 데이터 저장 서비스]
    E --> F{Firebase/LocalStorage}
```

- **`index.html`**: 카드 팩 뽑기 모달, 구단 관리 화면, 단어 퀴즈 화면, 로그인/회원가입 인터페이스 제공.
- **`style.css`**: 현대적인 Glassmorphism 카드 디자인 및 카드 뒤집기(Flipping), 3D 기울임(Tilt) 애니메이션 이펙트 처리.
- **`app.js`**: 단어 퀴즈 출제 및 채점 로직, 카드 뽑기 확률 제어, 덱 관리, 각성 업데이트 등 핵심 로직 제어.
- **`db.js`**: Firebase Firestore 기반 원격 저장 및 미지원 시 LocalStorage 기반의 가상 로컬 클라우드 전환 처리.
- **`player/player_data.js`**: 전체 축구선수 카드 스펙(오버롤, 세부 능력치, 포지션 등)을 동적으로 로드.

### ⚡ 'S부폰' 슈퍼(super) 등급 선수 카드 등록 (기본 OVR 96 / ★6각성 실질 102, GK, ITALY) 및 CSV·PWA 동기화 (`v520`) (2027-01-02)
* **날짜·시간**: 2027-01-02 23:19 (KST)
* **요청 요약**:
  - 슈퍼 등급 부폰(`player2/부폰.png`) 추가 (사용자 확인: 도전모드 ★6각성 자동 적용 기준 **기본 OVR 96 → 실질 OVR 102**), 작업 후 `origin/main` 푸시 진행.
* **수행 내용**:
  1. **이미지 WebP 표준 최적화 및 원본 정리 (`player2/S부폰.webp`)**:
     - `부폰.png`(`800x997` RGBA, `878,307 B`) → `385x480` RGBA(`32,402 B`, **-96.3%**) WebP(`quality=82, method=6`) 저장 및 원본 PNG 삭제, 투명 배경·화질 확인 완료.
  2. **카드 등록 (`player_data.js`)**:
     - `super_buffon`: `S부폰`, `super`, 기본 OVR `96` (★6각성 실질 `102`), `GK`, `Italy`, `https://flagcdn.com/w40/it.png`, `ITALY`, `player2/S부폰.webp`, `PAC 93, SHO 89, PAS 95, DRI 94, DEF 98, PHY 94` (총 131명).
  3. **CSV 동기화 (`선수데이터.csv`)**: `convert_js_to_csv.py` 실행으로 131명(헤더 포함 132행) 동기화 완료.
  4. **PWA 캐시·버전 동기화**: `index.html`(`player_data.js?v=2.22`, `js/offline_sync.js?v=2.7`), `sw.js`(`fc-star-v520`), `version.json`(`v520`), `js/offline_sync.js`(`v520`), `tests/test_offline_mode.py`(`v520`).
* **변경 파일**: `player2/S부폰.webp`, `player_data.js`, `선수데이터.csv`, `index.html`, `sw.js`, `version.json`, `js/offline_sync.js`, `tests/test_offline_mode.py`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**: 전체 131종 WebP 실재 검사 PASS(누락 0), `node --check` 3종 PASS, Node 회귀 테스트 6종(`canonical_player_identity`, `achievements_reconciliation`, `cloud_save_throttle`, `position_match_goal_bonus`, `market_mode`, `quiz_subjective`) ALL PASS, `tests/test_offline_mode.py` 13/13 OK (`0.452s`), `git diff --check` 통과.
* **최종 상태**: 완료 (`main` 브랜치 커밋 및 `origin/main` 푸시 완료 — `v518`·`v519`·`v520` 일괄 반영)

### 📚 신규 영단어 퀴즈 6개 세트(180단어, `270108`~`270125`, Lesson 3~8) 등록 및 PWA 캐시(`v519`) 동기화 (2027-01-02)
* **날짜·시간**: 2027-01-02 13:44 (KST)
* **요청 요약**:
  - `WORD/` 폴더의 신규 교재 단어 이미지 12장(`270108`~`270125`)을 전사하여 퀴즈 데이터베이스 등록 및 버전 동기화.
* **수행 내용**:
  1. `quiz_data.js`: 6개 날짜 키(각 30단어, 총 **180단어**) 추가 및 `QUIZ_WORDS` 전역 풀 하단 동기화 (날짜 키 59개 → **65개**, 총 1,466단어 → **1,646단어**):
     - `270108` (Lesson 3, p.21–22, 30단어): 깜짝 파티와 보호색 동물 (`balloon` ~ `wallpaper`)
     - `270111` (Lesson 4, p.29–30, 30단어): 색맹과 시력 특성 (`appear` ~ `white`)
     - `270115` (Lesson 5, p.37–38, 30단어): 생일 선물과 반려동물 (`alert` ~ `wiggle`)
     - `270118` (Lesson 6, p.45–46, 30단어): 반려동물 초상화 주문 (`alive` ~ `website`)
     - `270122` (Lesson 7, p.53–54, 30단어): 반려동물 미용실과 퍼레이드 (`add` ~ `win [won]`)
     - `270125` (Lesson 8, p.61–62, 30단어): 반려동물의 몸짓과 감정 표현 (`alert` ~ `word`)
  2. `.agents/skills/add-quiz-words/quiz_vocabulary_schedule.md`: `270104` 가동 기간(`1월 4일 ~ 1월 7일`), 신규 6개 스케줄 그룹 및 총 단어 수(`1,646단어`) 최신화.
  3. PWA 캐시·버전 동기화: `index.html`(`quiz_data.js?v=2.6`, `js/offline_sync.js?v=2.6`), `sw.js`(`fc-star-v519`), `version.json`(`v519`), `js/offline_sync.js`(`v519`), `tests/test_offline_mode.py`(`v519`).
* **변경 파일**: `quiz_data.js`, `.agents/skills/add-quiz-words/quiz_vocabulary_schedule.md`, `index.html`, `sw.js`, `version.json`, `js/offline_sync.js`, `tests/test_offline_mode.py`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**: 괄호 정합성·날짜 키 65개·세트당 30단어·중복 없음·하단 180단어 동기화 일치 PASS, `node --check` 3종 PASS, `tests/quiz_subjective.test.cjs` PASS, `tests/test_offline_mode.py` 13/13 OK (`0.345s`), `git diff --check` 통과.
* **최종 상태**: 완료 (로컬 검증 완료, Git 커밋·푸시 대기)

### ⏸️ 목·금 과거 단어 복습 모드 임시 비활성화 (`v518`) (2027-01-02)
* **날짜·시간**: 2027-01-02 13:40 (KST)
* **요청 요약**:
  - 목·금요일 과거 단어 복습(객관식) 모드를 일단 비활성화.
* **수행 내용**:
  1. `quiz.js`: `const ENABLE_REVIEW_DAY = false;` 스위치 상수 추가 및 `isReviewDay()` 최상단에 `if (!ENABLE_REVIEW_DAY) return false;` 적용 (추후 `true`로 변경 시 즉시 재활성화).
  2. `.agents/skills/add-quiz-words/quiz_vocabulary_schedule.md`: 목·금 복습 데이 임시 비활성 상태 기록.
  3. PWA 캐시·버전 동기화: `index.html`(`quiz.js?v=1.15`, `js/offline_sync.js?v=2.5`), `sw.js`(`fc-star-v518`), `version.json`(`v518`, 최신 `difficultyUpdatedAt: "2026-12-31T09:08:19+09:00"`), `js/offline_sync.js`(`v518`), `tests/test_offline_mode.py`(`v518`).
* **변경 파일**: `quiz.js`, `.agents/skills/add-quiz-words/quiz_vocabulary_schedule.md`, `index.html`, `sw.js`, `version.json`, `js/offline_sync.js`, `tests/test_offline_mode.py`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**: 2027-01-02(토)·01-07(목)·01-08(금) 시뮬레이션 PASS, `node --check` 3종 PASS, `tests/quiz_subjective.test.cjs` PASS, `tests/app_entry_quiz_gate.test.cjs` PASS, `tests/test_offline_mode.py` 13/13 OK, `git diff --check` 통과.
* **최종 상태**: 완료 (로컬 검증 완료, Git 커밋·푸시 대기)

### 🗓️ 영단어 세트 날짜 키 `270101` → `270104` 변경 (`v517`) (2026-12-30)
* **날짜·시간**: 2026-12-30 20:22 (KST)
* **요청 요약**:
  - `270101` 단어 세트를 `270104`(월요일)로 수정.
* **수행 내용**:
  1. `quiz_data.js`: `QUIZ_WORDS_BY_DATE["270101"]` → `"270104"`, `QUIZ_WORDS` 주석 `[270101 추가분 (30단어)]` → `[270104 추가분 (30단어)]`.
  2. `WORD/`: `270101-1.jpg`, `270101-2.jpg`를 `270104-1.jpg`, `270104-2.jpg`로 이름 변경(`git mv`).
  3. `.agents/skills/add-quiz-words/quiz_vocabulary_schedule.md`: `261229` 가동 기간(`12월 29일 ~ 1월 3일`) 및 `270104`(1월 4일 월요일 ~ 이후 상시 가동) 갱신.
  4. PWA 캐시·버전 동기화: `index.html`(`quiz_data.js?v=2.5`), `sw.js`(`fc-star-v517`), `version.json`(`v517`), `js/offline_sync.js`(`v517`), `tests/test_offline_mode.py`(`v517`).
* **변경 파일**: `quiz_data.js`, `WORD/270104-1.jpg`, `WORD/270104-2.jpg`, `.agents/skills/add-quiz-words/quiz_vocabulary_schedule.md`, `index.html`, `sw.js`, `version.json`, `js/offline_sync.js`, `tests/test_offline_mode.py`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**: `quiz_data.js` 런타임 검증(키 59개, `270101` 제거, `270104` 30단어, 총 1,466단어) PASS, `node --check` 3종 PASS, `tests/test_offline_mode.py` 13/13 OK, `git diff --check` 통과.
* **최종 상태**: 완료 (`main` 브랜치 커밋 및 `origin/main` 푸시 완료)

### 🔍 금일 수정 전체 코드 점검 및 엣지 케이스 4건 보완 (`v516`) (2026-12-29)
* **날짜·시간**: 2026-12-29 23:36 (KST)
* **요청 요약**:
  - 오늘 수정한 전체 코드(신규 영단어 추가, 일일 플레이·퀴즈 기록, 게임 시작 퀴즈 게이트·객관식 출제·3초 토스트)의 문제점 점검 및 보완.
* **수행 내용**:
  1. `js/auth.js`: `refreshAllScreens()`에서 `renderUserLevel()` 및 현재 `quiz` 탭인 경우 로그인/계정 전환 직후 새 계정의 퀴즈 큐/완료 상태로 즉시 재렌더링하도록 보완.
  2. `app.js`: `currentAppActiveTab` 초기값을 `''`로 수정해 부팅 시 첫 `switchTab()`에서 가짜 이적시장 이탈(`handleMarketTabLeave`)이 호출되는 엣지 케이스 제거, `checkAndCloseActiveModal()`에 `activityReportModal` 등록(모바일 뒤로가기 지원).
  3. `js/activity_logger.js`: 모달 1초 주기 타이머가 상단 요약 카드 3종만 갱신(`renderActivityModalUI({ updateFullText: false })`)하도록 수정해 상세 `<pre>` 리포트 스크롤·텍스트 선택 방해 방지.
  4. PWA 캐시·버전 동기화: `index.html`(`js/activity_logger.js?v=1.1`, `js/auth.js?v=2.95`, `js/offline_sync.js?v=2.4`, `app.js?v=4.12`), `sw.js`(`fc-star-v516`), `version.json`(`v516`), `js/offline_sync.js`(`v516`), `tests/test_offline_mode.py` 갱신.
* **변경 파일**: `js/auth.js`, `app.js`, `js/activity_logger.js`, `index.html`, `sw.js`, `version.json`, `js/offline_sync.js`, `tests/test_offline_mode.py`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**: 관련 JS 15종 `node --check` PASS, Node 회귀 테스트 7종(`app_entry_quiz_gate`, `activity_logger`, `quiz_subjective`, `market_mode`, `traffic_logger`, `cloud_save_throttle`, `canonical_player_identity`) ALL PASS, Python 단위 테스트 18/18 ALL PASS (`1.297s`), `git diff --check` 통과.
* **최종 상태**: 완료 (`main` 브랜치 커밋 및 `origin/main` 푸시 완료)

### 💬 게임 시작 퀴즈 미완료 시 타 탭 선택 3초 토스트 안내 보완 (`v515`) (2026-12-29)
* **날짜·시간**: 2026-12-29 23:31 (KST)
* **요청 요약**:
  - 게임 시작 퀴즈를 안 풀고 다른 메뉴(탭) 선택 시 `"단어퀴즈를 풀어야 게임 진행이 가능합니다."` 토스트를 3초간 표시하도록 수정.
* **수행 내용**:
  1. `js/utils.js`: `showToast(message, durationMs = 3000)`에 `toastHideTimer` 취소를 추가하여 연속 호출 시에도 정확히 3초간 표시되도록 개선.
  2. `app.js`: 게임 시작 게이트 안내 문구를 `"단어퀴즈를 풀어야 게임 진행이 가능합니다."`(`3000ms`)로 통일하고, 이미 `quiz` 탭에서 다른 탭 클릭 시 풀던 문제를 리렌더링하지 않고 토스트만 띄운 뒤 반환하도록 수정. 퀴즈 탭 강제 진입 시 `showQuizSetToast()`가 게이트 토스트를 덮어쓰지 않도록 `suppressQuizSetToast` 적용.
  3. `quiz.js`: `showQuizSetToast()`가 게임 시작 퀴즈 진행 중 `(4지선다 객관식)`으로 정확히 표기되도록 수정.
  4. PWA 캐시·버전 동기화: `index.html`(`js/utils.js?v=1.4`, `quiz.js?v=1.14`, `app.js?v=4.11`, `js/offline_sync.js?v=2.3`), `sw.js`(`fc-star-v515`), `version.json`(`v515`), `js/offline_sync.js`(`v515`), `tests/app_entry_quiz_gate.test.cjs`·`tests/test_offline_mode.py` 갱신.
* **변경 파일**: `js/utils.js`, `app.js`, `quiz.js`, `index.html`, `sw.js`, `version.json`, `js/offline_sync.js`, `tests/app_entry_quiz_gate.test.cjs`, `tests/test_offline_mode.py`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**: JS 5종 `node --check` PASS, `tests/app_entry_quiz_gate.test.cjs` PASS, `tests/quiz_subjective.test.cjs` PASS, `tests/market_mode.test.cjs` PASS, `tests/activity_logger.test.cjs` PASS, Python 단위 테스트 18/18 ALL PASS (`1.185s`), `git diff --check` 통과.
* **최종 상태**: 완료 (로컬 검증 완료, Git 커밋·푸시 대기)

### 📝 게임 시작 퀴즈 4지선다 객관식 출제 적용 (`v514`) (2026-12-29)
* **날짜·시간**: 2026-12-29 23:26 (KST)
* **요청 요약**:
  - 게임 시작 시 진입 퀴즈는 요일과 무관하게 객관식으로 출제하도록 변경.
* **수행 내용**:
  1. `app.js`: 진입 퀴즈 미통과 여부 판정 헬퍼 `isAppEntryQuizPending()` 추가.
  2. `quiz.js`: `renderQuizCurrent()`에서 `isEntryGateQuiz || isReview` 분기를 적용해 게임 시작 진입 퀴즈 5문제는 항상 4지선다형 객관식으로 출제(`게임 시작 퀴즈! 다음 영어 단어의 올바른 뜻을 선택하세요` 안내), 통과 이후 일반 퀴즈는 기존 요일 규칙(목·금 객관식, 그 외 주관식) 유지.
  3. PWA 캐시·버전 동기화: `index.html`(`app.js?v=4.10`, `quiz.js?v=1.13`, `js/offline_sync.js?v=2.2`), `sw.js`(`fc-star-v514`), `version.json`(`v514`), `js/offline_sync.js`(`v514`).
  4. 테스트 갱신: `tests/app_entry_quiz_gate.test.cjs`에 화요일 기준 진입 전(객관식)→통과 후(주관식) 전환 런타임 테스트 추가, `tests/quiz_subjective.test.cjs`·`tests/test_offline_mode.py` 동기화.
* **변경 파일**: `app.js`, `quiz.js`, `index.html`, `sw.js`, `version.json`, `js/offline_sync.js`, `tests/app_entry_quiz_gate.test.cjs`, `tests/quiz_subjective.test.cjs`, `tests/test_offline_mode.py`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**: `node --check` 4종 PASS, `tests/app_entry_quiz_gate.test.cjs` PASS, `tests/quiz_subjective.test.cjs` PASS, `tests/market_mode.test.cjs` PASS, `tests/activity_logger.test.cjs` PASS, `python -m unittest discover -s tests -p "test_*.py" -v` 18/18 ALL PASS (`1.221s`), `git diff --check` 통과.
* **최종 상태**: 완료 (로컬 검증 완료, Git 커밋·푸시 대기)

### 🔐 게임 시작 진입 퀴즈 게이트 및 1분 내 재접속 스킵 기능 추가 (`v513`) (2026-12-29)
* **날짜·시간**: 2026-12-29 23:10 (KST)
* **요청 요약**:
  - 게임 시작 시에도 이적시장 진입과 동일한 방식으로 단어 퀴즈 1세트(5문제)를 풀도록 적용하고, 1분 이내 재접속 시에는 퀴즈 스킵 허용.
* **수행 내용**:
  1. `app.js`:
     - 게임 시작 진입 인증 상태(`fc_star_app_entry_quiz_passed`, `fc_star_app_entry_leave_time`, `fc_star_app_entry_last_alive`, `fc_star_last_active_tab`) 및 1분(`60초`) 스킵 게이트(`grantAppEntryAccess`, `checkAppEntryAccess`, `handleAppEntryLeave`, `handleAppEntryResume`, `initAppEntryGate`) 구현.
     - 미인증 또는 1분 초과 재접속 시 `quiz` 탭으로 진입하고 퀴즈 완료 전 다른 탭(`deck`, `squad`, `match`, `fame`, `market`) 클릭 시 단어 퀴즈 탭으로 리다이렉트.
     - 1분 이내 재접속(새로고침, 백그라운드→포그라운드 복귀, 강제 종료 대비 10초 생존 하트비트 포함) 시 퀴즈를 스킵하고 직전 보던 탭으로 자동 복귀(이적시장 만료 시 퀴즈로 튕기지 않고 일반 게임 탭으로 진입).
     - 게이트로 퀴즈 탭 진입 시 이전 라운드가 이미 완료 상태(`quizSolvedCount >= 5`)이면 자동으로 새 5문제 출제.
  2. `quiz.js`: 객관식·주관식 5문제 완료 시 `grantAppEntryAccess()` 호출 추가.
  3. PWA 캐시·버전 동기화: `index.html`(`app.js?v=4.9`, `quiz.js?v=1.12`, `js/offline_sync.js?v=2.1`), `sw.js`(`CACHE_NAME = 'fc-star-v513'`), `version.json`(`v513`), `js/offline_sync.js`(`APP_VERSION = 'v513'`), `tests/test_offline_mode.py` 갱신 및 `tests/app_entry_quiz_gate.test.cjs` 신규 테스트 추가.
* **변경 파일**: `app.js`, `quiz.js`, `index.html`, `sw.js`, `version.json`, `js/offline_sync.js`, `tests/app_entry_quiz_gate.test.cjs`, `tests/test_offline_mode.py`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**: `node --check` 4종 PASS, `tests/app_entry_quiz_gate.test.cjs` PASS, `tests/market_mode.test.cjs` PASS, `tests/quiz_subjective.test.cjs` PASS, `tests/activity_logger.test.cjs` PASS, `python -m unittest discover -s tests -p "test_*.py" -v` 18/18 ALL PASS (`1.252s`), `git diff --check` 통과.
* **최종 상태**: 완료 (로컬 검증 완료, Git 커밋·푸시 대기)

### ⏱️ 데이터 사용량 진단 로그 UI를 일일 플레이 · 퀴즈 기록 리포트로 교체 (`v512`) (2026-12-29)
* **날짜·시간**: 2026-12-29 22:45 (KST)
* **요청 요약**:
  - 계정 화면의 기존 '데이터 사용량 진단 로그' 대신 하루 플레이 시간, 퀴즈 푼 횟수 등을 출력하도록 변경.
* **수행 내용**:
  1. `js/activity_logger.js` 신설 (`window.ActivityLogger`, 저장 키 `fc_star_activity_log_v1`, 클라우드 미전송 로컬 전용):
     - 계정별·현지 날짜별(`YYYY-MM-DD`, 최근 60일 보관) 기록 분리 저장.
     - 화면 가시성(`!document.hidden`), 5분 유휴 타임아웃, 15초 델타 상한(슬립 복귀 점프 방지), 계정 전환 시 직전 계정 시간 정산 기반 활성 플레이 시간 집계.
     - 퀴즈 완료 세트(객관식/주관식), 정답·오답·패스·정답률, TTS 발음 듣기, 획득 FP/RP, 카드 팩 개봉(등급별), 6개 모드 경기 진행(승·무·패 및 모드별) 집계.
     - 오늘 상세 + 최근 7일 일자별 요약·합계·활동일 일평균 텍스트 리포트, 모달 상단 3종 요약 카드 실시간 1초 갱신, 복사·JSON 저장·초기화 기능 구현.
  2. `index.html`: 계정 화면 버튼 및 모달을 `오늘의 플레이 · 퀴즈 기록` (`#btnOpenActivityReport`, `#activityReportModal`, `#activityStatPlayTime`, `#activityStatQuizCount`, `#activityStatMatchCount`, `#activityReportContent`)으로 교체.
  3. 게임 이벤트 연동: `quiz.js`, `js/pack.js`, `js/league.js`, `js/cup.js`, `js/acl.js`, `js/friendly.js`, `js/national.js`, `js/realtime.js`에 `ActivityLogger` 훅 추가 (기존 `TrafficLogger` 내부 API는 하위 호환성 유지).
  4. PWA 캐시·버전 동기화: `sw.js`(`CACHE_NAME = 'fc-star-v512'`, `./js/activity_logger.js` 등록), `version.json`(`v512`), `js/offline_sync.js`(`APP_VERSION = 'v512'`), `index.html` 스크립트 쿼리 버전 상향, `tests/test_offline_mode.py` 갱신 및 `tests/activity_logger.test.cjs` 단위 테스트 추가.
* **변경 파일**: `js/activity_logger.js`, `index.html`, `quiz.js`, `js/pack.js`, `js/league.js`, `js/cup.js`, `js/acl.js`, `js/friendly.js`, `js/national.js`, `js/realtime.js`, `js/offline_sync.js`, `sw.js`, `version.json`, `tests/activity_logger.test.cjs`, `tests/test_offline_mode.py`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**: 변경 JS 11종 `node --check` PASS, `node tests/activity_logger.test.cjs` PASS, `node tests/traffic_logger.test.cjs` PASS, `node tests/quiz_subjective.test.cjs` PASS, `python -m unittest discover -s tests -p "test_*.py" -v` 18/18 ALL PASS (`1.283s`), `git diff --check` 통과.
* **최종 상태**: 완료 (로컬 검증 완료, Git 커밋·푸시 대기)

### 📚 신규 영단어 퀴즈 2개 세트(59단어, `261229`·`270101`) 등록 및 PWA 캐시(`v511`) 동기화 (2026-12-29)
* **날짜·시간**: 2026-12-29 21:31 (KST)
* **요청 요약**:
  - `WORD/` 폴더의 신규 교재 단어 이미지 4장(`261229-1.jpg`, `261229-2.jpg`, `270101-1.jpg`, `270101-2.jpg`)을 분석하여 퀴즈 데이터베이스 등록 및 버전 동기화.
* **수행 내용**:
  1. `quiz_data.js`:
     - `261229` (Lesson 1, p.5–6, **29단어**): 미술과 감정 표현 (`all` ~ `finish` 15단어 + `forest` ~ `unhappy` 14단어)
     - `270101` (Lesson 2, p.13–14, **30단어**): 상품 포장·색상과 매력 (`attract` ~ `imagine` 15단어 + `inside` ~ `wrapper` 15단어)
     - `QUIZ_WORDS_BY_DATE` 날짜 키 57개 → 59개, `QUIZ_WORDS` 전역 통합 풀 하단 동기화 추가(총 1,407단어 → **1,466단어**).
  2. `.agents/skills/add-quiz-words/quiz_vocabulary_schedule.md`: `261222` 가동 기간 종료일 갱신, `261229`·`270101` 항목 및 총 단어 수(`1,466단어`) 최신화 (`270101`은 금요일 복습 데이 이후 1월 2일 토요일부터 출제됨을 명시).
  3. PWA 캐시 및 버전 동기화: `index.html`(`quiz_data.js?v=2.4`), `sw.js`(`CACHE_NAME = 'fc-star-v511'`), `version.json`(`appVersion: "v511"`, `difficultyUpdatedAt: "2026-12-23T14:38:48+09:00"`), `js/offline_sync.js`(`APP_VERSION = 'v511'`), `tests/test_offline_mode.py`(`v511`).
* **변경 파일**: `quiz_data.js`, `index.html`, `sw.js`, `version.json`, `js/offline_sync.js`, `tests/test_offline_mode.py`, `.agents/skills/add-quiz-words/quiz_vocabulary_schedule.md`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**: 괄호 정합성·중복 없음·하단 59단어 동기화 일치 PASS, `node --check` 3종 PASS, `node tests/quiz_subjective.test.cjs` PASS, `python -m unittest tests/test_offline_mode.py -v` 13/13 OK (`0.343s`), `git diff --check` 통과.
* **최종 상태**: 완료 (로컬 검증 완료, Git 커밋·푸시 대기)

### 🔎 계정 화면 [업데이트 확인] 응답 결과 버튼 아래 인라인 표시 추가 (2026-12-23)
* **날짜·시간**: 2026-12-23 14:32 (KST)
* **요청 요약**:
  - 계정 화면에서 **[업데이트 확인]** 버튼 클릭 시 응답 결과(최신 버전, 새 버전 준비, 난이도 반영, 확인 실패 등)를 버튼 바로 아래에 표시.
* **수행 내용**:
  1. `index.html`: `#btnCheckAppUpdate` ID 부여 및 `.offline-sync-grid` 바로 아래 `#offlineUpdateStatusText` (`aria-live="polite"`) 인라인 상태 영역 추가 (`js/offline_sync.js?v=1.9`).
  2. `js/offline_sync.js`: `lastUpdateCheckStatus`, `setUpdateCheckStatus()`, `renderUpdateCheckStatus()` 추가 및 `checkAppUpdate()`의 모든 분기(`확인 중...`, `✅ 현재 최신 버전(v510)입니다.`, `✨ 새 버전(...)`, `⚙️ 최신 난이도 설정 반영`, `file://`/오프라인/오류)를 버튼 아래에 색상별(`textContent`/`style.color`)로 표시하고 확인 중 중복 클릭 방지(`disabled`).
  3. `tests/test_offline_mode.py`: `#btnCheckAppUpdate`, `#offlineUpdateStatusText`, `setUpdateCheckStatus`, `js/offline_sync.js?v=1.9` 검증 추가.
* **변경 파일**: `index.html`, `js/offline_sync.js`, `tests/test_offline_mode.py`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**: `node --check js/offline_sync.js` PASS, `python -m unittest discover -s tests -p "test_*.py" -v` 18/18 ALL PASS (`1.235s`), `git diff --check` 결함 0건.
* **최종 상태**: 완료 (로컬 검증 완료, Git 커밋·푸시 대기)

### ⭐ 'S라민야말' 슈퍼 등급 선수 카드 등록 (OVR 95, RW, SPAIN) 및 통합 키·WebP·CSV·PWA 동기화 (2026-12-23)
* **날짜·시간**: 2026-12-23 14:31 (KST)
* **요청 요약**:
  - `player2/S라민야말.png` 기반 신규 슈퍼(`super`) 등급 선수 카드 'S라민야말' (`super_lamine_yamal`) 등록 후 OVR `94` → `95` 상향 및 동일 선수 통합 연결, WebP 최적화·CSV·PWA 캐시(`v510`) 동기화.
* **수행 내용**:
  1. **이미지 WebP 표준 최적화 및 원본 정리 (`player2/S라민야말.webp`)**:
     - `S라민야말.png`(`384x375` RGBA, `198,453 B`) -> `384x375` RGBA(`28,418 B`, **-85.7%**) WebP(`quality=82, method=6`) 저장 및 원본 PNG 삭제, 투명 배경·화질 확인 완료.
  2. **카드 DB 등록 및 동일 선수 통합 키 연결 (`player_data.js`, `tests/canonical_player_identity.test.cjs`, `선수데이터.csv`)**:
     - `super_lamine_yamal`: `S라민야말`, `super`, OVR `95`, `RW`, `Spain`, `SPAIN`, `player2/S라민야말.webp`, `PAC 96, SHO 94, PAS 95, DRI 97, DEF 46, PHY 78` 등록.
     - 기존 `lamine_yamal`·신규 `super_lamine_yamal`에 `playerKey: "lamine_yamal"`, `recordName: "라민 야말"` 부여 및 통합 그룹 테스트 추가.
     - `convert_js_to_csv.py` 실행으로 `선수데이터.csv` 130명(131행) 동기화.
  3. **PWA 캐시·버전 동기화 (`index.html`, `sw.js`, `version.json`, `js/offline_sync.js`, `tests/test_offline_mode.py`)**:
     - `player_data.js?v=2.21`, `js/offline_sync.js?v=1.8`, `CACHE_NAME = 'fc-star-v510'`, `version.json`·`APP_VERSION` `v510` 및 최신 `difficultyUpdatedAt`(`2026-12-23T14:29:30+09:00`, 커밋 `d960c89`) 동기화 (`IMAGE_CACHE_NAME` 유지).
* **변경 파일**: `player2/S라민야말.webp`, `player_data.js`, `선수데이터.csv`, `index.html`, `sw.js`, `version.json`, `js/offline_sync.js`, `tests/canonical_player_identity.test.cjs`, `tests/test_offline_mode.py`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**: 전체 130종 WebP 실재 검사 PASS(누락 0건), `node --check` 3종 PASS, Node 회귀 테스트 6종 ALL PASS, Python 단위 테스트 18/18 ALL PASS (`1.167s`), `git diff --check` 결함 0건.
* **최종 상태**: 완료 (로컬 검증 완료, Git 커밋·푸시 대기)

### ⭐ '누누 멘데스·마르퀴뇨스·하키미·라모스' 월드클래스 4명 등록 (OVR 94, PSG) 및 WebP·CSV·PWA 동기화 (2026-12-22)
* **날짜·시간**: 2026-12-22 13:57 (KST)
* **요청 요약**:
  - `player2` 폴더에 추가된 4명의 선수(`누누 멘데스`, `마르퀴뇨스`, `하키미`, `라모스`)를 모두 월드클래스(`worldclass`) OVR `94`로 생성하고 이미지 WebP 최적화·CSV·PWA 캐시(`v509`) 동기화.
* **수행 내용**:
  1. **이미지 WebP 표준 최적화 및 원본 정리 (`player2/`)**:
     - `누누 멘데스.webp`: `600x600` RGBA(`26,958 B`) -> `480x480` RGBA(`20,822 B`)
     - `마르퀴뇨스.webp`: `600x600` RGBA(`31,444 B`) -> `480x480` RGBA(`25,212 B`)
     - `하키미.webp`: `600x600` RGBA(`29,396 B`) -> `480x480` RGBA(`22,536 B`)
     - `라모스.webp`: 투명 배경 `라모스.png`(`163x213` RGBA, `46,954 B`) -> `163x213` RGBA(`6,888 B`, **-85.3%**), 원본 `라모스.png`·`라모스.jpg` 삭제
  2. **카드 DB 등록 및 CSV 동기화 (`player_data.js`, `선수데이터.csv`)**:
     - `nuno_mendes`: `누누 멘데스`, `LB`, `Portugal`, `PARIS SAINT-GERMAIN`, `PAC 95, SHO 74, PAS 90, DRI 92, DEF 93, PHY 90`
     - `marquinhos`: `마르퀴뇨스`, `CB`, `Brazil`, `PARIS SAINT-GERMAIN`, `PAC 86, SHO 68, PAS 87, DRI 83, DEF 95, PHY 93`
     - `achraf_hakimi`: `하키미`, `RB`, `Morocco`, `PARIS SAINT-GERMAIN`, `PAC 96, SHO 80, PAS 91, DRI 93, DEF 90, PHY 89`
     - `sergio_ramos`: `라모스`, `CB`, `Spain`, `PARIS SAINT-GERMAIN`, `PAC 84, SHO 78, PAS 86, DRI 81, DEF 95, PHY 95`
     - `convert_js_to_csv.py` 실행으로 `선수데이터.csv` 129명(130행) 동기화.
  3. **PWA 캐시·버전 동기화 (`index.html`, `sw.js`, `version.json`, `js/offline_sync.js`, `tests/test_offline_mode.py`)**:
     - `player_data.js?v=2.20`, `js/offline_sync.js?v=1.7`, `CACHE_NAME = 'fc-star-v509'`, `version.json`·`APP_VERSION` `v509` 동기화 (`IMAGE_CACHE_NAME` 유지).
* **변경 파일**: `player2/누누 멘데스.webp`, `player2/마르퀴뇨스.webp`, `player2/하키미.webp`, `player2/라모스.webp`, `player_data.js`, `선수데이터.csv`, `index.html`, `sw.js`, `version.json`, `js/offline_sync.js`, `tests/test_offline_mode.py`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**: 전체 129종 WebP 실재 검사 PASS(누락 0건), `node --check` 3종 PASS, Node 회귀 테스트 6종 ALL PASS, Python 단위 테스트 18/18 ALL PASS (`1.563s`), `git diff --check` 결함 0건.
* **최종 상태**: 완료 (로컬 검증 완료, Git 커밋·푸시 대기)

### ⭐ '비티냐' 월드클래스 등급 선수 카드 등록 (OVR 94, CM, PARIS SAINT-GERMAIN) 및 WebP·CSV·PWA 동기화 (2026-12-09)
* **날짜·시간**: 2026-12-09 15:05 (KST)
* **요청 요약**:
  - 신규 월드클래스 선수 '비티냐' (`vitinha`, `worldclass`, OVR 94) 등록 및 이미지 WebP 최적화·CSV·PWA 동기화.
* **수행 내용**:
  1. **이미지 WebP 표준 최적화 (`player2/비티냐.webp`)**:
     - 업로드 PNG(`600x600` RGBA, `328,590 bytes`) -> `480x480` RGBA(`30,060 bytes`, **-90.9%**) 리사이즈 및 WebP(`quality=82, method=6`) 저장, 투명 배경·화질 확인 완료.
  2. **카드 DB 등록 및 CSV 동기화 (`player_data.js`, `선수데이터.csv`)**:
     - `vitinha`: `비티냐`, `worldclass`, OVR `94`, `CM`, `Portugal`, `PARIS SAINT-GERMAIN`, `player2/비티냐.webp`, `PAC 84, SHO 86, PAS 95, DRI 95, DEF 81, PHY 78` 신규 등록.
     - `convert_js_to_csv.py` 실행으로 `선수데이터.csv` 125명(126행) 동기화.
  3. **PWA 캐시·버전 동기화 (`index.html`, `sw.js`, `version.json`, `js/offline_sync.js`, `tests/test_offline_mode.py`)**:
     - `player_data.js?v=2.19`, `js/offline_sync.js?v=1.6`, `CACHE_NAME = 'fc-star-v508'`, `version.json`·`APP_VERSION` `v508` 동기화 (`IMAGE_CACHE_NAME` 유지).
* **변경 파일**: `player2/비티냐.webp`, `player_data.js`, `선수데이터.csv`, `index.html`, `sw.js`, `version.json`, `js/offline_sync.js`, `tests/test_offline_mode.py`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**: `node --check` 3종 PASS, 전체 125장 WebP 실재 검증 PASS(누락 0건), Node 회귀 테스트 6종 ALL PASS, Python 단위 테스트 18/18 ALL PASS (`1.388s`), `git diff --check` 결함 0건.
* **최종 상태**: 완료 (로컬 검증 완료, Git 커밋·푸시 대기)

### ⭐ '두에' 월드클래스 등급 선수 카드 등록 (OVR 94, RW, PARIS SAINT-GERMAIN) 및 WebP·CSV·PWA 동기화 (2026-12-03)
* **날짜·시간**: 2026-12-03 21:40 (KST)
* **요청 요약**:
  - 신규 월드클래스 선수 '두에' (`desire_doue`, `worldclass`, OVR 94) 등록 및 이미지 WebP 최적화·CSV·PWA 동기화.
* **수행 내용**:
  1. **이미지 WebP 표준 최적화 (`player2/두에.webp`)**:
     - `600x600` RGBA(`36,316 bytes`) -> `480x480` RGBA(`27,268 bytes`, **-24.9%**) 리사이즈 및 WebP(`quality=82, method=6`) 저장, 투명 배경·화질 확인 완료.
  2. **카드 DB 등록 및 CSV 동기화 (`player_data.js`, `선수데이터.csv`)**:
     - `desire_doue`: `두에`, `worldclass`, OVR `94`, `RW`, `France`, `PARIS SAINT-GERMAIN`, `player2/두에.webp`, `PAC 93, SHO 91, PAS 90, DRI 96, DEF 58, PHY 79` 신규 등록.
     - `convert_js_to_csv.py` 실행으로 `선수데이터.csv` 124명(125행) 동기화 완료.
  3. **PWA·오프라인 매니저 버전 동기화 (`index.html`, `sw.js`, `version.json`, `js/offline_sync.js`, `tests/test_offline_mode.py`)**:
     - `index.html`: `player_data.js?v=2.18`, `js/offline_sync.js?v=1.5` 상향.
     - `sw.js`, `version.json`, `js/offline_sync.js`, `tests/test_offline_mode.py`: `v507` 일괄 동기화 (`IMAGE_CACHE_NAME`/`EXTERNAL_CACHE_NAME` 유지).
* **변경 파일**: `player2/두에.webp`, `player_data.js`, `선수데이터.csv`, `index.html`, `sw.js`, `version.json`, `js/offline_sync.js`, `tests/test_offline_mode.py`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**:
  - `node --check player_data.js sw.js js/offline_sync.js` PASS.
  - 전체 124종 카드 이미지 실재 및 `.webp` 규격 검사 PASS (누락 0건, 비WebP 0건).
  - Node 회귀 테스트 9종(`canonical_player_identity`, `achievements_reconciliation`, `cloud_save_throttle`, `position_match_goal_bonus`, `market_mode`, `quiz_subjective`, `squad_bench`, `league_daily_rp_extra`, `traffic_logger`) PASS.
  - Python 테스트 `python -m unittest discover -s tests -p "test_*.py" -v`: 18/18 ALL PASS.
  - `git diff --check` 결함 0건.
* **최종 상태**: 완료 (사용자 확인 및 깃 커밋·푸시 대기)

### ✨ 카드 후광 어두운 primary 색상 자동 보정 (방안 A) (2026-12-02)
* **날짜·시간**: 2026-12-02 19:01 (KST)
* **요청 요약**:
  - 로드리 등 일부 선수 카드에서 후광이 사라져 보이는 원인 분석 후 렌더러 자동 보정(방안 A) 적용.
* **수행 내용**:
  1. `js/card.js`: `normalizeHexColor6()`, `getHexColorLuminance()`, `resolvePortraitGlowColor()` 추가. `theme.primary` 명도가 `35` 미만인 경우 `theme.secondary` → `theme.glow` → 등급별 기본 후광 색(`legend #d4af37`, `worldclass #00b4d8`, `super #ff007f`, `special #da1a32`) 순으로 자동 대체하며, `.card-portrait-background` 끝색을 `transparent 82%`로 변경해 부모 `.grade-*` 등급 후광을 덮지 않도록 개선 (`js/card.js?v=2.7`).
  2. `tests/test_offline_mode.py`: `test_13_card_portrait_glow_fallback` 추가.
* **변경 파일**: `js/card.js`, `index.html`, `tests/test_offline_mode.py`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**: `python -m unittest discover -s tests -p "test_*.py" -v` 18/18 ALL PASS (`1.262s`), `git diff --check` 결함 0건.
* **최종 상태**: 완료 (로컬 검증 완료, Git 푸시 대기)

### ⚡ 덱 화면 선수 강화 시 스크롤 위치 유지 및 인앱 강화 팝업 구현 (2026-12-02)
* **날짜·시간**: 2026-12-02 18:56 (KST)
* **요청 요약**:
  - 덱 화면에서 선수 카드를 강화할 때 강화 팝업 시점과 강화 완료 후에도 스크롤이 맨 위로 초기화되지 않고 현재 위치가 그대로 유지되도록 수정.
* **수행 내용**:
  1. `js/deck.js`: `renderGridWithScrollLock()`을 신설해 `renderDeck(preserveScroll = true)` / `renderStorageDeck(preserveScroll = true)` 리렌더링 시 `grid.style.minHeight` 고정 + `DocumentFragment` 일괄 교체 + 동기/`requestAnimationFrame` 스크롤 복원을 적용하고, 필터 변경 시에만 `false` 전달. 중복 강화 버튼 빌드는 `appendUpgradeStepControl()`로 통합 (`js/deck.js?v=3.3`).
  2. `js/deck.js`, `index.html`, `app.js`: 네이티브 `confirm()`/`alert()` 대신 스크롤 보존 인앱 모달 `#deckUpgradeModal`(`openDeckUpgradeModal`, `confirmDeckCardUpgrade`, `closeDeckUpgradeModal`) 구현 및 모바일 뒤로가기 지원 추가 (`app.js?v=4.8`).
  3. `version.json`, `sw.js`, `js/offline_sync.js`, `tests/test_offline_mode.py`: `v506` 버전 동기화 및 `test_12_deck_upgrade_scroll_preservation` 추가.
* **변경 파일**: `js/deck.js`, `index.html`, `app.js`, `version.json`, `sw.js`, `js/offline_sync.js`, `tests/test_offline_mode.py`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**: `python -m unittest discover -s tests -p "test_*.py" -v` 17/17 ALL PASS (`1.230s`), `git diff --check` 결함 0건.
* **최종 상태**: 완료 (로컬 검증 완료, Git 푸시 대기)

### 📜 로그인·계정전환 모달(`#authModal`) 세로 스크롤 지원 (2026-12-02)
* **날짜·시간**: 2026-12-02 18:39 (KST)
* **요청 요약**:
  - 저장된 계정 목록이나 동기화 제어판이 화면 높이를 초과할 때도 로그인 및 계정전환 화면(`#authModal`)이 잘리지 않고 세로 스크롤되도록 수정.
* **수행 내용**:
  1. `css/global.css`: `.auth-modal-drawer`에 `max-height: 88vh / 88dvh`, `flex-direction: column`, `overflow: hidden` 적용 및 `.drawer-header` `flex-shrink: 0` 고정, `.auth-modal-content`에 `flex: 1 1 auto`, `min-height: 0`, `overflow-y: auto`, `-webkit-overflow-scrolling: touch`, `overscroll-behavior: contain` 추가 (`@media (max-width: 640px)`에서 `90dvh` 및 패딩 최적화, `css/global.css?v=3.6`).
  2. `js/auth.js`: `openAuthModal()` 및 `openOtherAccountLogin()`에서 `.auth-modal-content` `scrollTop = 0` 초기화 추가 (`js/auth.js?v=2.94`).
  3. `tests/test_offline_mode.py`: `test_11_auth_modal_vertical_scroll_css` 추가.
* **변경 파일**: `css/global.css`, `js/auth.js`, `index.html`, `tests/test_offline_mode.py`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**: `python -m unittest discover -s tests -p "test_*.py" -v` 16/16 ALL PASS (`1.112s`), `git diff --check` 결함 0건.
* **최종 상태**: 완료 (로컬 검증 완료, Git 푸시 대기)

### 🔄 업데이트 확인 정확도 및 GitHub Pages 즉시 갱신 보완 (2026-12-02)
* **날짜·시간**: 2026-12-02 18:37 (KST)
* **요청 요약**:
  - `checkAppUpdate()`에서 `file://` 환경·서버 조회 실패 안내 명확화 및 새 버전 감지 시 GitHub Pages 10분 HTTP 캐시 우회 즉시 갱신 반영.
* **수행 내용**:
  1. `js/offline_sync.js`: `global.location.protocol === 'file:'` 안내 토스트 추가, `versionFetchOk` 플래그로 조회 실패 시 오류 토스트 분리, `appUpdated === true`일 때만 `navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' })`로 재등록·즉시 업데이트 수행.
  2. `index.html`, `tests/test_offline_mode.py`: `js/offline_sync.js?v=1.3` 범프 및 `protocol === 'file:'` / `versionFetchOk` / `updateViaCache: 'none'` 검증 추가.
* **변경 파일**: `js/offline_sync.js`, `index.html`, `tests/test_offline_mode.py`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**: `python -m unittest discover -s tests -p "test_*.py" -v` 15/15 ALL PASS (`1.212s`), `git diff --check` 결함 0건.
* **최종 상태**: 완료 (로컬 검증 완료, Git 푸시 대기)

### 📜 로그인·계정전환 모달(`#authModal`) 세로 스크롤 지원 (2026-12-02)
* **날짜·시간**: 2026-12-02 18:39 (KST)
* **요청 요약**:
  - 저장된 계정 목록이나 동기화 제어판이 화면 높이를 초과할 때도 로그인 및 계정전환 화면(`#authModal`)이 잘리지 않고 세로 스크롤되도록 수정.
* **수행 내용**:
  1. `css/global.css`: `.auth-modal-drawer`에 `max-height: 88vh / 88dvh`, `flex-direction: column`, `overflow: hidden` 적용 및 `.drawer-header` `flex-shrink: 0` 고정, `.auth-modal-content`에 `flex: 1 1 auto`, `min-height: 0`, `overflow-y: auto`, `-webkit-overflow-scrolling: touch`, `overscroll-behavior: contain` 추가 (`@media (max-width: 640px)`에서 `90dvh` 및 패딩 최적화, `css/global.css?v=3.6`).
  2. `js/auth.js`: `openAuthModal()` 및 `openOtherAccountLogin()`에서 `.auth-modal-content` `scrollTop = 0` 초기화 추가 (`js/auth.js?v=2.94`).
  3. `tests/test_offline_mode.py`: `test_11_auth_modal_vertical_scroll_css` 추가.
* **변경 파일**: `css/global.css`, `js/auth.js`, `index.html`, `tests/test_offline_mode.py`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**: `python -m unittest discover -s tests -p "test_*.py" -v` 16/16 ALL PASS (`1.112s`), `git diff --check` 결함 0건.
* **최종 상태**: 완료 (로컬 검증 완료, Git 푸시 대기)

### 🔄 업데이트 확인 정확도 및 GitHub Pages 즉시 갱신 보완 (2026-12-02)
* **날짜·시간**: 2026-12-02 18:37 (KST)
* **요청 요약**:
  - `checkAppUpdate()`에서 `file://` 환경·서버 조회 실패 안내 명확화 및 새 버전 감지 시 GitHub Pages 10분 HTTP 캐시 우회 즉시 갱신 반영.
* **수행 내용**:
  1. `js/offline_sync.js`: `global.location.protocol === 'file:'` 안내 토스트 추가, `versionFetchOk` 플래그로 조회 실패 시 오류 토스트 분리, `appUpdated === true`일 때만 `navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' })`로 재등록·즉시 업데이트 수행.
  2. `index.html`, `tests/test_offline_mode.py`: `js/offline_sync.js?v=1.3` 범프 및 `protocol === 'file:'` / `versionFetchOk` / `updateViaCache: 'none'` 검증 추가.
* **변경 파일**: `js/offline_sync.js`, `index.html`, `tests/test_offline_mode.py`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**: `python -m unittest discover -s tests -p "test_*.py" -v` 15/15 ALL PASS (`1.212s`), `git diff --check` 결함 0건.
* **최종 상태**: 완료 (로컬 검증 완료, Git 푸시 대기)

### 👥 아이디별 백업 상태 키 분리 및 빠른 계정 전환 기능 보강 (2026-12-02)
* **날짜·시간**: 2026-12-02 18:34 (KST)
* **요청 요약**:
  - 한 기기에서 여러 계정을 번갈아 사용할 때 백업 상태가 섞이지 않도록 아이디별 키 분리 및 오프라인 원탭 계정 전환·다른 아이디 로그인 UI 보강 (푸시는 사용자 확인 후 진행).
* **수행 내용**:
  1. `db.js`, `js/offline_sync.js`, `js/auth.js`: `fc_star_unsynced_changes_<uid>`, `fc_star_last_cloud_backup_at_<uid>`, `fc_star_last_wifi_auto_sync_date_<uid>`, `fc_star_last_synced_updated_at_<uid>` 계정별 분리(레거시 소유자 일치 시 폴백 유지).
  2. `js/offline_sync.js`: 기기 내 `fc_star_user_<uid>` 계정을 스캔·정렬하는 `listSavedLocalAccounts()`와 DOM API 기반 `renderSavedAccountsUI()` 추가.
  3. `js/auth.js`, `index.html`, `css/global.css`: `switchToSavedLocalAccount()`, `openOtherAccountLogin()`, `cancelOtherAccountLogin()` 구현, 모달 내 저장 계정 빠른 전환 카드 및 로그인 화면 바로 시작 목록·미백업 안내 추가, `handleLogout()` 미백업 경고 문구 보강 (`css/global.css?v=3.5`, `db.js?v=2.12`, `js/auth.js?v=2.93`, `js/offline_sync.js?v=1.2`).
  4. `tests/test_offline_mode.py`: 아이디별 키 분리, 빠른 계정 전환 함수·DOM ID·스크립트 버전 검증(`test_10`) 추가.
* **변경 파일**: `db.js`, `js/offline_sync.js`, `js/auth.js`, `index.html`, `css/global.css`, `tests/test_offline_mode.py`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**: `python -m unittest discover -s tests -p "test_*.py" -v` 15/15 ALL PASS (`1.151s`), `git diff --check` 결함 0건.
* **최종 상태**: 완료 (로컬 검증 완료, Git 푸시 대기)

### 🧹 기존 "데이터 절약 모드" UI 및 중복 로직 삭제 (2026-12-02)
* **날짜·시간**: 2026-12-02 18:27 (KST)
* **요청 요약**:
  - 오프라인-퍼스트(옵션 B)가 상시 기본 동작으로 전환됨에 따라 중복되는 기존 "데이터 절약 모드" 상태·토글 및 UI를 모두 삭제.
* **수행 내용**:
  1. `index.html`, `css/global.css`: 헤더 `#headerDataSaverBadge` 및 모달 `.data-saver-card`(`#dataSaverCheckbox`, `#dataSaverStatusDesc`) 완전 삭제, `#headerUnsyncedDot`을 `#headerAuthBtn` 내부로 이동, 스위치 클래스를 `.offline-toggle-switch` / `.offline-toggle-slider`로 정리 (`css/global.css?v=3.4`).
  2. `js/state.js`, `js/auth.js`: `isDataSaverMode`, `toggleDataSaverMode()`, `updateDataSaverUI()` 및 저장 스키마 내 `isDataSaverMode` 필드 삭제, `saveUserProgress()`에서 `if (!isLoginBackup)`으로 플레이 중 자동 업로드 상시 차단 (`js/state.js?v=4.3`, `js/auth.js?v=2.92`).
  3. `js/offline_sync.js`: `updateOfflineSyncUI()`가 `#headerAuthBtn` 툴팁과 `#headerUnsyncedDot`을 직접 제어하도록 수정 (`js/offline_sync.js?v=1.1`).
  4. `tests/test_offline_mode.py`: 구 데이터 절약 모드 UI/식별자 미존재 및 상시 오프라인-퍼스트 차단 검증 추가.
* **변경 파일**: `index.html`, `css/global.css`, `js/state.js`, `js/auth.js`, `js/offline_sync.js`, `tests/test_offline_mode.py`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**: `python -m unittest discover -s tests -p "test_*.py" -v` 14/14 ALL PASS (`1.197s`), `git diff --check` 결함 0건.
* **최종 상태**: 완료

### 📶 안드로이드용 옵션 B (반자동 하이브리드 오프라인-퍼스트 PWA) 구현 (2026-12-02)
* **날짜·시간**: 2026-12-02 18:20 (KST)
* **요청 요약**:
  - 모바일(안드로이드) 데이터 사용량을 사실상 `0 KB` 수준으로 줄이기 위해 평소에는 완전 오프라인 로컬 플레이로 동작하고, 확실한 Wi-Fi 연결 시에만 하루 1회 자동 업데이트 확인/백업 및 수동 원탭 백업·복원·이미지 프리캐시를 제공하는 옵션 B 아키텍처 구현.
* **수행 내용**:
  1. **전면 `Cache-First` SW & 초경량 버전 매니페스트 (`version.json`, `sw.js`, `js/difficulty_config.js`)**:
     - `version.json` 신설 (`appVersion: v505`, `difficultyUpdatedAt` 연동).
     - `sw.js` (`CACHE_NAME = 'fc-star-v505'`): `networkFirst` 제거, `version.json` 및 `?force_network=`만 `networkOnly`로 직접 조회하고 `index.html`, JS, CSS, `difficulty_config.json`, 이미지, 외부 CDN은 모두 `cacheFirst`로 전환. `IMAGE_CACHE_NAME`·`EXTERNAL_CACHE_NAME` 영구 보존, `SKIP_WAITING` 메시지 처리 추가.
     - `js/difficulty_config.js`: 부팅 시 네트워크 `fetch` 없이 `localStorage` 캐시(`fc_star_difficulty_config_cache`) 우선 복원, `forceNetwork: true`일 때만 서버 재조회.
  2. **Firebase 평시 오프라인 격리 & PvP 온디맨드 연결 (`db.js`, `js/realtime.js`, `js/state.js`)**:
     - `db.js`: `enablePersistence()` 완료 후 `disableNetwork()` 호출, `setNetworkEnabled()` 및 `withOnlineNetwork()`로 `login`/`register`/`saveProgress`/`getUserData` 수행 시에만 일시 연결 후 즉시 오프라인 복귀.
     - `js/realtime.js`: `handleCreatePvpRoom()`·`handleJoinPvpRoom()`에서 `window.__fcPvpActive = true` + `setNetworkEnabled(true)`, `cleanupPvpMatch()`에서 `false`로 복구.
     - `js/state.js`: `isDataSaverMode` 기본값 `true` (오프라인-퍼스트 기본 활성).
  3. **Android Wi-Fi 감지 및 수동 동기화 UI (`js/offline_sync.js`, `js/auth.js`, `app.js`, `index.html`, `css/global.css`)**:
     - `js/offline_sync.js`: `navigator.connection?.type === 'wifi' && !saveData` 확인 시 하루 1회 자동 업데이트/미백업 동기화(셀룰러/미확인 시 자동 통신 Fail-Safe 차단, 기기별 예외 스위치 포함), `navigator.storage.persist()` 요청, 수동 클라우드 백업·불러오기·업데이트 확인·새 버전 적용·Wi-Fi 전체 이미지 미리 저장 구현.
     - `js/auth.js`, `app.js`: 부팅 시 강제 로그아웃 대신 `restoreOfflineSessionOnBoot()`로 마지막 계정 즉시 오프라인 진입(+3 FP 일일 보상 포함), `register('sw.js', { updateViaCache: 'all' })` 적용.
     - `index.html`, `css/global.css`: 헤더 미백업 알림 점(`#headerUnsyncedDot`), 계정 모달 내 오프라인·동기화 제어판 및 `js/offline_sync.js?v=1.0` 연동.
* **변경 파일**: `version.json`, `js/offline_sync.js`, `tests/test_offline_mode.py`, `sw.js`, `js/difficulty_config.js`, `db.js`, `js/state.js`, `js/auth.js`, `js/realtime.js`, `app.js`, `index.html`, `css/global.css`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**: `python -m unittest discover -s tests -p "test_*.py" -v` 14/14 ALL PASS (`1.191s`), `sw.js` ASSETS 전수 존재 및 XSS/보안 규칙 검증 PASS, `git diff --check` 결함 0건.
* **최종 상태**: 완료

### 🚀 모바일 데이터 절감 최적화 (1번 안 B: 친구·전체 컬렉션 조회 차단, 2번: 외부 CDN SW 캐시, 3번: Firestore Diff 부분 업로드) (2026-12-01)
* **날짜·시간**: 2026-12-01 20:36 (KST)
* **요청 요약**:
  - 실측 데이터 진단 리포트(`7.4분 / 실측 6 MB / fetchRankings 1.19 MB + login·saveProgress 257 KB + flagcdn 등 외부 CDN`)를 근거로 ① 친구 탭 차단 + `fetchRankings()`·`fetchFriendlyOpponents()` 비활성화(안 B), ② 외부 CDN 영구 SW 캐시, ③ Firestore 변경분(diff) 부분 업데이트·무변경 스킵 구현 및 배포.
* **수행 내용**:
  1. **1번 안 B — 친구 탭 차단 및 전체 컬렉션 조회 비활성화 (`index.html`, `app.js`, `js/friend.js`, `db.js`)**:
     - `#tabFriendBtn` 숨김/비활성화 및 `switchTab('friend')` 조기 차단(안내 토스트 출력), `initFriendTab()` 즉시 `[]` 반환 및 비활성 안내 문구 출력.
     - `dbService.fetchRankings()` 즉시 `[]` 반환, `dbService.fetchFriendlyOpponents()` 즉시 로컬 기본 상대(`fallbackOpponents` 3명) 반환으로 `fc_star_users` 전체 컬렉션 `.get()` 경로를 완전 차단 (`db.js?v=2.10`, `js/friend.js?v=1.6`, `app.js?v=4.6`).
  2. **2번 — 외부 CDN 영구 Service Worker 캐시 (`sw.js`, `js/traffic_logger.js`, `index.html`)**:
     - `sw.js`: `CACHE_NAME = 'fc-star-v504'`, `EXTERNAL_CACHE_NAME = 'fc-star-ext-v1'` 추가, `CACHEABLE_EXTERNAL_HOSTS`(`flagcdn.com`, `www.gstatic.com`, `cdnjs.cloudflare.com`, `fonts.googleapis.com`, `fonts.gstatic.com`)에 한해 `cacheFirst(..., 'external')` 적용 (`firestore.googleapis.com` 제외), `opaque` 응답(`arrayBuffer()` 미호출) 안전 캐싱 및 `activate` 보존 처리.
     - `js/traffic_logger.js`: `sw.external` 카테고리 집계 및 리포트(`SW 외부 CDN(국기/폰트 등)`) 반영 (`js/traffic_logger.js?v=1.1`).
  3. **3번 — Firestore Diff 부분 업데이트 및 무변경 스킵 (`js/auth.js`, `index.html`)**:
     - `stableSerializeValue`, `setCloudBaselineSnapshot`, `captureCloudBaselineSnapshot`, `buildProgressDiffPayload` 구현 (`resetInitialCloudSync`·충돌 로컬 덮어쓰기 시 기준 스냅샷 초기화).
     - `syncUserDataOnLogin`: `+3 FP` 보상 판정 직전 기준 스냅샷을 캡처하여 변경 없을 시 로그인 즉시 업로드를 `0 B` 스킵하고 보상 시에만 `{ userPoints, lastLoginDate }` diff 업로드, 중복 `2.5초` 타이머 제거.
     - `uploadProgress`, `handleLogout`: 변경된 필드(`diffPayload`)만 `dbService.saveProgress`로 업로드하고 0개 필드 시 전송 생략.
     - `toggleDataSaverMode`: 절약 모드 ON/OFF 전환 모두 `isDataSaverMode` diff(1필드) 즉시 동기화 (`js/auth.js?v=2.90`).
  4. **테스트 (`tests/cloud_diff_and_sw_ext_cache.test.cjs`)**:
     - 외부 CDN 영구 캐시 히트/opaque 응답/Firestore 제외, `TrafficLogger` `external` 집계, `buildProgressDiffPayload`·로그인/로그아웃 스킵, 친구 탭/`fetchRankings()`/`fetchFriendlyOpponents()` 비활성화(`firestore.collection` 호출 0회) 검증 추가.
* **변경 파일**: `sw.js`, `db.js`, `app.js`, `js/traffic_logger.js`, `js/auth.js`, `js/friend.js`, `index.html`, `tests/cloud_diff_and_sw_ext_cache.test.cjs`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**:
  - `node --check sw.js db.js app.js js/auth.js js/friend.js js/traffic_logger.js` PASS.
  - 전체 11개 테스트 파일 중 10개 PASS (`tests/cloud_diff_and_sw_ext_cache.test.cjs`, `traffic_logger.test.cjs`, `cloud_save_throttle.test.cjs` 등); `tests/national_mode.test.cjs` 163행(`0.017` vs `0.05`) 기존 불일치 1건은 금번 미수정 영역으로 별도 존재.
  - `git diff --check` 결함 0건.
* **최종 상태**: 완료 (`main` 브랜치 커밋 및 `origin/main` 푸시)

### 🎛️ 상대팀 OVR 단일 JSON 관리 전환 및 난이도 조절 대시보드·원클릭 Git Push 구현 (2026-11-26)
* **날짜·시간**: 2026-11-26 10:35 (KST)
* **요청 요약**:
  - 공통 `topOvr` 최대값 상한, 리그별 OVR 상한(1년차 초기값 제외), 챔피언스리그별(UCL/ACL) OVR 상한, 국제대회(국대) OVR을 변수화하여 단일 JSON 파일에서 관리하고, 이를 편집 및 바로 Git Push할 수 있는 난이도 조절 대시보드 구현.
* **수행 내용**:
  1. **단일 JSON 설정 및 로더 신설 (`difficulty_config.json`, `js/difficulty_config.js`)**:
     - 4대 핵심 난이도 항목(`topOvrMaxCap`, `leagues`, `championsLeague.ucl/acl`, `national.asia/world`)을 단일 JSON으로 통합.
     - 화이트리스트 스키마 검증(`sanitizeDifficultyConfig`), 헬퍼(`getTopOvrMaxCap`, `getLeagueMaxOvrCap`, `getChampionsLeagueOvrCaps`, `getNationalOvrConfig`, `rollDifficultyInt`), 비동기 로드(`loadDifficultyConfig`) 구현.
  2. **게임 엔진 변수 연동 (`js/match_algorithm.js`, `js/league.js`, `js/cup.js`, `js/acl.js`, `js/national.js`)**:
     - `getPlayerTop20Ovr` 기본 상한, `LEAGUE_CONFIGS` 각 리그 `maxOvrCap` getter(컵대회 `js/cup.js` 자동 연동), `js/acl.js` UCL/ACL 티어별 상한, `js/national.js` `nationalAiRating` 범위를 모두 JSON 변수 참조로 전환.
  3. **로드 순서 및 PWA 캐시 동기화 (`index.html`, `app.js`, `sw.js`)**:
     - `index.html`에서 `js/difficulty_config.js?v=1.0`를 `js/match_algorithm.js` 직전에 로드하고 수정 스크립트 `?v=` 버전 상향.
     - `app.js` `DOMContentLoaded`에서 `loadDifficultyConfig()` 호출, `sw.js` `CACHE_NAME = 'fc-star-v491'` 상향 및 `difficulty_config.json` Network-First 반영.
  4. **난이도 조절 대시보드 & 원클릭 Git Push 서버 (`difficulty_dashboard.html`, `css/difficulty_dashboard.css`, `js/difficulty_dashboard.js`, `difficulty_dashboard_server.py`, `난이도_대시보드_실행.bat`)**:
     - Python 3 표준 라이브러리 전용 로컬 서버(`127.0.0.1:4173`) 및 원클릭 실행 배치 파일(`난이도_대시보드_실행.bat`) 구현.
     - 보안 강화: 루프백 전용 바인딩, 메모리 난수 세션 쿠키(`HttpOnly; SameSite=Strict`) + `X-CSRF-Token`, 엄격한 CSP(`script-src 'self'`), 정적 파일 화이트리스트, `shell=False` 고정 `git` 인자 실행(`difficulty_config.json` 단일 파일 스테이징·커밋·푸시), DOM API 전용 렌더링 및 커스텀 확인 모달.
* **변경 파일**: `difficulty_config.json`, `js/difficulty_config.js`, `js/match_algorithm.js`, `js/league.js`, `js/cup.js`, `js/acl.js`, `js/national.js`, `app.js`, `index.html`, `sw.js`, `difficulty_dashboard.html`, `css/difficulty_dashboard.css`, `js/difficulty_dashboard.js`, `difficulty_dashboard_server.py`, `난이도_대시보드_실행.bat`, `tests/test_difficulty_dashboard.py`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**:
  - `python -m py_compile difficulty_dashboard_server.py tests/test_difficulty_dashboard.py` PASS.
  - `python tests/test_difficulty_dashboard.py`: 5개 통합·보안 테스트 스위트 100% ALL PASS (JSON 스키마, 클램핑/정규화, 게임 엔진 연동, 프론트엔드 XSS 정적 점검, 로컬 서버 세션/CSRF/Origin/메서드 제한/단일 파일 Git Push).
  - `git diff --check` 결함 0건.
* **최종 상태**: 완료 (origin/main 원격 브랜치 푸시 완료)

### 🔍 리그·컵·챔스·국제대회 상대팀 오버롤 최대값 코드 조사 (2026-11-26)
* **날짜·시간**: 2026-11-26 10:12 (KST)
* **요청 요약**:
  - 리그별 상대팀, 챔스(UCL/ACL) 및 컵대회, 국제대회(국대 모드)의 상대팀 오버롤(OVR) 최대값이 정의·계산되는 코드 위치 조사.
* **수행 내용**:
  1. `js/league.js`, `other_teams_data*.js`: 리그별 1년차 프리셋 최대값(K리그1 80, J1 81, 리그앙 89, EPL 95) 및 2년차 이후 `LEAGUE_CONFIGS[].maxOvrCap` 상한(K리그1 95, J1 97, 리그앙 98, EPL 99) 확인.
  2. `js/cup.js`: 1부 팀은 `leagueTeams` 동기화, K2/J2 초청 하부 4팀은 `maxCap` 기준 `top20Ovr + (-10~-2)` (최대 `maxCap - 2`) 로직 확인.
  3. `js/acl.js`: `getPlayerTop20Ovr()` 기본 상한 99 기준으로 UCL 초강호(레알/뮌헨) `top20Ovr + (1~2)`(최대 101), ACL 서아시아 랜덤 보스 `top20Ovr + 1`(최대 100) 계산 및 추가 상한 캡 미적용 확인.
  4. `js/national.js`, `js/national_data.js`: `nationalAiRating(id, type)` 고정 난수 범위 확인(아시안컵/아시안게임 엘리트 최대 96·일반 94, 월드컵/올림픽 엘리트 최대 100·일반 96).
  5. `js/match_algorithm.js`: `getPlayerTop20Ovr(customCap)` 기본 캡 99 및 `calculateFinalMatchOvrs()`의 리그 원정 시 홈 어드밴티지(+2)·분위기(-1~+1) 보정 확인.
* **변경 파일**: `.agents/progress.md`, `.agents/log.md` (조사 작업, 소스 코드 변경 없음)
* **검증 결과**: 관련 JS 모듈 전수 열람 및 교차 확인 완료.
* **최종 상태**: 완료

### 📊 로컬 데이터 사용량·캐시 진단 로거 구현 및 전수 계측 연동 (2026-12-01)
* **날짜·시간**: 2026-12-01 19:28 (KST)
* **요청 요약**:
  - 이미지 최적화 후에도 시간당 ~100MB가 소모되는 원인을 정확히 규명하기 위해 로컬 전용 로그 계측 시스템(SW 이미지 캐시/다운로드, Firestore 송수신, 외부 리소스, 절약모드 상태, TTS 음성, 친구 캐시 오류) 구현.
* **수행 내용**:
  1. **로컬 전용 트래픽 로거 모듈 신설 (`js/traffic_logger.js`)**:
     - `fc_star_traffic_log_v1` 로컬 스토리지 키에만 저장(클라우드 업로드 대상에서 완전 제외).
     - `sw.js` `SW_TRAFFIC_LOG` 수신(이미지/JS·CSS/HTML별 캐시 히트 vs 실제 네트워크 다운로드 및 바이트), `PerformanceObserver('resource')` 기반 동일/외부 도메인 요청·전송량 계측, Firestore 읽기/쓰기 크기 및 업로드 상위 5개 필드 산출, 시간당 환산 MB 리포트 생성, 클립보드 복사·JSON 저장·초기화 제공.
  2. **서비스 워커 및 앱 모듈 훅 연동 (`sw.js`, `db.js`, `js/auth.js`, `js/friend.js`, `quiz.js`, `js/realtime.js`)**:
     - `sw.js`: `./js/traffic_logger.js` 프리캐시 등록, `CACHE_NAME = 'fc-star-v503'` 상향, 비동기 클론 측정(`Content-Length` 우선, 미제공 시 `arrayBuffer`)으로 응답 지연 없이 캐시 히트/네트워크 다운 보고.
     - `db.js`, `js/realtime.js`: 로그인/순위표/친선/PvP/저장 호출별 바이트 및 서버/캐시 여부 기록.
     - `js/auth.js`: 절약모드 토글/클라우드 덮어쓰기(`cloud_overwrite`) 이력 및 차단 횟수 기록.
     - `js/friend.js`, `quiz.js`: 친구 순위표 캐시 히트/저장 실패(`QuotaExceededError`) 및 TTS 음성 `localService` 여부 기록.
  3. **진단 UI 및 테스트 (`index.html`, `tests/traffic_logger.test.cjs`, `tests/league_daily_rp_extra.test.cjs`)**:
     - 계정/설정 모달(`#authLoggedInState`)에 `데이터 사용량 진단 로그 보기` 버튼 및 `#trafficReportModal` 추가, 수정 스크립트 `?v=` 버전 상향.
     - `tests/traffic_logger.test.cjs` 신설 및 `tests/league_daily_rp_extra.test.cjs` 연승 전역 초기값(`currentWinStreak`/`maxWinStreak`) 보강.
* **변경 파일**: `js/traffic_logger.js` (신규), `tests/traffic_logger.test.cjs` (신규), `sw.js`, `db.js`, `js/auth.js`, `js/friend.js`, `quiz.js`, `js/realtime.js`, `index.html`, `tests/league_daily_rp_extra.test.cjs`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**:
  - 7개 JS 구문 검사(`node --check`) Syntax OK, `sw.js` `ASSETS` 49개 실재 확인(누락 0건).
  - `tests/traffic_logger.test.cjs` 포함 전체 회귀·단위 테스트 9종 100% ALL PASS.
  - `git diff --check` 결함 0건.
* **최종 상태**: 완료 (사용자 확인 및 깃 커밋·푸시 대기)

### ⭐ 'S호나우두' · 'S호나우지뉴' 슈퍼(super) 등급 선수 카드 2종 등록 (OVR 95, BRAZIL) 및 CSV·PWA 동기화 (2026-11-30)
* **날짜·시간**: 2026-11-30 17:05 (KST)
* **요청 요약**:
  - 슈퍼 호나우두(`super_ronaldo_nazario`, OVR 95) 및 슈퍼 호나우지뉴(`super_ronaldinho`, OVR 95) 신규 추가 (기존 WebP 이미지 사용, 브라질 국대 표기).
* **수행 내용**:
  1. **신규 슈퍼 카드 2종 등록 및 동일 선수 통합 키 연결 (`player_data.js`)**:
     - `super_ronaldo_nazario`: `S호나우두`, `super`, OVR `95`, `ST`, `Brazil`, `BRAZIL`, `player2/호나우두.webp`, `PAC 98, SHO 97, PAS 85, DRI 96, DEF 41, PHY 87` (기존 `ronaldo_nazario`와 `playerKey: "ronaldo_nazario"`, `recordName: "호나우두"` 통합).
     - `super_ronaldinho`: `S호나우지뉴`, `super`, OVR `95`, `LW`, `Brazil`, `BRAZIL`, `player2/호나우지뉴.webp`, `PAC 95, SHO 93, PAS 96, DRI 98, DEF 45, PHY 83` (기존 `ronaldinho`와 `playerKey: "ronaldinho"`, `recordName: "호나우지뉴"` 통합).
  2. **테스트·CSV·PWA 캐시 동기화 (`tests/canonical_player_identity.test.cjs`, `선수데이터.csv`, `index.html`, `sw.js`)**:
     - `tests/canonical_player_identity.test.cjs`에 두 선수의 통합 ID/기록명 및 카드명 단언 추가.
     - `convert_js_to_csv.py`로 `선수데이터.csv` 123명(124행) 동기화 완료.
     - `index.html`: `player_data.js?v=2.17` 상향, `sw.js`: `CACHE_NAME = 'fc-star-v502'` 상향 (`IMAGE_CACHE_NAME` 유지).
* **변경 파일**: `player_data.js`, `tests/canonical_player_identity.test.cjs`, `선수데이터.csv`, `index.html`, `sw.js`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**:
  - `node --check player_data.js sw.js` Syntax OK.
  - 123종 전체 카드 이미지 실재 및 `.webp` 규격 검사 통과 (누락 0건, 비WebP 0건).
  - `선수데이터.csv` 124행(123명) 및 두 카드 OVR 95·6대 스탯 일치 확인.
  - 전체 회귀 테스트 8종(`league_daily_rp_extra`, `squad_bench`, `canonical_player_identity`, `cloud_save_throttle`, `achievements_reconciliation`, `position_match_goal_bonus`, `market_mode`, `quiz_subjective`) 100% ALL PASS.
  - `git diff --check` 결함 0건.
* **최종 상태**: 완료 (사용자 확인 및 깃 커밋·푸시 대기)

### ⚡ 리그 일일 RP 추가 경기(기본 10경기 + 1 RP/경기 최대 5경기 추가) 구현 및 검증 (2026-11-30)
* **날짜·시간**: 2026-11-30 16:59 (KST)
* **요청 요약**:
  - 리그 하루 기본 진행 10경기를 넘긴 뒤에도 RP(경기당 1 RP)를 소모해 최대 5경기(총 15경기/일)까지 추가 진행 가능하도록 구현.
* **수행 내용**:
  1. **일일 무료/RP 추가 한도 및 버튼 UI (`js/league.js`, `index.html`)**:
     - `LEAGUE_DAILY_FREE_LIMIT = 10`, `LEAGUE_DAILY_RP_EXTRA_LIMIT = 5`, `LEAGUE_DAILY_MAX_LIMIT = 15`, `LEAGUE_EXTRA_MATCH_RP_COST = 1` 상수 및 `getLeagueDailyMatchStatus()`, `updateLeagueMatchButtonsUI()` 구현.
     - `updateMatchPreviewBoard()` 및 `#matchRoundContainer`, `#btnStartMatch`, `#btnAutoMatch`에 무료 잔여/RP 추가(0/5~5/5)·보유 RP 상태 실시간 표시.
  2. **실시간 경기 및 자동 진행 RP 차감·가드 (`js/league.js`)**:
     - `startMatchSimulation()`: 10경기 완료 후 11~15경기 진행 시 보유 RP(≥1) 검증 및 확인 모달 후 1 RP 차감, `fc_star_user_rp` 저장 및 즉시 클라우드 저장(`saveUserProgress(true)`) 수행 (15경기 도달 시 다음 날까지 차단).
     - `startLeagueAutoSimulation()`: 프롬프트 전 날짜 롤오버/잔여 RP 검사, 무료→RP 구간 자동 경계 확인(`confirm`), 보유 RP 및 15경기 상한 안전 캡 적용, 최종 라운드 FA컵/챔스 미완료 차단 시 RP 미차감 보장.
  3. **PWA 캐시 및 단위 테스트 (`index.html`, `sw.js`, `tests/league_daily_rp_extra.test.cjs`)**:
     - `index.html`: `#matchRoundContainer` 기본 문구 및 `js/league.js?v=6.1` 상향.
     - `sw.js`: `CACHE_NAME = 'fc-star-v501'` 상향 (`IMAGE_CACHE_NAME` 유지).
     - `tests/league_daily_rp_extra.test.cjs`: 일일 상태/날짜 초기화, 실시간 경기 RP 검증·취소·차감·15경기 상한, 자동 진행 경계/부분 RP/FA컵 잠금, UI 동적 갱신 테스트 신설.
* **변경 파일**: `js/league.js`, `index.html`, `sw.js`, `tests/league_daily_rp_extra.test.cjs`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**:
  - `node --check js/league.js sw.js` Syntax OK.
  - `tests/league_daily_rp_extra.test.cjs` 및 기존 회귀 테스트 7종 총 8종 100% ALL PASS.
  - `git diff --check` 결함 0건.
* **최종 상태**: 완료 (사용자 확인 및 깃 커밋·푸시 대기)

### 📚 12월 신규 영단어 8개 세트(240단어, 페이지당 15단어·세트당 30단어) 등록 및 PWA 캐시(v500) 동기화 (2026-11-29)
* **날짜·시간**: 2026-11-29 11:21 (KST)
* **요청 요약**:
  - `WORD/` 폴더 신규 교재 이미지 16장(`261129-1.jpg` ~ `261222-2.jpg`, 페이지당 15단어·세트당 30단어로 개편) 전사 및 `quiz_data.js` 등록, 스킬/가이드 및 캐시 동기화.
* **수행 내용**:
  1. **단어 전사 및 스케줄러 등록 (`quiz_data.js`)**:
     - `261129` (Lesson 1, p.5–6, 30단어): 해변 청소와 지역 사회 봉사 (`always` ~ `yuck`)
     - `261201` (Lesson 2, p.13–14, 30단어): 돌고래와 고래의 생태·이동 (`air` ~ `winter`)
     - `261205` (Lesson 3, p.21–22, 30단어): 스노클링·서핑·바다 낚시 제안 (`absolutely` ~ `wonder`)
     - `261208` (Lesson 4, p.29–30, 30단어): 해양 생물학자 인터뷰 (`almost` ~ `work`)
     - `261212` (Lesson 5, p.37–38, 30단어): 할머니의 멕시코 전통 맷돌 몰카헤테와 토르티야 (`afternoon` ~ `tortilla`)
     - `261215` (Lesson 6, p.45–46, 30단어): 조각가의 돌 조각과 작업실 도구 (`against` ~ `workbench`)
     - `261219` (Lesson 7, p.53–54, 30단어): 석기 시대 동굴과 창끝·돌칼 만들기 (`a bit` ~ `yell`)
     - `261222` (Lesson 8, p.61–62, 30단어): 다이아몬드의 형성과 화산·킴벌라이트 (`carbon` ~ `volcano`)
     - `QUIZ_WORDS_BY_DATE`(49개 -> **57개** 날짜 키) 및 `QUIZ_WORDS` 전역 풀(1,167단어 -> **1,407단어**) 동기화 추가.
  2. **스킬 및 가이드 문서 갱신 (`.agents/skills/add-quiz-words/SKILL.md`, `quiz_vocabulary_schedule.md`)**:
     - 12월 교재부터 페이지당 15단어·세트당 30단어 기준 반영 및 신규 8개 그룹 가동 일정·주제·총 단어 수(`1,407단어`) 최신화.
  3. **PWA 캐시 동기화 (`index.html`, `sw.js`)**:
     - `index.html`: `quiz_data.js?v=2.3` 상향.
     - `sw.js`: `CACHE_NAME = 'fc-star-v500'` 상향 (`IMAGE_CACHE_NAME` 유지).
* **변경 파일**: `quiz_data.js`, `.agents/skills/add-quiz-words/SKILL.md`, `.agents/skills/add-quiz-words/quiz_vocabulary_schedule.md`, `index.html`, `sw.js`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**:
  - `node --check quiz_data.js sw.js` Syntax OK.
  - 괄호 무결성(`{ }`, `[ ]`), 8개 세트별 30단어·중복 0건, `QUIZ_WORDS_BY_DATE`(57키)와 `QUIZ_WORDS`(1,407단어, 말미 240단어) 100% 일치 검증 PASS.
  - 전체 회귀 테스트 7종(`quiz_subjective`, `market_mode`, `squad_bench`, `canonical_player_identity`, `cloud_save_throttle`, `achievements_reconciliation`, `position_match_goal_bonus`) 100% ALL PASS.
  - `git diff --check` 결함 0건.
* **최종 상태**: 완료 (사용자 확인 및 깃 커밋·푸시 대기)

### 🧤 '케파' 월드클래스 등급 선수 카드 등록 (OVR 94, GK, Spain) 및 WebP·CSV·PWA 동기화 (2026-11-29)
* **날짜·시간**: 2026-11-29 10:59 (KST)
* **요청 요약**:
  - 케파(`kepa`, `worldclass`, OVR 94, `GK`) 신규 추가 및 `player2/케파.png` WebP 최적화 적용.
* **수행 내용**:
  1. **이미지 WebP 최적화 및 원본 정리 (`player2/케파.webp`)**:
     - `player2/케파.png` (`458x498`, RGBA, `401,865 bytes`) -> `player2/케파.webp` (`441x480`, RGBA, `28,574 bytes`, **-92.9%**) 변환 후 원본 PNG 삭제, 시각 검증 완료.
  2. **카드 DB 및 CSV·PWA 동기화 (`player_data.js`, `선수데이터.csv`, `index.html`, `sw.js`)**:
     - `player_data.js`에 `kepa` (케파, `worldclass`, OVR `94`, `GK`, `Spain`, `SPAIN`, `PAC 92, SHO 87, PAS 93, DRI 92, DEF 94, PHY 89`) 신규 등록.
     - `convert_js_to_csv.py` 실행으로 `선수데이터.csv` 121명(122행) 동기화 완료.
     - `index.html`: `player_data.js?v=2.16` 상향, `sw.js`: `CACHE_NAME = 'fc-star-v499'` 상향.
* **변경 파일**: `player2/케파.webp` (신규, `player2/케파.png` 삭제), `player_data.js`, `선수데이터.csv`, `index.html`, `sw.js`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**:
  - `node --check player_data.js sw.js` Syntax OK.
  - 121종 전체 카드 이미지 실재 및 `.webp` 규격 검사 통과 (누락 0건, 비WebP 0건).
  - `선수데이터.csv` 122행(121명) 및 `kepa` OVR 94·6대 스탯 일치 확인.
  - 전체 회귀 테스트 7종(`squad_bench`, `canonical_player_identity`, `cloud_save_throttle`, `achievements_reconciliation`, `position_match_goal_bonus`, `market_mode`, `quiz_subjective`) 100% ALL PASS.
  - `git diff --check` 결함 0건.
* **최종 상태**: 완료 (사용자 확인 및 깃 커밋·푸시 대기)

### 🖼️ 월드클래스 '네이마르'(`neymar_W`) 이미지 WebP 최적화 교체 및 CSV·PWA 동기화 (2026-11-29)
* **날짜·시간**: 2026-11-29 10:57 (KST)
* **요청 요약**:
  - 월드클래스 네이마르(`neymar_W`) 이미지를 `player2/네이마르.png` 파일로 수정 및 WebP 최적화 진행.
* **수행 내용**:
  1. **이미지 WebP 최적화 및 원본 정리 (`player2/네이마르_W.webp`)**:
     - `player2/네이마르.png` (`299x332`, RGBA, `172,572 bytes`) -> `player2/네이마르_W.webp` (`299x332`, RGBA, `17,424 bytes`, **-89.9%**) 변환 후 원본 PNG 삭제, 시각 검증 완료.
     - 전설 `neymar`(AL HILAL, `player2/네이마르.webp`) 이미지 유지 및 `IMAGE_CACHE_NAME` 영구 캐시 충돌 회피를 위해 별도 파일명(`player2/네이마르_W.webp`)으로 분리 적용.
  2. **카드 DB 및 CSV·PWA 동기화 (`player_data.js`, `선수데이터.csv`, `index.html`, `sw.js`)**:
     - `player_data.js` 내 `neymar_W.image`를 `"player2/네이마르_W.webp"`로 변경.
     - `convert_js_to_csv.py` 실행으로 `선수데이터.csv` 120명(121행) 동기화 완료.
     - `index.html`: `player_data.js?v=2.15` 상향, `sw.js`: `CACHE_NAME = 'fc-star-v498'` 상향.
* **변경 파일**: `player2/네이마르_W.webp` (신규, `player2/네이마르.png` 삭제), `player_data.js`, `선수데이터.csv`, `index.html`, `sw.js`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**:
  - `node --check player_data.js sw.js` Syntax OK.
  - 120종 전체 카드 이미지 실재 및 `.webp` 규격 검사 통과 (누락 0건, 비WebP 0건; `neymar` / `neymar_W` 경로 정상 분리).
  - 전체 회귀 테스트 7종(`squad_bench`, `canonical_player_identity`, `cloud_save_throttle`, `achievements_reconciliation`, `position_match_goal_bonus`, `market_mode`, `quiz_subjective`) 100% ALL PASS.
  - `git diff --check` 결함 0건.
* **최종 상태**: 완료 (사용자 확인 및 깃 커밋·푸시 대기)

### 🖼️ 월드클래스 '네이마르'(`neymar_W`) 이미지 WebP 최적화 교체 및 CSV·PWA 동기화 (2026-11-29)
* **날짜·시간**: 2026-11-29 10:57 (KST)
* **요청 요약**:
  - 월드클래스 네이마르(`neymar_W`) 이미지를 `player2/네이마르.png` 파일로 수정 및 WebP 최적화 진행.
* **수행 내용**:
  1. **이미지 WebP 최적화 및 원본 정리 (`player2/네이마르_W.webp`)**:
     - `player2/네이마르.png` (`299x332`, RGBA, `172,572 bytes`) -> `player2/네이마르_W.webp` (`299x332`, RGBA, `17,424 bytes`, **-89.9%**) 변환 후 원본 PNG 삭제, 시각 검증 완료.
     - 전설 `neymar`(AL HILAL, `player2/네이마르.webp`) 이미지 유지 및 `IMAGE_CACHE_NAME` 영구 캐시 충돌 회피를 위해 별도 파일명(`player2/네이마르_W.webp`)으로 분리 적용.
  2. **카드 DB 및 CSV·PWA 동기화 (`player_data.js`, `선수데이터.csv`, `index.html`, `sw.js`)**:
     - `player_data.js` 내 `neymar_W.image`를 `"player2/네이마르_W.webp"`로 변경.
     - `convert_js_to_csv.py` 실행으로 `선수데이터.csv` 120명(121행) 동기화 완료.
     - `index.html`: `player_data.js?v=2.15` 상향, `sw.js`: `CACHE_NAME = 'fc-star-v498'` 상향.
* **변경 파일**: `player2/네이마르_W.webp` (신규, `player2/네이마르.png` 삭제), `player_data.js`, `선수데이터.csv`, `index.html`, `sw.js`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**:
  - `node --check player_data.js sw.js` Syntax OK.
  - 120종 전체 카드 이미지 실재 및 `.webp` 규격 검사 통과 (누락 0건, 비WebP 0건; `neymar` / `neymar_W` 경로 정상 분리).
  - 전체 회귀 테스트 7종(`squad_bench`, `canonical_player_identity`, `cloud_save_throttle`, `achievements_reconciliation`, `position_match_goal_bonus`, `market_mode`, `quiz_subjective`) 100% ALL PASS.
  - `git diff --check` 결함 0건.
* **최종 상태**: 완료 (사용자 확인 및 깃 커밋·푸시 대기)

### ⭐ 'S이강인' 슈퍼(super) 등급 선수 카드 등록 (OVR 94, AM, KOREA) 및 WebP·CSV·PWA 동기화 (2026-11-29)
* **날짜·시간**: 2026-11-29 10:55 (KST)
* **요청 요약**:
  - `S이강인`(`super_lee_kang_in`, `super`, OVR 94, `AM`, `KOREA`) 신규 생성 및 `player2/S이강인.webp` 최적화 적용.
* **수행 내용**:
  1. **이미지 WebP 최적화 (`player2/S이강인.webp`)**:
     - `1000x1000` RGBA (`73,904 bytes`) -> `480x480` RGBA (`27,638 bytes`, **-62.6%**) 변환 및 시각 검증 완료.
  2. **선수 카드 등록 및 동일 선수 통합 키 연결 (`player_data.js`)**:
     - `super_lee_kang_in` (S이강인, `super`, OVR `94`, `AM`, `South Korea`, `KOREA`, `PAC 89, SHO 93, PAS 96, DRI 96, DEF 71, PHY 77`) 신규 등록.
     - 기존 `lee_kang_in` 및 신규 `super_lee_kang_in`에 `playerKey: "lee_kang_in"`, `recordName: "이강인"`을 함께 부여해 득점·도움 기록 통합 및 중복 배치 차단 자동 연동.
  3. **CSV·PWA 캐시·테스트 동기화 (`선수데이터.csv`, `index.html`, `sw.js`, `tests/canonical_player_identity.test.cjs`)**:
     - `convert_js_to_csv.py` 실행으로 `선수데이터.csv` 120명(121행) 동기화 완료.
     - `index.html`: `player_data.js?v=2.14` 상향.
     - `sw.js`: `CACHE_NAME = 'fc-star-v497'` 상향 (`IMAGE_CACHE_NAME` 유지).
     - `tests/canonical_player_identity.test.cjs`에 `lee_kang_in` / `super_lee_kang_in` 통합 테스트 케이스 추가.
* **변경 파일**: `player2/S이강인.webp`, `player_data.js`, `선수데이터.csv`, `index.html`, `sw.js`, `tests/canonical_player_identity.test.cjs`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**:
  - `node --check player_data.js sw.js` Syntax OK.
  - 120종 전체 카드 이미지 실재 및 `.webp` 규격 검사 통과 (누락 0건, 비WebP 0건).
  - `선수데이터.csv` 121행(120명) 및 `super_lee_kang_in` OVR 94·6대 스탯 일치 확인.
  - 전체 회귀 테스트 7종(`squad_bench`, `canonical_player_identity`, `cloud_save_throttle`, `achievements_reconciliation`, `position_match_goal_bonus`, `market_mode`, `quiz_subjective`) 100% ALL PASS.
  - `git diff --check` 결함 0건.
* **최종 상태**: 완료 (사용자 확인 및 깃 커밋·푸시 대기)

### ⭐ 'S메시' 슈퍼(super) 등급 선수 카드 오버롤 수정 (94 -> 95) 및 DB/CSV/PWA 동기화 (2026-11-29)
* **날짜·시간**: 2026-11-29 10:48 (KST)
* **요청 요약**:
  - `S메시`(`super_messi`) 오버롤을 95로 수정.
* **수행 내용**:
  1. **선수 카드 스펙 수정 (`player_data.js`)**:
     - `super_messi` (S메시, AM, super) OVR `94` -> `95` 상향 및 OVR 95 슈퍼 AM 등급(`S마라도나`, `S카카`)에 맞춘 6대 스탯 밸런싱 (`PAC 88, SHO 95, PAS 95, DRI 96, DEF 51, PHY 72`, 총합 497).
  2. **CSV 및 PWA 캐시 동기화 (`선수데이터.csv`, `index.html`, `sw.js`)**:
     - `convert_js_to_csv.py`로 `선수데이터.csv` 119명(120행) 동기화.
     - `index.html`: `player_data.js?v=2.13` 상향.
     - `sw.js`: `CACHE_NAME = 'fc-star-v496'` 상향 (`IMAGE_CACHE_NAME` 유지).
  3. **테스트 주석 현행화 (`tests/canonical_player_identity.test.cjs`)**:
     - `super_messi` OVR 표기를 `94` -> `95`로 현행화.
* **변경 파일**: `player_data.js`, `선수데이터.csv`, `index.html`, `sw.js`, `tests/canonical_player_identity.test.cjs`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**:
  - `node --check player_data.js sw.js` Syntax OK.
  - `선수데이터.csv` 120행(119명) 및 `super_messi` OVR 95·6대 스탯 일치 확인.
  - 전체 회귀 테스트 7종(`squad_bench`, `canonical_player_identity`, `cloud_save_throttle`, `achievements_reconciliation`, `position_match_goal_bonus`, `market_mode`, `quiz_subjective`) 100% ALL PASS.
  - `git diff --check` 결함 0건.
* **최종 상태**: 완료 (사용자 확인 및 깃 커밋·푸시 대기)

### 📜 리그 종료화면 스크롤 지원 및 국대모드 진입 버튼 상단 배치 (2026-11-29)
* **날짜·시간**: 2026-11-29 10:40 (KST)
* **요청 요약**:
  - 리그 종료화면에서 스크롤이 되지 않는 문제 해결 및 국대모드 진입 버튼을 상단으로 배치.
* **수행 내용**:
  1. **리그 종료 모달 전용 스크롤 스타일 추가 (`css/pack.css`)**:
     - `.reveal-modal.season-end-modal`에 `overflow-y: auto; -webkit-overflow-scrolling: touch; align-items: flex-start;` 및 `.reveal-stage` `height: auto; min-height: 100%;`를 적용하여 일반 카드 뽑기 모달에 영향 없이 리그 종료화면의 상단 잘림과 스크롤 불가 현상 해결.
  2. **국대모드 진입 버튼 상단 배치 (`js/league.js`)**:
     - `checkSeasonChampion()` 진입 시 `season-end-modal` 클래스 부여 및 `modal.scrollTop = 0` 초기화.
     - 트레블 달성 / 리그 우승 / 시즌 종료 3개 케이스 모두에서 `국대 대회 진행하기` 버튼(`onclick="closeChampModal()"`)을 축하 카드 최상단에 배치하고, 종료 문구 내 미변환 `**` 마크다운 텍스트를 `<strong>` 태그로 정리.
     - `closeChampModal()` 및 `closeChampModalAndSkipNational()`에서 `season-end-modal` 클래스 해제.
  3. **PWA 캐시 및 버전 갱신 (`index.html`, `sw.js`)**:
     - `index.html`: `style.css?v=2.6`, `js/league.js?v=6.0` 상향.
     - `sw.js`: `CACHE_NAME = 'fc-star-v495'` 상향.
* **변경 파일**: `css/pack.css`, `js/league.js`, `index.html`, `sw.js`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**:
  - `node --check js/league.js sw.js` Syntax OK.
  - `checkSeasonChampion()` 3개 분기(트레블/우승/비우승)에서 `season-end-modal` 토글 및 `closeChampModal()` 버튼 최상단 위치 검증 PASS.
  - 전체 회귀 테스트 7종(`squad_bench`, `canonical_player_identity`, `cloud_save_throttle`, `achievements_reconciliation`, `position_match_goal_bonus`, `market_mode`, `quiz_subjective`) 100% ALL PASS.
  - `git diff --check` 결함 0건.
* **최종 상태**: 완료 (사용자 확인 및 깃 커밋·푸시 대기)

### 🔄 포메이션 후보(벤치) 5명 배치 시스템 및 후반 자동 전술 교체(안 A) 구현 (2026-11-27)
* **날짜·시간**: 2026-11-27 07:42 (KST)
* **요청 요약**:
  - 클럽 포메이션에 후보 5명(공격 2명 `AM/W/ST`, 수비 2명 `CM/CB/LB/RB`, 골키퍼 1명 `GK`, 슬롯에 역할·포지션 글자 표시)을 포메이션별로 배치할 수 있게 하고, 후반 자동 전술 교체(안 A)가 클럽 경기(리그·FA컵·챔스·도전모드)에 반영되도록 구현 (국대 모드는 추후 적용).
* **수행 내용**:
  1. **후보 5슬롯 UI 및 배치/중복 차단 로직 (`index.html`, `css/squad.css`, `js/squad.js`, `player_data.js`)**:
     - 피치 하단에 교체 선수 벤치(`#squadBenchPanel`) 5슬롯(`SUB_ATK1`, `SUB_ATK2`, `SUB_DEF1`, `SUB_DEF2`, `SUB_GK`) 배치 및 역할명(`공격 1`, `공격 2`, `수비 1`, `수비 2`, `골키퍼`) + 허용 포지션(`AM·W·ST`, `CM·CB·LB·RB`, `GK`) 표기.
     - 역할별 포지션 배치 검증, 선발 11명 + 후보 5명 전체 16인 동일 선수(`isSamePlayer`) 중복 배치 차단, `deduplicateBenchWithSquad()` 자동 정리 추가.
  2. **데이터 저장·동기화 및 카드 해제 연동 (`db.js`, `js/state.js`, `js/auth.js`, `js/market.js`, `js/deck.js`, `app.js`)**:
     - 포메이션별 후보 데이터(`squadBenches` / `squadBench`)의 로컬·Firestore 저장/복원 및 리셋 연동.
     - 카드 방출, 보관함 이동, 어려움 모드 진입 시 후보 슬롯 자동 해제 및 이적시장 `후보` 배지 표기.
  3. **후반 자동 전술 교체 엔진 및 클럽 경기 연동 (`js/match_algorithm.js`, `js/league.js`, `js/cup.js`, `js/acl.js`, `js/friendly.js`)**:
     - `createMatchBenchContext`, `applySecondHalfBenchSubstitution`, `applyKnockoutGkSubstitution` 신설 (원본 `squadFormation` 불변 유지).
     - 후반 `63'`·`82'` 스코어 분기 자동 교체: 동점/열세 시 공격 조커 투입(후반 득점 확률 회당 `+2.5%`, 최대 `+5.0%`), 리드 시 수비 굳히기 투입(상대 득점 확률 회당 `-2.5%`), 후반 `82'` 실점 위기·주전 GK 컨디션 저조·수비 후보 소진 또는 연장/PK 진입 시 GK 후보 투입(상대 득점 확률 `-3.0%`).
     - 교체 투입된 후보의 능력치·이름으로 후반 찬스 계산 및 득점·도움 기록 정상 적립.
  4. **PWA 캐시 갱신 (`index.html`, `sw.js`)**:
     - `index.html` CSS(`style.css?v=2.5`) 및 수정 스크립트 13종 `?v=` 상향, `sw.js` `CACHE_NAME = 'fc-star-v494'` 상향.
* **변경 파일**: `index.html`, `css/squad.css`, `player_data.js`, `db.js`, `app.js`, `sw.js`, `js/state.js`, `js/auth.js`, `js/market.js`, `js/deck.js`, `js/squad.js`, `js/match_algorithm.js`, `js/league.js`, `js/cup.js`, `js/acl.js`, `js/friendly.js`, `tests/squad_bench.test.cjs`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**:
  - 수정된 JS 14종 `node --check` Syntax OK.
  - 신규 단위 테스트 `tests/squad_bench.test.cjs` PASS + 기존 회귀 테스트 6종(`canonical_player_identity`, `cloud_save_throttle`, `achievements_reconciliation`, `position_match_goal_bonus`, `market_mode`, `quiz_subjective`) 100% ALL PASS.
  - `git diff --check` 결함 0건.
* **최종 상태**: 완료 (origin/main 원격 브랜치 푸시 완료)

### ⚽ 신규 선수 '지단' (`zinedine_zidane`, 월드클래스 OVR 94) 등록 및 이미지 WebP 최적화 (2026-11-26)
* **날짜·시간**: 2026-11-26 17:31 (KST)
* **요청 요약**:
  - 신규 선수 '지단' (월드클래스, OVR 94) 추가 및 `player2/지단.jpg` 이미지 WebP 최적화 저장.
* **수행 내용**:
  1. **이미지 WebP 최적화 (`player2/지단.webp`)**:
     - `player2/지단.jpg` (`457x671`, RGB, `32,504 bytes`) $\rightarrow$ `player2/지단.webp` (`327x480`, quality=82, method=6, `21,056 bytes`, **-35.2%**) 변환 후 원본 JPG 정리.
  2. **신규 카드 등록 (`player_data.js`)**:
     - ID: `zinedine_zidane`, 이름: `지단`, 등급: `worldclass`, OVR: `94`, 포지션: `AM`, 국적: `France`, 소속: `FRANCE`, 이미지: `player2/지단.webp`
     - 6대 능력치: `PAC 86, SHO 91, PAS 96, DRI 96, DEF 72, PHY 88` (총합 529)
     - 월드클래스 테마 프리셋 (`primary: "#000a20"`, `secondary: "#4facfe"`, `glow: "#00f2fe"`)
  3. **PWA 캐시 및 CSV 동기화 (`index.html`, `sw.js`, `선수데이터.csv`)**:
     - `index.html`: `player_data.js?v=2.11` 상향.
     - `sw.js`: `CACHE_NAME = 'fc-star-v493'` 상향 (`IMAGE_CACHE_NAME` 유지).
     - `선수데이터.csv`: `convert_js_to_csv.py` 실행으로 119명(120행) 동기화.
* **변경 파일**: `player2/지단.webp`, `player_data.js`, `선수데이터.csv`, `index.html`, `sw.js`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**:
  - `node --check player_data.js sw.js` Syntax OK.
  - `player_data.js` 119개 카드 이미지 경로 전수 실재 검증 PASS.
  - 회귀 테스트 6종(`canonical_player_identity`, `cloud_save_throttle`, `achievements_reconciliation`, `position_match_goal_bonus`, `market_mode`, `quiz_subjective`) 100% ALL PASS.
  - `git diff --check` 결함 0건.
* **최종 상태**: 완료 (origin/main 원격 브랜치 푸시 완료)

### 🛠️ `add-player-card` 스킬에 선수 이미지 WebP 자동 최적화 절차 반영 (2026-11-26)
* **날짜·시간**: 2026-11-26 17:29 (KST)
* **요청 요약**:
  - 앞으로 신규 선수 추가 시 지정한 사진을 WebP로 최적화하여 저장하도록 `add-player-card` 스킬 수정.
* **수행 내용**:
  1. **`.agents/skills/add-player-card/SKILL.md` 개정**:
     - 이미지 최적화 및 저장 원칙(최대 변 `480px`, `WEBP` `quality=82`/`method=6`, 알파 투명도 보존, 검증 후 원본 `.png`/`.jpg` 삭제, `player_data.js`에 `.webp` 경로 등록) 명문화.
     - Step 1에 표준 Python Pillow 최적화 스니펫 추가.
     - `sw.js` `IMAGE_CACHE_NAME` 유지 원칙, 동일 실존 선수 `playerKey`/`recordName` 규칙, 최신 회귀 테스트 6종 검증 절차 현행화.
* **변경 파일**: `.agents/skills/add-player-card/SKILL.md`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**: `git diff --check` 및 스킬 마크다운 구조 점검 예정.
* **최종 상태**: 완료 (사용자 확인 및 깃 커밋·푸시 대기)

### 🛠️ `add-player-card` 스킬에 선수 이미지 WebP 자동 최적화 절차 반영 (2026-11-26)
* **날짜·시간**: 2026-11-26 17:29 (KST)
* **요청 요약**:
  - 앞으로 신규 선수 추가 시 지정한 사진을 WebP로 최적화하여 저장하도록 `add-player-card` 스킬 수정.
* **수행 내용**:
  1. **`.agents/skills/add-player-card/SKILL.md` 개정**:
     - 이미지 최적화 및 저장 원칙(최대 변 `480px`, `WEBP` `quality=82`/`method=6`, 알파 투명도 보존, 검증 후 원본 `.png`/`.jpg` 삭제, `player_data.js`에 `.webp` 경로 등록) 명문화.
     - Step 1에 표준 Python Pillow 최적화 스니펫 추가.
     - `sw.js` `IMAGE_CACHE_NAME` 유지 원칙, 동일 실존 선수 `playerKey`/`recordName` 규칙, 최신 회귀 테스트 6종 검증 절차 현행화.
* **변경 파일**: `.agents/skills/add-player-card/SKILL.md`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**: `git diff --check` 및 스킬 마크다운 구조 점검 예정.
* **최종 상태**: 완료 (사용자 확인 및 깃 커밋·푸시 대기)

### 🖼️ 슈퍼 음바페(`super_mbappe`) 카드 이미지 최적화 및 교체 (2026-11-26)
* **날짜·시간**: 2026-11-26 17:27 (KST)
* **요청 요약**:
  - `player2/S음바페.png` 이미지를 최적화한 뒤 슈퍼 음바페(`super_mbappe`) 카드 이미지로 교체.
* **수행 내용**:
  1. **이미지 WebP 최적화 및 원본 교체 (`player2/S음바페.webp`)**:
     - `player2/S음바페.png` (`555x832`, RGBA, `867,454 bytes`) $\rightarrow$ 최대 변 480px(`320x480`), WebP(quality=82, method=6, 알파 투명도 유지) **`player2/S음바페.webp`** (`30,444 bytes`, **-96.5% 용량 절감**)로 변환 후 원본 PNG 제거.
  2. **데이터·CSV·캐시 동기화 (`player_data.js`, `선수데이터.csv`, `index.html`, `sw.js`)**:
     - `player_data.js`: `super_mbappe.image`를 `"player2/S음바페.webp"`로 변경 (신규 파일명으로 영구 이미지 캐시 충돌 없이 즉시 반영).
     - `선수데이터.csv`: `convert_js_to_csv.py` 실행으로 118명(119행) 동기화.
     - `index.html`: `player_data.js?v=2.10` 상향.
     - `sw.js`: `CACHE_NAME = 'fc-star-v492'` 상향 (`IMAGE_CACHE_NAME = 'fc-star-images-v1'` 유지).
* **변경 파일**: `player2/S음바페.webp`, `player_data.js`, `선수데이터.csv`, `index.html`, `sw.js`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**:
  - `node --check player_data.js sw.js` Syntax OK.
  - `player_data.js` 118개 카드 이미지 경로 전수 실재 검증 PASS.
  - 회귀 테스트 6종(`canonical_player_identity`, `cloud_save_throttle`, `achievements_reconciliation`, `position_match_goal_bonus`, `market_mode`, `quiz_subjective`) 100% ALL PASS.
  - `git diff --check` 결함 0건.
* **최종 상태**: 완료 (사용자 확인 및 깃 커밋·푸시 대기)

### ⭐ 명예의 전당 클럽 통산 누적 도움 랭킹(Top 3) 출력 추가 (2026-11-26)
* **날짜·시간**: 2026-11-26 08:30 (KST)
* **요청 요약**:
  - 명예의 전당의 클럽 통산 누적 성적 대시보드에 클럽 통산 누적 도움 기록도 함께 출력되도록 구현.
* **수행 내용**:
  1. **동일 선수 통합 도움 병합 헬퍼 추가 (`player_data.js`)**:
     - `mergePlayerAssistsMap()` 신설로 타 클래스 동일 선수의 통산 도움 기록 자동 합산 지원.
  2. **통산 도움 상태 초기화·저장·복원 연동 (`db.js`, `js/state.js`, `js/auth.js`)**:
     - `careerStats` 및 `careerStatsHard`의 기본·리셋·저장·로드 스키마에 `playerAssists: {}` 추가 및 로드 시 `mergePlayerAssistsMap()` 적용.
  3. **리그·컵·챔스 도움 누적 및 명예의 전당 대시보드 UI 출력 (`js/league.js`, `js/cup.js`, `js/acl.js`)**:
     - `js/league.js`: `recordSeasonProgressToFame()`에서 시즌 종료/이적 시 우리 팀 선수 도움을 `activeCareer.playerAssists`에 통합 키·기록명으로 누적하고, `renderCareerStatsSub()`에 **클럽 통산 도움 랭킹 (Top 3)** 카드 추가(일반/어려움 모드 지원).
     - `js/cup.js`, `js/acl.js`: FA컵·챔스 득점 이벤트의 어시스트를 `isHardMode`에 맞춰 `careerStats` / `careerStatsHard`의 `playerAssists`에 실시간 누적.
  4. **PWA 캐시 및 스크립트 버전 상향 (`index.html`, `sw.js`)**:
     - `index.html`: 수정된 7개 스크립트 `?v=` 상향 (`player_data.js?v=2.09`, `js/league.js?v=5.7` 등).
     - `sw.js`: `CACHE_NAME = 'fc-star-v490'` 상향.
* **변경 파일**: `player_data.js`, `db.js`, `js/state.js`, `js/auth.js`, `js/league.js`, `js/cup.js`, `js/acl.js`, `index.html`, `sw.js`, `tests/canonical_player_identity.test.cjs`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**:
  - 수정된 JS 8종 `node --check` Syntax OK.
  - `tests/canonical_player_identity.test.cjs`(리그/컵/챔스 통산 도움 누적, 동일 선수 합산, 명예의 전당 대시보드 HTML 렌더링 검증 포함) + 기존 회귀 테스트 5종 100% ALL PASS.
  - `git diff --check` 결함 0건.
* **최종 상태**: 완료 (origin/main 원격 브랜치 푸시 완료)

### 🔗 동일 선수 타 클래스 통합 식별(기록 유지) 및 라인업 중복 배치 차단 (2026-11-26)
* **날짜·시간**: 2026-11-26 08:23 (KST)
* **요청 요약**:
  - 전설/월드클래스/슈퍼 등 동일 선수의 여러 클래스 카드가 혼재된 환경에서 득점·도움·통산·업적 기록이 끊기지 않고 통합 유지되도록 처리(방식 A: 카드 표시명 유지 + 내부 통합 키/기록명 적용)하고, 클럽·국대 라인업에서 동일 선수를 중복 배치할 수 없도록 차단(기존 세이브 중복 배치는 최고 OVR 1장만 유지하고 자동 정리).
* **수행 내용**:
  1. **선수 통합 식별 메타데이터 및 공통 헬퍼 구축 (`player_data.js`)**:
     - 중복 실존 선수 12개 그룹 25장(손흥민, 리오넬 메시, 음바페, 기성용, 김승규, 이동국, 김진규, 나상호, 네이마르, 미토마, 이재성, 황인범) 및 향후 대비 슈퍼 카드 2장(`super_maradona`, `super_kaka`)에 `playerKey`·`recordName` 부여.
     - 카드 UI 표시명(`name`)과 기존 세이브 호환 키(`id`)는 원형 유지.
     - `getCanonicalPlayerId`, `getCanonicalPlayerName`, `isSamePlayer`, `deduplicateSquadByPlayer`, `mergePlayerGoalsMap`, `mergeLeaguePlayerStatsMap`, `mergeNameCountMap`, `mergeTournamentStatArray` 구현.
  2. **득점·도움·통산·업적 기록 통합 및 레거시 마이그레이션**:
     - `js/league.js`: `registerGoal`/`registerAssist`, `renderLeagueStats`, `initLeague`, `recordSeasonProgressToFame`, `renderCareerStatsSub`에서 유저 선수 기록을 통합 키/기록명으로 누적·병합.
     - `js/cup.js`, `js/acl.js`: 컵/챔스 득점·도움 랭킹 및 `careerStats.playerGoals` 실시간 적립을 통합 키/기록명으로 정규화 및 병합.
     - `js/national.js`, `js/national_hof.js`: 국대 득점·도움 기록 및 명예의 전당 통산 기록 통합·정규화.
     - `js/achievements.js`: `getTopPlayerCareerGoals()`에서 타 클래스 득점을 합산하여 300/500/1000골 업적 판정에 반영.
     - `js/state.js`, `js/auth.js`: 로컬/클라우드 로드 시 기존 분할 득점 기록 및 중복 포메이션 자동 마이그레이션.
  3. **클럽·국대 라인업 동일 선수 중복 배치 차단 및 자동 정리 (`js/squad.js`, `js/national_squad.js`)**:
     - 다른 슬롯에 동일 선수가 이미 배치된 경우 드로어 UI에서 `동일 선수 다른 자리에 배치됨` / `선택 불가` 표시 및 배치 함수 하드 가드 적용.
     - 동일 슬롯 내 업그레이드/클래스 변경(`교체`)은 정상 허용.
     - 기존 세이브에 동일 선수가 2자리 이상 배치된 경우 로드/렌더링 시 최고 OVR 카드 1장만 남기고 하위 카드 슬롯 자동 해제.
  4. **PWA 캐시 및 데이터 동기화 (`index.html`, `sw.js`, `선수데이터.csv`)**:
     - `index.html`: 수정된 11개 스크립트 `?v=` 캐시 버스팅 버전 상향.
     - `sw.js`: `CACHE_NAME = 'fc-star-v489'` 상향 (`IMAGE_CACHE_NAME` 유지).
     - `선수데이터.csv`: `convert_js_to_csv.py` 실행으로 118명(119행) 동기화.
* **변경 파일**: `player_data.js`, `js/state.js`, `js/auth.js`, `js/squad.js`, `js/national_squad.js`, `js/league.js`, `js/cup.js`, `js/acl.js`, `js/national.js`, `js/national_hof.js`, `js/achievements.js`, `index.html`, `sw.js`, `선수데이터.csv`, `tests/canonical_player_identity.test.cjs`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**:
  - 수정된 JS 12종 `node --check` Syntax OK.
  - 신규 단위/통합 테스트 `tests/canonical_player_identity.test.cjs` PASS (12그룹 매핑, 리그/컵/아챔/국대/업적 기록 통합, 클럽/국대 중복 배치 차단, 동일 슬롯 교체 허용, 레거시 세이브 최고 OVR 기준 자동 정리 검증).
  - 기존 회귀 테스트 5종(`cloud_save_throttle`, `achievements_reconciliation`, `position_match_goal_bonus`, `market_mode`, `quiz_subjective`) 100% ALL PASS.
  - `선수데이터.csv` 118명(119행) 정상 변환, `git diff --check` 결함 0건.
* **최종 상태**: 완료 (사용자 확인 및 깃 커밋·푸시 대기)

### ⚡ 'S카카' 슈퍼(Super) 선수 카드 오버롤(OVR 95) 수정 및 DB/CSV 동기화 (2026-11-26)
* **날짜·시간**: 2026-11-26 07:39 (KST)
* **요청 요약**:
  - '카카 오버롤 95로 수정' 요청에 따른 `super_kaka` OVR 95 상향 및 세부 스탯 밸런싱, PWA 캐시 갱신, CSV 동기화.
* **수행 내용**:
  1. **카드 데이터 수정 (`player_data.js`)**:
     - `super_kaka` (S카카, `super`, `AM`, `AC MILAN`, `player2/카카.webp`):
       - OVR(rating): `94` $\rightarrow$ **`95`**
       - 6대 능력치 밸런싱: `PAC 95, SHO 93, PAS 94, DRI 96, DEF 49, PHY 82` (전 스탯 +1 상향, 총합 509)
  2. **PWA 캐시 및 브라우저 스크립트 버전 상향**:
     - `index.html`: `player_data.js?v=2.07` 상향.
     - `sw.js`: `CACHE_NAME = 'fc-star-v488'` 상향.
  3. **`선수데이터.csv` 자동 동기화**:
     - `convert_js_to_csv.py` 실행으로 118명(119행) 동기화 완료.
* **변경 파일**: `player_data.js`, `index.html`, `sw.js`, `선수데이터.csv`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**:
  - `node --check player_data.js sw.js` Syntax OK.
  - `player_data.js` / `index.html` / `sw.js` / `선수데이터.csv` (119행) OVR 95 및 6대 스탯 일치 검증 PASS.
  - 회귀 테스트 5종(`cloud_save_throttle`, `achievements_reconciliation`, `position_match_goal_bonus`, `market_mode`, `quiz_subjective`) 100% ALL PASS.
  - `git diff --check` 결함 0건.
* **최종 상태**: 완료 (사용자 확인 및 깃 커밋·푸시 대기)

### 🔐 리그 페이지 라운드 숫자 클릭 시 비밀번호 인증 `checkSeasonChampion()` 실행 연동 (2026-11-23)
* **날짜·시간**: 2026-11-23 20:10 (KST)
* **요청 요약**:
  - 리그 페이지의 라운드 숫자를 클릭하면 비밀번호 입력 검증 후 `checkSeasonChampion()`이 실행되도록 기능 추가.
* **수행 내용**:
  1. **라운드 숫자 클릭 핸들러 연결 (`index.html`, `js/league.js`)**:
     - `#matchRoundVal` 요소에 `onclick="promptCheckSeasonChampion()"` 및 클릭/터치 영역 보정(`cursor: pointer; display: inline-block; padding: 2px 4px;`) 적용.
     - `updateMatchPreviewBoard()`에서 `matchRoundContainerEl.innerHTML` 재렌더링 시에도 동일 핸들러가 유지되도록 동기화.
  2. **비밀번호 검증 래퍼 함수 구현 (`js/league.js`)**:
     - `promptCheckSeasonChampion()` 추가: `prompt()`로 비밀번호를 입력받아 일치할 때만 `checkSeasonChampion()` 실행, 취소 시 종료, 불일치 시 오류 토스트(`showToast`) 출력.
  3. **PWA 캐시 및 스크립트 버전 상향**:
     - `index.html`: `js/league.js?v=5.5` 상향.
     - `sw.js`: `CACHE_NAME = 'fc-star-v487'` 상향.
* **변경 파일**: `index.html`, `js/league.js`, `sw.js`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**:
  - `node --check js/league.js sw.js` Syntax OK 및 `vm` 기반 `promptCheckSeasonChampion()` 시나리오(취소/오류/정답) 검증 통과.
  - 기존 회귀 테스트 5종(`cloud_save_throttle`, `achievements_reconciliation`, `position_match_goal_bonus`, `market_mode`, `quiz_subjective`) 100% PASS.
  - `git diff --check` 결함 0건.
* **최종 상태**: 완료 (사용자 확인 및 깃 커밋·푸시 대기)
* **최종 상태**: 완료 (origin/main 원격 브랜치 푸시 완료)

### 🗑️ Firebase Firestore 유저 데이터(`id: vc`) 영구 삭제 (2026-11-18)
* **날짜·시간**: 2026-11-18 22:38 (KST)
* **요청 요약**:
  - Firebase Firestore `fc_star_users` 컬렉션에서 `vc` 계정 문서 영구 삭제 요청 및 승인 후 처리.
* **수행 내용**:
  1. **사전 조회 및 사용자 동의 확보 (`accidental-data-loss-prevention`)**:
     - 삭제 전 `fc_star_users/vc` 요약 상태(Lv. 48, 22 FP, 보유 카드 82장, 최종 업데이트 `2026-11-18T11:13:49.923Z`, 실시간 방 `fc_star_rooms` 미포함) 확인 후 영향도 설명 및 사용자 명시적 삭제 승인('삭제 진행') 획득.
  2. **원격 Firestore 문서 삭제**:
     - Firestore REST API `DELETE` 호출을 통해 `fc_star_users/vc` 영구 삭제 실행 (HTTP `200 OK`).
* **변경 파일 / 리소스**:
  - 원격 Firestore 리소스: `projects/my-family-ab699/databases/(default)/documents/fc_star_users/vc` (삭제 완료)
  - 로컬 기록 파일: `.agents/progress.md`, `.agents/log.md`
* **검증 결과**:
  - 삭제 직후 동일 경로 `GET` 재조회 시 HTTP `404 NOT_FOUND` 확인 완료.
* **최종 상태**: 완료

### 📉 모바일 데이터 절감 최적화 (이미지 93.8% 경량화, `sw.js` Cache-First/캐시 분리, Lazy Loading) (2026-11-18)
* **날짜·시간**: 2026-11-18 22:04 (KST)
* **요청 요약**:
  - 하루 1시간 사용 시 100MB 이상 소모되는 원인 진단 후, 사용자 지시('4번 제외하고 진행')에 따라 1~3번 최적화 일괄 구현.
* **수행 내용**:
  1. **선수·구단 이미지 일괄 경량화 (`player/`, `player2/`, `img/`, `player_data.js`, `js/friendly.js`, `선수데이터.csv`)**:
     - `scratch/optimize_images.py`를 통해 `player_data.js` 참조 선수 이미지 111종(118건)을 최대 변 480px WebP(RGBA 투명도 보존, quality=82, method=6)로 일괄 최적화하고 변환 완료된 기존 PNG/JPG 78개 원본 정리.
     - 선수 이미지 총 용량: `42.71 MB` $\rightarrow$ **`2.66 MB`** (`40.05 MB` 절감, **-93.8%**; 예: `헤리케인.png` 2,290.3 KB $\rightarrow$ `헤리케인.webp` 19.5 KB).
     - `img/` 엠블럼 PNG 44개(최대 변 160px, optimize=True) 경량화: `2.49 MB` $\rightarrow$ **`1.63 MB`** (`881.5 KB` 절감).
     - `player_data.js`, `js/friendly.js` 폴백 2곳(`슈퍼 메시.webp`), `선수데이터.csv`(119행) 동기화 완료.
  2. **서비스 워커 캐시 아키텍처 개선 (`sw.js`)**:
     - 앱 코드 캐시(`CACHE_NAME = 'fc-star-v486'`)와 이미지 전용 영구 캐시(`IMAGE_CACHE_NAME = 'fc-star-images-v1'`) 분리.
     - `activate` 시 `IMAGE_CACHE_NAME` 보존으로 코드 업데이트 후에도 기존 이미지 재다운로드 방지.
     - 이미지 및 `?v=` 버전 쿼리 정적 JS/CSS는 **`Cache-First`**(오프라인 `ignoreSearch` 폴백 포함), HTML·기타 동적 요청은 `Network-First`로 전략 분리.
  3. **지연 로딩(`loading="lazy" decoding="async"`) 및 스크립트 버전 상향**:
     - `js/card.js`, `js/deck.js`, `js/market.js`, `js/squad.js`, `js/friend.js`, `js/friendly.js`, `js/national.js`, `js/national_squad.js`, `js/national_hof.js`, `js/league.js`, `index.html`(숨김 탭/모달) 이미지 태그 일괄 적용.
     - `index.html`: 수정된 11개 스크립트 `?v=` 버전 상향 (`player_data.js?v=2.06` 등).
* **검증 결과**:
  - `scratch/verify_data_optimization.py`: 118건 이미지 실재 및 2.66MB 용량, `sw.js` Cache-First/이중 캐시, `loading="lazy"`, `index.html` 버전, `선수데이터.csv` 119행, 12개 JS 파일 `node --check`, 회귀 테스트 5종(`cloud_save_throttle`, `achievements_reconciliation`, `position_match_goal_bonus`, `market_mode`, `quiz_subjective`) **100% ALL PASS**.
  - 대표 변환 WebP 이미지(`헤리케인.webp`, `김승규.webp`, `카카.webp`) 알파 투명도 및 화질 육안 검증 완료.
  - `git diff --check` 결함 0건.
* **변경 파일**: `player/`, `player2/`, `img/`, `player_data.js`, `선수데이터.csv`, `sw.js`, `index.html`, `js/card.js`, `js/deck.js`, `js/market.js`, `js/squad.js`, `js/friend.js`, `js/friendly.js`, `js/national.js`, `js/national_squad.js`, `js/national_hof.js`, `js/league.js`, `.agents/progress.md`, `.agents/log.md`, `scratch/optimize_images.py`, `scratch/verify_data_optimization.py`
* **최종 상태**: 완료 (origin/main 원격 브랜치 푸시 완료)

### ⚡ 'S카카' 슈퍼(Super) 등급 선수 카드 등록 (오버롤 94, AM) 및 DB/CSV 동기화 (2026-11-17)
* **날짜·시간**: 2026-11-17 20:10 (KST)
* **요청 요약**:
  - 'S카카 추가. 오버롤 94' 요청에 따른 신규 슈퍼 등급 선수 카드 등록 및 DB/CSV/PWA 캐시 동기화.
* **수행 내용**:
  1. **신규 카드 등록 (`player_data.js`)**:
     - `super_kaka` 카드 객체 신규 추가:
       - 이름: `S카카`
       - 등급: `super` (슈퍼)
       - OVR(rating): `94`
       - 포지션(position): `AM` (공격형 미드필더)
       - 국적(nation): `Brazil` (국기: `https://flagcdn.com/w40/br.png`)
       - 소속 클럽(club): `AC MILAN`
       - 이미지(image): `player2/카카.png` (파일 실재 확인 완료: 221,415 bytes, AC 밀란 유니폼)
       - 6대 능력치: `PAC 94, SHO 92, PAS 93, DRI 95, DEF 48, PHY 81` (총합 503, 평균 83.83 — OVR 94 슈퍼 공격형 미드필더 최적 밸런싱)
       - 테마: 슈퍼 오로라 네온 프리셋 (`primary: "#14002e"`, `secondary: "#ff007f"`, `glow: "#00f2fe"`)
       - 설명: "산 시로의 하얀 펠레이자 2007 발롱도르를 거머쥔 AC 밀란의 영원한 황태자, 슈퍼 카카(S카카)입니다. 수비진을 단숨에 허무는 폭발적인 고속 드리블과 치명적인 킬패스, 대지를 가르는 강력한 중거리 슈팅으로 그라운드를 지배하는 궁극의 공격형 미드필더입니다."
  2. **PWA 캐시 및 브라우저 스크립트 버전 상향**:
     - `index.html`: `player_data.js?v=2.05` 쿼리 파라미터 버전 상향.
     - `sw.js`: PWA 서비스 워커 `CACHE_NAME = 'fc-star-v485'` 상향.
  3. **`선수데이터.csv` 엑셀 시트 자동 동기화**:
     - `convert_js_to_csv.py`를 통해 총 118명 선수 데이터(119행) 자동 추출 및 동기화 완료.
  4. **무결성 검증**:
     - `scratch/verify_kaka.py`:
       - `player_data.js` 내 `super_kaka` 객체 정밀 검증 PASS.
       - 이미지 실재(`player2/카카.png`) 확인 완료.
       - `index.html` 및 `sw.js` 캐시 버전 일치 검증 PASS.
       - `선수데이터.csv` 119행 및 세부 스탯 6종 100% 일치 확인.
       - Node.js 구문 검사(`node --check player_data.js sw.js`) Syntax OK.
       - 전체 회귀 테스트 5종(`cloud_save_throttle`, `achievements_reconciliation`, `position_match_goal_bonus`, `market_mode`, `quiz_subjective`) 100% ALL PASS.
       - `git diff --check`: 포맷 및 공백 결함 0건.
* **변경 파일**: `player_data.js`, `index.html`, `sw.js`, `선수데이터.csv`, `.agents/progress.md`, `.agents/log.md`, `scratch/verify_kaka.py`
* **최종 상태**: 완료 (origin/main 원격 브랜치 푸시 완료)

### 🖼️ '음바페' 선수 카드 최적화 이미지 갱신 및 Git 푸시 (2026-11-12)
* **날짜·시간**: 2026-11-12 18:38 (KST)
* **요청 요약**:
  - 음바페 선수 카드 이미지(`player2/음바페.png`) 최신화 및 원격 `main` 브랜치 Git 푸시.
* **수행 내용**:
  1. **이미지 자산 갱신 및 무결성 검증**:
     - `player2/음바페.png` 파일 무결성 및 규격 확인 완료 (PNG 362x400, 192,915 bytes).
  2. **Git 커밋 및 배포**:
     - 변경 파일 스테이징 및 커밋 생성.
     - GitHub 원격 `origin/main` 브랜치 푸시 완료.
* **변경 파일**:
  - `player2/음바페.png`
  - `.agents/progress.md`
  - `.agents/log.md`
* **검증 결과**:
  - 이미지 규격 및 포맷 정상 (PIL Image: PNG 362x400).
  - Git 작업 트리 무결성 및 origin/main 동기화 완료.
* **최종 상태**:
  - 원격 배포 완료 (origin/main).

---

### 🇫🇷 '음바페' 전설(Legend) 선수 카드 오버롤(OVR 92) 수정 및 DB/CSV 동기화 (2026-11-08)
* **날짜·시간**: 2026-11-08 08:42 (KST)
* **요청 요약**:
  - 음바페 전설 카드 오버롤 92 수정 및 스탯 밸런싱, PWA 캐시 갱신, CSV 동기화.
* **수행 내용**:
  1. **카드 데이터 수정 (`player_data.js`)**:
     - `mbappe` 전설 카드 객체 수정:
       - 이름: `음바페`
       - 등급: `legend` (전설)
       - OVR(rating): `91` $\rightarrow$ **`92`**
       - 포지션(position): `ST` (스트라이커)
       - 국적(nation): `France` (국기: `https://flagcdn.com/w40/fr.png`)
       - 소속 클럽(club): `REAL MADRID`
       - 이미지(image): `player2/음바페.png` (파일 실재 확인 완료)
       - 6대 능력치 최적 밸런싱:
         - 속도 (PAC): `95` $\rightarrow$ **`96`**
         - 슈팅 (SHO): `90` $\rightarrow$ **`92`**
         - 패스 (PAS): `80` $\rightarrow$ **`81`**
         - 드리블 (DRI): `92` $\rightarrow$ **`93`**
         - 수비 (DEF): `36` $\rightarrow$ **`37`**
         - 피지컬 (PHY): `78` $\rightarrow$ **`79`**
         - 총합: `477` (평균 79.5, OVR 94의 `super_mbappe`와 완벽한 정합성을 이루는 92 OVR 레전드 최적 밸런싱)
       - 테마: 골드/블랙 레전드 프리셋 (`primary: "#000000"`, `secondary: "#c39e5c"`, `glow: "#ffd700"`)
  2. **PWA 캐시 및 브라우저 스크립트 버전 상향**:
     - `index.html`: `player_data.js?v=2.04` 쿼리 파라미터 버전 상향.
     - `sw.js`: PWA 서비스 워커 `CACHE_NAME = 'fc-star-v484'` 상향.
  3. **`선수데이터.csv` 엑셀 시트 자동 동기화**:
     - `convert_js_to_csv.py`를 통해 총 117명 선수 데이터(118행) 자동 추출 및 동기화 완료.
  4. **무결성 검증**:
     - `scratch/verify_mbappe.py`:
       - `player_data.js` 내 음바페 객체 정밀 검증 PASS.
       - 이미지 실재(`player2/음바페.png`) 확인 완료.
       - `index.html` 및 `sw.js` 캐시 버전 일치 검증 PASS.
       - `선수데이터.csv` 118행 및 세부 스탯 6종 100% 일치 확인.
       - Node.js 구문 검사(`node --check player_data.js sw.js`) Syntax OK.
       - 전체 회귀 테스트 5종(`cloud_save_throttle`, `achievements_reconciliation`, `position_match_goal_bonus`, `market_mode`, `quiz_subjective`) 100% ALL PASS.
       - `git diff --check`: 포맷 및 공백 결함 0건.
* **변경 파일**: `player_data.js`, `index.html`, `sw.js`, `선수데이터.csv`, `.agents/progress.md`, `.agents/log.md`, `scratch/verify_mbappe.py`
* **최종 상태**: 완료 (origin/main 원격 브랜치 푸시 완료)

### 🇪🇸 '쿠쿠렐라' 전설(Legend) 등급 선수 카드 생성 (오버롤 92, LB) 및 DB/CSV 동기화 (2026-11-01)
* **날짜·시간**: 2026-11-01 09:45 (KST)
* **요청 요약**:
  - '쿠쿠렐라 전설 등급 오버롤 92.' 요청에 따른 신규 선수 카드 등록 및 DB/CSV/PWA 캐시 동기화.
* **수행 내용**:
  1. **신규 카드 등록 (`player_data.js`)**:
     - `cucurella` 카드 객체 신규 추가:
       - 이름: `쿠쿠렐라`
       - 등급: `legend` (전설)
       - OVR(rating): `92`
       - 포지션(position): `LB` (표준 9대 포지션 준수)
       - 국적(nation): `Spain` (국기: `https://flagcdn.com/w40/es.png`)
       - 소속 클럽(club): `CHELSEA`
       - 이미지(image): `player2/쿠쿠렐라.jpg` (파일 실재 확인 완료: 83,677 bytes)
       - 6대 능력치: `PAC 90, SHO 72, PAS 88, DRI 89, DEF 92, PHY 89` (총합 520, 평균 86.67로 92 OVR 레전드 풀백 최적 밸런싱)
       - 테마: 골드/블랙 레전드 프리셋 (`primary: "#000000"`, `secondary: "#c39e5c"`, `glow: "#ffd700"`)
       - 설명: "스페인 무적함대의 유로 2024 우승을 이끈 핵심 레프트백이자 첼시 FC의 특급 수호신, 마르크 쿠쿠렐라입니다. 지칠 줄 모르는 폭발적인 활동량과 악착같은 대인 마크, 날카로운 태클과 번뜩이는 오버래핑 크로스로 왼쪽 측면 공수를 완벽하게 장악하는 전설적인 풀백입니다."
  2. **PWA 캐시 및 브라우저 스크립트 버전 상향**:
     - `index.html`: `player_data.js?v=2.03` 쿼리 파라미터 버전 상향.
     - `sw.js`: PWA 서비스 워커 `CACHE_NAME = 'fc-star-v483'` 상향.
  3. **`선수데이터.csv` 엑셀 시트 자동 동기화**:
     - `convert_js_to_csv.py`를 통해 총 117명 선수 데이터(118행) 자동 추출 및 동기화 완료.
  4. **무결성 검증**:
     - `scratch/verify_cucurella.py`:
       - `player_data.js` 내 쿠쿠렐라 객체 정밀 검증 PASS.
       - 이미지 실재(`player2/쿠쿠렐라.jpg`) 확인 완료.
       - `index.html` 및 `sw.js` 캐시 버전 일치 검증 PASS.
       - `선수데이터.csv` 118행 및 세부 스탯 6종 100% 일치 확인.
       - Node.js 구문 검사(`node --check player_data.js sw.js`) Syntax OK.
       - 전체 회귀 테스트 5종(`cloud_save_throttle`, `achievements_reconciliation`, `position_match_goal_bonus`, `market_mode`, `quiz_subjective`) 100% ALL PASS.
       - `git diff --check`: 포맷 및 공백 결함 0건.
* **변경 파일**: `player_data.js`, `index.html`, `sw.js`, `선수데이터.csv`, `.agents/progress.md`, `.agents/log.md`, `scratch/verify_cucurella.py`
* **최종 상태**: 완료 (origin/main 원격 브랜치 푸시 완료)

### 🏆 리그앙(Ligue 1) 챔피언스리그(UCL) 및 쿠프 드 프랑스 상대팀 득점자 매핑([상대 공격수] 출력) 결함 수정 (2026-10-30)
* **날짜·시간**: 2026-10-30 18:30 (KST)
* **요청 요약**:
  - 리그1에서 챔스와 컵에서 경기 진행 시 문자중계 상대방 득점 상황에서 `[상대공격수]`로 표시되는 결함 수정.
* **수행 내용**:
  1. **원인 규명**:
     - 챔피언스리그(UCL): `determineOpponentScorerAndAssister`가 활성 리그인 리그앙 프리셋(`OTHER_TEAMS_PLAYERS_PRESET_LIGUE1`)만 조회하고 유럽 명문 구단 프리셋(`getActiveAclPlayersPreset`, `UCL_PLAYERS_PRESET_EPL`)을 탐색하지 않아 레알 마드리드, 바이에른 뮌헨, 바르셀로나, 리버풀 등의 스타 선수를 찾지 못하고 `상대 공격수`로 fallback.
     - `getActiveAclPlayersPreset()`에서 프랑스/영국 모드일 때 유럽 명문 클럽과 국내 진출 클럽(리그앙 3개 구단 등)이 통합 반환되지 않던 문제.
     - 쿠프 드 프랑스(Cup): `initCup()` 내 `expectedUserTeamId` 검증이 누락되어, 기존 타 리그(K리그/EPL) 세이브 데이터가 남아있을 경우 타 리그 팀이 대진에 유지되어 매핑 불일치 발생.
  2. **핵심 알고리즘 및 상태 보강 (`js/match_algorithm.js`, `js/acl.js`, `js/cup.js`, `js/league.js`)**:
     - `determineOpponentScorerAndAssister(opponentTeamId)` 전면 개편:
       1) 활성 리그 프리셋(`getActiveLeagueConfig().playersPreset`)
       2) 챔스 프리셋(`getActiveAclPlayersPreset()`)
       3) UCL 유럽 명문 구단 직접 프리셋(`UCL_PLAYERS_PRESET_EPL`)
       4) 컵대회 전용 프리셋(`getActiveCupPlayersPreset()`)
       5) 타 리그 전체 프리셋(`OTHER_TEAMS_PLAYERS_PRESET_LIGUE1`, `_EPL`, `_JLEAGUE`, `_PRESET`) 순으로 전수 교차 탐색하여 어떤 대회/상대팀이라도 실존 스타 선수를 100% 매핑하도록 개선. 문자열 및 객체 ID 안전 정규화 적용.
     - `getActiveAclPlayersPreset()`: 리그앙/EPL 국내 진출 구단 선수와 유럽 12대 명문 구단 선수를 함께 병합 반환.
     - `initCup()`: `expectedUserTeamId` 검증 로직 추가 (활성 리그의 유저팀이 포함되어 있지 않으면 `resetCupStateData()`로 자동 재구성).
     - PK 실점 코멘터리 및 즉시 시뮬레이션에서 generic fallback(`[상대 공격수]`) 가드 보강.
     - `transferToLeague()`: 리그 이동 시 `resetCupStateData()` 및 `resetAclStateData()` 호출 추가.
  3. **PWA 캐시 및 브라우저 버전 상향**:
     - `index.html`: `js/match_algorithm.js?v=4.0`, `js/league.js?v=5.3`, `js/cup.js?v=3.6`, `js/acl.js?v=4.0` 상향.
     - `sw.js`: PWA 서비스 워커 `CACHE_NAME = 'fc-star-v481'` 상향.
  4. **무결성 검증**:
     - `scratch/verify_ligue1_ucl_cup_scorer.py`: JS 파일 괄호/구문 무결성, UCL 유럽 12개 구단, Cup 15개 구단, 리그앙 17개 구단 득점자 매핑, `initCup` 검증 가드, `transferToLeague` 리셋, HTML/SW 캐시 버전 일치 100% 통과.
     - `git diff --check`: 포맷 및 공백 결함 0건.
* **최종 상태**: 완료 (GitHub 원격 main 푸시 대기/완료)

### 🇧🇷 네이마르 월드클래스(Worldclass) 선수 카드 등록, 오버롤 93 수정 및 깃 푸시 (2026-10-30)
* **날짜·시간**: 2026-10-30 17:43 (KST)
* **요청 요약**:
  - 네이마르 선수 카드 오버롤 93 월드클래스 등급으로 수정 및 원격 브랜치 깃 푸시 진행.
* **수행 내용**:
  1. **카드 데이터 등록 (`player_data.js`)**:
     - `neymar_W`: OVR 93, 이름 `네이마르`, 포지션 `LW` (좌측 윙어/포워드), 국적 `Brazil`, 국기 `https://flagcdn.com/w40/br.png`, 클럽 `PARIS SAINT-GERMAIN`, 등급 `worldclass`.
     - 6대 핵심 스탯: PAC 94, SHO 91, PAS 89, DRI 95, DEF 40, PHY 72 (폭발적인 스피드, 독보적인 삼바 드리블, 정교한 감아차기 피니싱과 창의적 킬패스 반영).
     - 비주얼 테마: primary `#000a20`, secondary `#4facfe`, glow `#00f2fe` (월드클래스 시그니처 딥사파이어 & 아쿠아 글로우 테마).
     - 이미지: `player2/네이마르.png` (기존 에셋 실재 확인 및 매핑).
     - 설명: "화려한 삼바 리듬과 마법 같은 볼 컨트롤로 전 세계를 매료시킨 월드클래스 판타지스타, 네이마르 주니오르입니다. 번개 같은 순간 가속과 예측 불가능한 현란한 드리블, 수비 라인을 단숨에 허무는 치명적인 킬패스와 감각적인 피니싱으로 피치 위에서 찬란한 예술을 완성하는 축구 스타입니다."
  2. **PWA 캐시 및 브라우저 버전 상향**:
     - `index.html`: `player_data.js?v=2.02` 상향.
     - `sw.js`: PWA 서비스 워커 `CACHE_NAME = 'fc-star-v480'` 상향.
  3. **엑셀 시트 동기화 (`선수데이터.csv`)**:
     - `convert_js_to_csv.py` 스크립트를 통한 116명 선수 데이터 자동 변환 (헤더 포함 117행 동기화 완료).
  4. **무결성 검증**:
     - `scratch/verify_neymar.py`: `neymar_W` 객체 스펙, 이미지 실재 여부, HTML/SW 버전, CSV 117행 및 6대 스탯 100% 일치 확인.
     - Node.js 구문 검사(`node --check player_data.js sw.js`): Syntax OK 100% PASS.
     - 회귀 테스트 5종(`cloud_save_throttle`, `achievements_reconciliation`, `position_match_goal_bonus`, `market_mode`, `quiz_subjective`): 100% PASS.
     - `git diff --check`: 포맷 및 공백 결함 0건.
* **최종 상태**: 완료 (GitHub 원격 main 푸시 완료)


### 🦈 페란 토레스 월드클래스(Worldclass) 카드 등록, PAC 93 상향 및 깃 푸시 (2026-10-27)
* **날짜·시간**: 2026-10-27 17:06 (KST)
* **요청 요약**:
  - 페란 토레스(Ferran Torres) 월드클래스 등급, 오버롤 93 선수 카드 생성 및 속도(PAC) 93 수정 후 깃 푸시.
* **수행 내용**:
  1. **카드 데이터 등록 및 스탯 조정 (`player_data.js`)**:
     - `ferran_torres`: OVR 93, 포지션 `LW` (좌측 윙어/포워드), 국적 `Spain`, 국기 `https://flagcdn.com/w40/es.png`, 클럽 `FC BARCELONA`, 등급 `worldclass`.
     - 6대 핵심 스탯: **PAC 93** (사용자 요청에 따라 92에서 93으로 상향), SHO 91, PAS 87, DRI 91, DEF 52, PHY 82 (폭발적인 오프더볼 라인 브레이킹 침투, 양발 골 결정력, 왕성한 전방 압박 반영).
     - 비주얼 테마: primary `#000a20`, secondary `#4facfe`, glow `#00f2fe` (월드클래스 시그니처 딥사파이어 & 아쿠아 글로우 테마).
     - 이미지: `player2/페란 토레스.webp` (기존 실재 이미지 매핑).
     - 설명: "스페인 라리가 FC 바르셀로나와 무적함대 스페인 대표팀의 날카로운 '상어(El Tiburón)', 페란 토레스입니다. 폭발적인 오프더볼 라인 브레이킹과 양발을 자유자재로 활용하는 정교한 골 결정력, 왕성한 전방 압박과 멀티 공격 포지션 소화 능력으로 상대 수비진의 빈틈을 거침없이 파고드는 월드클래스 공격수입니다."
  2. **PWA 캐시 및 스크립트 버전 상향**:
     - `index.html`: `player_data.js?v=2.00` 상향.
     - `sw.js`: PWA 서비스 워커 `CACHE_NAME = 'fc-star-v478'` 상향.
  3. **엑셀 시트 동기화 (`선수데이터.csv`)**:
     - `convert_js_to_csv.py` 스크립트를 통한 115명 선수 데이터 자동 변환 (헤더 포함 116행, PAC 93 반영).
  4. **무결성 검증**:
     - `scratch/verify_ferran_torres.py`: 페란 토레스 객체 스펙, 이미지 실재 여부, HTML/SW 버전, CSV 116행 및 6대 스탯 100% 일치 확인.
     - Node.js 구문 검사(`node --check player_data.js sw.js`): Syntax OK (100% 통과).
     - 회귀 테스트 5종(`cloud_save_throttle`, `achievements_reconciliation`, `position_match_goal_bonus`, `market_mode`, `quiz_subjective`): 100% PASS.
     - `git diff --check`: 포맷 및 공백 결함 0건.
  5. **Git 커밋 및 원격 저장소 푸시**:
     - `main` 브랜치에 안전하게 커밋 및 origin/main 푸시 완료.
* **변경 파일**:
  - `player_data.js`
  - `index.html`
  - `sw.js`
  - `선수데이터.csv`
  - `player2/페란 토레스.webp`
  - `scratch/verify_ferran_torres.py`
  - `.agents/progress.md`
  - `.agents/log.md`
* **최종 상태**: 완료 (GitHub origin/main 푸시 완료).

### 🇫🇷 프랑스 리그앙(Ligue 1) 정식 도입 및 멀티 리그 엔진/쿠프 드 프랑스/UCL/클라우드 동기화 구현 (2026-10-26)
* **날짜·시간**: 2026-10-26 23:32 (KST)
* **요청 요약**:
  - 프랑스 리그앙 추가, 사용자 팀은 파리 생제르맹(PSG), 계획부터 작성, 프리미어리그 추가 작업 참고.
* **수행 내용**:
  1. **독립 프리셋 파일 신규 생성 (`other_teams_data_ligue1.js`)**:
     - `LIGUE1_TEAMS_PRESET`: 파리 생제르맹(유저팀, 70 스타트), AS 모나코(89), 올랭피크 마르세유(89), LOSC 릴(88), 올랭피크 리옹(87), OGC 니스(86), RC 랑스(85), 스타드 렌(85), 스타드 브레스트(84), 스타드 랭스(83), 툴루즈 FC(83), RC 스트라스부르(82), 몽펠리에(81), FC 낭트(81), AJ 오세르(80), 앙제 SCO(79), AS 생테티엔(79), 르아브르 AC(78) 등 18개 정규 구단 등록.
     - `CUP_TEAMS_PRESET_LIGUE1`: 쿠프 드 프랑스 16개 참여 구단.
     - `OTHER_TEAMS_PLAYERS_PRESET_LIGUE1`: 골로빈, 비아르, 미나미노, 그린우드, 와히, 라비오, 조너선 데이비드, 라카제트, 미카우타제, 게상, 모피 등 구단별 핵심 스타 선수 프리셋 (득점/도움 시뮬레이터 연동).
     - `LIGUE1_FIXTURES`: PSG 기준 34라운드 홈/원정 풀 리그 대진표.
     - `LIGUE1_TEAM_FORMATIONS`: 구단별 최적 전술 포메이션(4-3-3, 4-2-3-1, 3-4-3 등).
  2. **엠블럼 에셋 18종 완비**:
     - PSG(`mark_psg.png`) 및 17개 타 구단 공식 엠블럼(`img/mark_*.png`) 200x200 RGBA PNG 규격 확보.
  3. **리그 및 명예의 전당 엔진 갱신 (`js/league.js`)**:
     - `LEAGUE_CONFIGS.ligue1` 등록 (`userTeamId: 'psg'`, `userTeamName: '파리 생제르맹'`, `totalRounds: 34`, `maxOvrCap: 98`, 테마: `#004170` 네이비 / `#da291c` 레드).
     - `getTeamEmblemPath()`에 리그앙 18개 구단 엠블럼 경로 매핑.
     - `openLeagueTransferModal()`에 4개 리그(K리그1 / EPL / J1리그 / 리그앙) 반응형 카드 및 부임 버튼 동기화.
     - 명예의 전당 트로피 룸(리그앙 우승, 쿠프 드 프랑스 우승, 챔스 우승) 트로피 배지 렌더링 분기 추가.
     - 최종 라운드 직전 및 트레블 검사 시 `_ligue1` 스토리지 키 분기 처리.
  4. **경기 알고리즘 및 구단 헬퍼 갱신 (`js/match_algorithm.js`)**:
     - 활성 리그가 리그앙일 때 구단명("파리 생제르맹"), 약칭("PSG"), 홈구장("파르크 데 프랭스"), 엠블럼("img/mark_psg.png") 반환 및 `syncPlayerTeamOvr()` 연동.
  5. **국내 컵대회 및 유럽 챔피언스리그 모듈 갱신 (`js/cup.js`, `js/acl.js`)**:
     - `js/cup.js`: 활성 리그가 `ligue1`일 때 "쿠프 드 프랑스", 유저팀 `psg`, 전용 16팀 및 선수 프리셋 반환.
     - `js/acl.js`: 리그앙 소속일 때도 UEFA 챔피언스리그(UCL 16강) 참가, 리그앙 상위 3팀 선발, 유럽 12대 명문팀 매칭 시 PSG를 리버풀 FC로 대체하여 유럽 최고 명문 대진표 구성.
  6. **전역 상태 및 클라우드 동기화 모듈 갱신 (`js/state.js`, `js/auth.js`)**:
     - `currentLeagueId` 및 `currentFameLeagueTab`에 `ligue1` 정식 수용.
     - `leagueTeamsLigue1`, `leagueRoundLigue1`, `leaguePlayerStatsLigue1`, `cupStateLigue1`, `aclStateLigue1` 클라우드 및 로컬스토리지 완전 격리 저장 체계 구축.
  7. **UI 연동 및 PWA 캐시 갱신 (`index.html`, `sw.js`)**:
     - 명예의 전당 리그 탭에 `🇫🇷 리그앙` 버튼 추가.
     - 감독 이적 모달에 🇫🇷 리그앙 부임 카드 추가.
     - `<script src="other_teams_data_ligue1.js?v=1.0"></script>` 스크립트 로드 및 관련 모듈 버전 쿼리 상향.
     - `sw.js`: PWA 서비스 워커 `CACHE_NAME = 'fc-star-v476'` 상향 및 신규 에셋 캐시 등록.
  8. **상대팀 득점자 매핑 결함 수정 (`js/match_algorithm.js`)**:
     - `determineOpponentScorerAndAssister`에 `getActiveLeagueConfig().playersPreset` 우선 참조 및 `currentLeagueId === 'ligue1'` (`OTHER_TEAMS_PLAYERS_PRESET_LIGUE1`) 분기 추가.
     - 코멘터리 생성(`OPP_GOAL`) 시 `[상대 공격수]`로 중복 출력되던 조건문 개선.
     - `index.html`: `js/match_algorithm.js?v=3.9` 상향.
  9. **무결성 검증**:
     - `scratch/verify_ligue1.py`: 18개 구단, 34R 대진표, 엠블럼 실재, 모듈 설정 등 9개 항목 100% 통과.
     - `scratch/test_ligue1_scorer.py`: 리그앙 17개 타 구단 실존 스타 선수(37명) 매핑 및 득점자 반환 100% 통과.
     - `scratch/test_js_syntax.py`: 수정된 8개 JS 파일 Syntax OK 100% 통과.
* **변경 파일**:
  - `other_teams_data_ligue1.js` (신규)
  - `리그앙_추가_구현_계획서.md` (신규)
  - `img/mark_*.png` (17종 신규 추가)
  - `js/league.js`
  - `js/match_algorithm.js`
  - `js/cup.js`
  - `js/acl.js`
  - `js/state.js`
  - `js/auth.js`
  - `index.html`
  - `sw.js`
  - `.agents/progress.md`
  - `.agents/log.md`
* **최종 상태**: 완료 (GitHub origin/main 푸시 완료: `01cb8eb`).

### ⚡ S마라도나 슈퍼(Super) 카드 오버롤 수정 (101 -> 95) 및 CSV 동기화 (2026-10-25)
* **날짜·시간**: 2026-10-25 10:53 (KST)
* **요청 요약**:
  - 마라도나 슈퍼 등급 카드 오버롤을 101에서 95로 수정 및 6대 스탯 밸런스 조정.
* **수행 내용**:
  1. **카드 데이터 수정 (`player_data.js`)**:
     - `super_maradona`: OVR 95, 포지션 `AM` (공격형 미드필더), 국적 `Argentina`, 국기 `https://flagcdn.com/w40/ar.png`, 클럽 `NAPOLI`, 등급 `super`.
     - 6대 핵심 스탯 재조정: PAC 92, SHO 94, PAS 95, DRI 96, DEF 46, PHY 82 (슈퍼 등급 최상위 밸런싱).
     - 비주얼 테마: primary `#14002e`, secondary `#ff007f`, glow `#00f2fe` (슈퍼 등급 오로라 네온 테마).
     - 이미지: `player2/마라도나.webp` (기존 실재 이미지 매핑).
     - 설명: "축구의 신이자 나폴리와 아르헨티나의 영원한 영웅, 슈퍼 디에고 마라도나(S마라도나)입니다. 신기에 가까운 드리블 테크닉과 누구도 흉내 낼 수 없는 왼발 마술, 1986 멕시코 월드컵을 지배한 불멸의 천재성으로 그라운드를 호령한 축구 역사상 가장 위대한 No.10 판타지스타입니다."
  2. **PWA 캐시 및 스크립트 버전 상향**:
     - `index.html`: `player_data.js?v=1.98` 상향.
     - `sw.js`: PWA 서비스 워커 `CACHE_NAME = 'fc-star-v474'` 상향.
  3. **엑셀 시트 동기화 (`선수데이터.csv`)**:
     - `convert_js_to_csv.py` 스크립트를 통한 114명 선수 데이터 자동 변환 (헤더 포함 115행).
  4. **무결성 검증**:
     - `scratch/verify_maradona.py`: S마라도나 객체 스펙, 이미지 실재 여부, HTML/SW 버전, CSV 115행 및 6대 스탯 100% 일치 확인.
     - Node.js 구문 검사(`node --check player_data.js sw.js`): Syntax OK (100% 통과).
     - 회귀 테스트 5종(`cloud_save_throttle`, `achievements_reconciliation`, `position_match_goal_bonus`, `market_mode`, `quiz_subjective`): 100% PASS.
     - `git diff --check`: 포맷 및 공백 결함 0건.
* **변경 파일**:
  - `player_data.js`
  - `index.html`
  - `sw.js`
  - `선수데이터.csv`
  - `scratch/verify_maradona.py`
  - `.agents/progress.md`
  - `.agents/log.md`
* **최종 상태**: 완료 (GitHub origin/main 푸시 완료: `d44fe82`).

### 👑 호나우지뉴 전설(Legend) 카드 등록 및 CSV 동기화 (2026-10-21)
* **날짜·시간**: 2026-10-21 18:09 (KST)
* **요청 요약**:
  - 호나우지뉴(Ronaldinho) 전설 등급, 오버롤 92 선수 카드 생성.
* **수행 내용**:
  1. **카드 데이터 등록 (`player_data.js`)**:
     - `ronaldinho`: OVR 92, 포지션 `LW` (좌측 윙어), 국적 `Brazil`, 국기 `https://flagcdn.com/w40/br.png`, 클럽 `FC BARCELONA`, 등급 `legend`.
     - 6대 핵심 스탯: PAC 92, SHO 90, PAS 93, DRI 95, DEF 42, PHY 80.
     - 비주얼 테마: primary `#000000`, secondary `#c39e5c`, glow `#ffd700` (레전드 시그니처 블랙/골드 테마).
     - 이미지: `player2/호나우지뉴.png` (기존 실재 이미지 매핑).
     - 설명: "그라운드 위의 마술사이자 축구 역사상 가장 화려하고 창의적인 판타지스타 호나우지뉴입니다. 예측 불가능한 신기에 가까운 드리블과 마법 같은 노룩 패스, 전 세계 축구 팬들을 열광시킨 천진난만한 미소와 환상적인 프리킥으로 발롱도르와 챔피언스리그 정상을 정복한 영원한 외계인 레전드입니다."
  2. **PWA 캐시 및 스크립트 버전 상향**:
     - `index.html`: `player_data.js?v=1.96` 상향.
     - `sw.js`: PWA 서비스 워커 `CACHE_NAME = 'fc-star-v472'` 상향.
  3. **엑셀 시트 동기화 (`선수데이터.csv`)**:
     - `convert_js_to_csv.py` 스크립트를 통한 113명 선수 데이터 자동 변환 (헤더 포함 114행).
  4. **무결성 검증**:
     - `verify_ronaldinho.py`: 호나우지뉴 객체 스펙, 이미지 실재 여부, HTML/SW 버전, CSV 114행 및 6대 스탯 100% 일치 확인.
     - Node.js 구문 검사(`node --check player_data.js sw.js`): Syntax OK (100% 통과).
     - 회귀 테스트 5종(`cloud_save_throttle`, `achievements_reconciliation`, `position_match_goal_bonus`, `market_mode`, `quiz_subjective`): 100% PASS.
     - `git diff --check`: 포맷 및 공백 결함 0건.
* **변경 파일**:
  - `player_data.js`
  - `index.html`
  - `sw.js`
  - `선수데이터.csv`
  - `player2/호나우지뉴.png`
  - `.agents/progress.md`
  - `.agents/log.md`
* **최종 상태**: 완료 (GitHub origin/main 푸시 완료).

### 👑 하피냐 월드클래스(Worldclass) 카드 등록 및 CSV 동기화 (2026-10-19)
* **날짜·시간**: 2026-10-19 20:54 (KST)
* **요청 요약**:
  - 하피냐(Raphinha) 월드클래스 등급, 오버롤 93 선수 카드 생성.
* **수행 내용**:
  1. **카드 데이터 등록 (`player_data.js`)**:
     - `raphinha`: OVR 93, 포지션 `RW` (우측 윙어), 국적 `Brazil`, 국기 `https://flagcdn.com/w40/br.png`, 클럽 `FC BARCELONA`, 등급 `worldclass`.
     - 6대 핵심 스탯: PAC 94, SHO 90, PAS 89, DRI 92, DEF 58, PHY 80.
     - 비주얼 테마: primary `#000a20`, secondary `#4facfe`, glow `#00f2fe` (월드클래스 시그니처 딥사파이어 & 아쿠아 글로우 테마).
     - 이미지: `player2/하피냐.webp` (기존 실재 이미지 매핑).
  2. **PWA 캐시 및 스크립트 버전 상향**:
     - `sw.js`: `CACHE_NAME = 'fc-star-v471'`.
     - `index.html`: `player_data.js?v=1.95`.
  3. **선수데이터 엑셀 시트 동기화 (`선수데이터.csv`)**:
     - `convert_js_to_csv.py` 실행을 통해 112명 데이터 자동 추출 및 CSV 동기화 (113행).
* **변경 파일**:
  - `player_data.js`, `index.html`, `sw.js`, `선수데이터.csv`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**:
  - Node.js 구문 검사(`player_data.js`, `sw.js`): Syntax OK 100% PASS.
  - CSV 113행 정합성 및 세부 스탯 6종 100% 일치 확인.
  - 이적시장 통합 테스트(`tests/market_mode.test.cjs`): 100% PASS.
  - 전체 회귀 테스트 4종(`cloud_save_throttle`, `achievements_reconciliation`, `position_match_goal_bonus`, `quiz_subjective`): 100% PASS.
  - `git diff --check`: 결함 없음.
* **최종 상태**: 완료

### 👑 해리 케인 월드클래스(Worldclass) 카드 등록, PHY 90 상향 및 깃 푸시 (2026-10-19)
* **날짜·시간**: 2026-10-19 20:50 (KST)
* **요청 요약**:
  - 해리 케인(Harry Kane / 헤리케인) 월드클래스 등급, 오버롤 93 선수 카드 생성 및 피지컬(PHY) 90 상향 후 깃 푸시.
* **수행 내용**:
  1. **카드 데이터 등록 및 스탯 조정 (`player_data.js`)**:
     - `harry_kane`: OVR 93, 포지션 `ST` (스트라이커), 국적 `England`, 국기 `https://flagcdn.com/w40/gb-eng.png`, 클럽 `BAYERN MUNICH`, 등급 `worldclass`.
     - 6대 핵심 스탯: PAC 78, SHO 95, PAS 89, DRI 86, DEF 52, **PHY 90** (기존 88에서 90으로 상향 반영).
     - 비주얼 테마: primary `#000a20`, secondary `#4facfe`, glow `#00f2fe` (월드클래스 시그니처 딥사파이어 & 아쿠아 글로우 테마).
     - 이미지: `player2/헤리케인.png` (신규 카드 이미지 파일 추가 및 매핑).
  2. **PWA 캐시 및 스크립트 버전 상향**:
     - `sw.js`: `CACHE_NAME = 'fc-star-v470'`.
     - `index.html`: `player_data.js?v=1.94`.
  3. **선수데이터 엑셀 시트 동기화 (`선수데이터.csv`)**:
     - 111명 데이터 자동 추출 및 CSV 동기화 (112행, 해리 케인 PHY 90 반영).
  4. **테스트 가드 개선 (`tests/market_mode.test.cjs`)**:
     - `sw.js` 캐시 버전 정규식을 유연한 `/fc-star-v\d+/` 형태로 개선.
  5. **Git 커밋 및 원격 저장소 푸시**:
     - `main` 브랜치에 안전하게 커밋 및 origin/main 푸시 완료.
* **변경 파일**:
  - `player_data.js`, `index.html`, `sw.js`, `선수데이터.csv`, `player2/헤리케인.png`, `tests/market_mode.test.cjs`, `js/friendly.js`, `js/state.js`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**:
  - Node.js 구문 검사(`player_data.js`, `sw.js` 등): Syntax OK 100% PASS.
  - CSV 112행 정합성 및 세부 스탯 6종 100% 일치 확인.
  - 이적시장 통합 테스트(`tests/market_mode.test.cjs`): 100% PASS.
  - 전체 회귀 테스트 4종(`cloud_save_throttle`, `achievements_reconciliation`, `position_match_goal_bonus`, `quiz_subjective`): 100% PASS.
  - `git diff --check`: 결함 없음.
* **최종 상태**: 완료

### 🎯 도전모드 동적 보스 OVR 공식 수정 (+3 적용) (2026-10-19)
* **날짜·시간**: 2026-10-19 20:38 (KST)
* **요청 요약**:
  - 도전모드 시즌 우승 시 다음 시즌 최종 보스(10R) OVR을 우승 직전 유저 덱 OVR + 1에서 **우승 직전 유저 덱 OVR + 3**으로 공식 수정.
* **수행 내용**:
  1. **동적 OVR 공식 수정 (`js/friendly.js`)**:
     - `triggerChallengeSeasonVictory` 및 `selectSuperCardReward` 함수 내:
       기존 `challengeBossOvr = finalPlayerOvr + 1;` ➔ `challengeBossOvr = finalPlayerOvr + 3;`으로 변경.
  2. **상태 관리 주석 갱신 (`js/state.js`)**:
     - `challengeBossOvr` 변수 선언부 주석을 `+ 3` 기준으로 수정.
  3. **PWA 캐시 및 스크립트 버전 상향**:
     - `sw.js`: `CACHE_NAME = 'fc-star-v468'`.
     - `index.html`: `js/friendly.js?v=4.7`.
* **변경 파일**:
  - `js/friendly.js`, `js/state.js`, `index.html`, `sw.js`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**:
  - Node.js 구문 검사(`friendly.js`, `state.js`, `sw.js`): Syntax OK 100% PASS.
  - 이적시장 통합 테스트(`tests/market_mode.test.cjs`): 100% PASS.
  - 전체 회귀 테스트 4종(`cloud_save_throttle`, `achievements_reconciliation`, `position_match_goal_bonus`, `quiz_subjective`): 100% PASS.
  - `git diff --check`: 결함 없음.
* **최종 상태**: 완료

### 🌟 벨링엄 & 뎀벨레 전설(Legend) 등급 상향 조정 및 깃 푸시 (2026-10-18)
* **날짜·시간**: 2026-10-18 17:09 (KST)
* **요청 요약**:
  - 주드 벨링엄, 우스만 뎀벨레 선수의 등급을 전설(legend)로 변경 후 깃 푸시 진행.
* **수행 내용**:
  1. **카드 데이터 및 테마 조정 (`player_data.js`)**:
     - `jude_bellingham`: `rarity = 'legend'`, 레전드 골드 테마(`#000000`, `#c39e5c`, `#ffd700`) 적용.
     - `ousmane_dembele`: `rarity = 'legend'`, 레전드 골드 테마(`#000000`, `#c39e5c`, `#ffd700`) 적용.
  2. **PWA 캐시 및 스크립트 버전 상향**:
     - `sw.js`: `CACHE_NAME = 'fc-star-v467'`.
     - `index.html`: `player_data.js?v=1.92`.
  3. **선수데이터 엑셀 시트 동기화 (`선수데이터.csv`)**:
     - `convert_js_to_csv.py` 실행을 통해 110명 데이터 추출 및 벨링엄/뎀벨레 legend 등급 반영 (111행).
  4. **Git 커밋 및 원격 저장소 푸시**:
     - `main` 브랜치에 안전하게 커밋 및 푸시 완료.
* **변경 파일**:
  - `player_data.js`, `index.html`, `sw.js`, `선수데이터.csv`, `player2/뎀벨레.webp`, `player2/벨링엄.webp`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**:
  - Node.js 구문 검사(`player_data.js`, `sw.js`): Syntax OK 100% PASS.
  - CSV 111행 정합성 및 두 선수 legend 등급 100% 일치 확인.
  - 이적시장 통합 테스트(`tests/market_mode.test.cjs`): 100% PASS.
  - 전체 회귀 테스트 4종(`cloud_save_throttle`, `achievements_reconciliation`, `position_match_goal_bonus`, `quiz_subjective`): 100% PASS.
  - `git diff --check`: 결함 없음.
* **최종 상태**: 완료

### ⚽ 우스만 뎀벨레 스페셜 카드 등록 및 CSV 동기화 (2026-10-18)
* **날짜·시간**: 2026-10-18 17:07 (KST)
* **요청 요약**:
  - 우스만 뎀벨레 선수 카드 추가 (오버롤 91, 스페셜 등급).
* **수행 내용**:
  1. **카드 데이터 등록 (`player_data.js`)**:
     - `ousmane_dembele`: OVR 91, 포지션 `RW` (우측 윙어), 국적 `France`, 국기 `fr.png`, 클럽 `PARIS SAINT-GERMAIN`, 등급 `special`.
     - 6대 핵심 스탯: PAC 94, SHO 87, PAS 88, DRI 93, DEF 48, PHY 70.
     - 비주얼 테마: primary `#001c3d`, secondary `#da291c`, glow `#00d2ff` (PSG 고유 네이비 & 레드 & 네온블루 테마).
     - 이미지: `player2/뎀벨레.webp` (기존 파일 활용).
  2. **PWA 캐시 및 스크립트 버전 상향**:
     - `sw.js`: `CACHE_NAME = 'fc-star-v466'`.
     - `index.html`: `player_data.js?v=1.91`.
  3. **선수데이터 엑셀 시트 동기화 (`선수데이터.csv`)**:
     - `convert_js_to_csv.py` 실행을 통해 110명 데이터 자동 추출 및 CSV 동기화 (111행).
* **변경 파일**:
  - `player_data.js`, `index.html`, `sw.js`, `선수데이터.csv`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**:
  - Node.js 구문 검사(`player_data.js`, `sw.js`): Syntax OK 100% PASS.
  - CSV 111행 정합성 및 세부 스탯 6종 100% 일치 확인.
  - 이적시장 통합 테스트(`tests/market_mode.test.cjs`): 100% PASS.
  - 전체 회귀 테스트 4종(`cloud_save_throttle`, `achievements_reconciliation`, `position_match_goal_bonus`, `quiz_subjective`): 100% PASS.
  - `git diff --check`: 결함 없음.
* **최종 상태**: 완료

### ⚽ 주드 벨링엄 스페셜 카드 등록 및 CSV 동기화 (2026-10-18)
* **날짜·시간**: 2026-10-18 17:02 (KST)
* **요청 요약**:
  - 주드 벨링엄 선수 카드 추가 (오버롤 91, 스페셜 등급).
* **수행 내용**:
  1. **카드 데이터 등록 (`player_data.js`)**:
     - `jude_bellingham`: OVR 91, 포지션 `AM` (공격형 미드필더), 국적 `England`, 국기 `gb-eng.png`, 클럽 `REAL MADRID`, 등급 `special`.
     - 6대 핵심 스탯: PAC 82, SHO 88, PAS 89, DRI 91, DEF 80, PHY 87.
     - 비주얼 테마: primary `#0e1a38`, secondary `#e8c85a`, glow `#ffd700` (레알 마드리드 샴페인 골드 테마).
     - 이미지: `player2/벨링엄.webp` (기존 파일 활용).
  2. **PWA 캐시 및 스크립트 버전 상향**:
     - `sw.js`: `CACHE_NAME = 'fc-star-v465'`.
     - `index.html`: `player_data.js?v=1.90`.
  3. **선수데이터 엑셀 시트 동기화 (`선수데이터.csv`)**:
     - `convert_js_to_csv.py` 실행을 통해 109명 데이터 자동 추출 및 CSV 동기화 (110행).
* **변경 파일**:
  - `player_data.js`, `index.html`, `sw.js`, `선수데이터.csv`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**:
  - Node.js 구문 검사(`player_data.js`, `sw.js`): Syntax OK 100% PASS.
  - CSV 110행 정합성 및 세부 스탯 6종 100% 일치 확인.
  - 이적시장 통합 테스트(`tests/market_mode.test.cjs`): 100% PASS.
  - 전체 회귀 테스트 4종(`cloud_save_throttle`, `achievements_reconciliation`, `position_match_goal_bonus`, `quiz_subjective`): 100% PASS.
  - `git diff --check`: 결함 없음.
* **최종 상태**: 완료

### 🚀 이적시장 퀴즈 일원화, 미인증 시 단어퀴즈 자동 리다이렉트 및 퀴즈 완료 후 [퀴즈 더풀기/이적시장 진입] 듀얼 버튼 지원 (2026-10-18)
* **날짜·시간**: 2026-10-18 16:13 (KST)
* **요청 요약**:
  - 이적시장 전용 퀴즈 페이지를 따로 두지 않도록 제거.
  - 이적시장 인증 미완료인 경우: 단어퀴즈 탭으로 이동.
  - 이적시장 인증 완료인 경우(1분 이내 재방문 포함): 바로 이적시장 내로 진입.
  - 단어퀴즈를 풀었을 때 완료 화면에 [퀴즈 더풀기]와 [이적시장 진입] 2개 버튼이 함께 출력되도록 수정.
* **수행 내용**:
  1. **UI 개편 (`index.html`)**:
     - `marketSection` 내에서 중복되던 `marketQuizView` DOM(약 75줄)을 완전히 제거하고, 이적시장 메인(`marketMainView`)만 깔끔하게 유지.
     - 단어 퀴즈 완료 화면(`quizCompleteCard`)의 기존 단일 버튼을 `[퀴즈 더풀기](startNewQuizRound())`와 `[이적시장 진입](switchTab('market'))` 2개 버튼으로 확장.
     - 스크립트 캐시 버전 상향: `quiz.js?v=1.9`, `js/market.js?v=1.4`, `app.js?v=4.3`.
  2. **이적시장 인증 및 라우팅 로직 간소화 (`js/market.js`)**:
     - 불필요해진 이적시장 전용 퀴즈 엔진 코드(약 420줄)를 전면 제거하여 코드베이스 경량화.
     - `checkMarketAccess()` 신설: 퀴즈 통과 여부 및 1분(60초) 경과 여부를 판별하여 유효할 때만 `true` 반환, 만료 시 스토리지 플래그 리셋.
     - `initMarketTab()`: 인증 미완료 또는 만료 시 안내 토스트와 함께 `switchTab('quiz')`로 자동 리다이렉트. 인증 유효 시 즉시 `renderMarket()` 호출.
  3. **네비게이션 탭 진입 가드 구현 (`app.js`)**:
     - `switchTab(tabName)`: 상단 탭에서 '이적시장'을 눌렀을 때 `checkMarketAccess()`가 거짓이면 안내 토스트 출력 후 단어퀴즈(`quiz`) 탭으로 전환.
     - 불필요해진 레거시 `marketQuizAnswerInput` 키보드 리스너 정리.
  4. **PWA 캐시 버전 상향**:
     - `sw.js`: `CACHE_NAME = 'fc-star-v464'`.
  5. **통합 테스트 보강 (`tests/market_mode.test.cjs`)**:
     - 미인증 리다이렉트 판정, 60초 쿨다운, 2종 버튼 및 가드 함수 정합성 100% 통합 검증.
* **변경 파일**:
  - `index.html`, `js/market.js`, `app.js`, `sw.js`, `tests/market_mode.test.cjs`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**:
  - Node.js 구문 검사(`market.js`, `deck.js`, `app.js`, `sw.js`, `quiz.js`, `player_data.js`): Syntax OK 100% PASS.
  - 이적시장 통합 테스트(`tests/market_mode.test.cjs`): 6개 섹션 100% PASS.
  - 전체 회귀 테스트 4종(`cloud_save_throttle`, `achievements_reconciliation`, `position_match_goal_bonus`, `quiz_subjective`): 100% PASS.
  - `git diff --check`: 결함 없음.
* **최종 상태**: 완료

### 🎨 이적시장 진입 퀴즈 화면 UI 개선 및 게이트웨이 안내 문구 제거 (2026-10-18)
* **날짜·시간**: 2026-10-18 16:03 (KST)
* **요청 요약**:
  - 이적시장 진입 퀴즈 화면 UI를 기존 단어퀴즈(`quizSection`) 화면과 동일하게 개선.
  - 이적시장 진입 안내 문구(배너) 완전 제거.
* **수행 내용**:
  1. **마크업 구조 전면 통일 (`index.html`)**:
     - `marketSection` 내 `marketQuizView`를 기존 단어 퀴즈 화면과 동일한 스타일 시스템 클래스(`quiz-container`, `quiz-header`, `quiz-progress-track`, `quiz-arena`, `quiz-card`, `quiz-input-glow`, `quiz-choices-wrapper`, `quiz-action-buttons`, `quiz-complete-card`)로 전면 개편.
     - 사용자의 요청에 따라 안내 문구 배너(`.market-gateway-banner`)를 완전 삭제하여 퀴즈 카드와 단어에 집중할 수 있도록 구성.
     - 5문제 정답 완료 시 퀴즈 완료 카드(`quiz-complete-card`) 내 `[이적시장 진입하기]` 버튼 및 획득 보상(+1 FP, +1 RP) 연동 유지.
  2. **레거시 CSS 정리 (`css/market.css`)**:
     - 더 이상 사용되지 않는 `.market-gateway-container`, `.market-gateway-banner` 관련 스타일 블록 삭제.
  3. **PWA 캐시 및 스크립트 버전 상향**:
     - `sw.js`: `CACHE_NAME = 'fc-star-v463'`.
     - `index.html`: `css/market.css?v=1.1`, `js/market.js?v=1.3`, `app.js?v=4.2`.
  4. **테스트 스위트 갱신 (`tests/market_mode.test.cjs`)**:
     - `sw.js`의 버전 형식 검증 정규식 보강.
* **변경 파일**:
  - `index.html`, `css/market.css`, `sw.js`, `tests/market_mode.test.cjs`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**:
  - Node.js 구문 검사(`market.js`, `deck.js`, `app.js`, `sw.js`, `quiz.js`, `player_data.js`): Syntax OK 100% PASS.
  - 이적시장 통합 테스트(`tests/market_mode.test.cjs`): 6개 섹션 100% PASS.
  - 전체 회귀 테스트 4종(`cloud_save_throttle`, `achievements_reconciliation`, `position_match_goal_bonus`, `quiz_subjective`): 100% PASS.
  - `git diff --check`: 결함 없음.
* **최종 상태**: 완료

### ⏱️ 이적시장 1분 쿨다운 타이머(999999초 표기) 결함 완벽 해결 및 퀴즈 연동 강화 (2026-10-18)
* **날짜·시간**: 2026-10-18 15:50 (KST)
* **요청 요약**:
  - `[이적시장 진입 검사] 지난 이탈 후 경과 시간: 999999초, 인증 상태: false` 경과 시간이 999999초로 지속 표기되며 1분 이내 재진입이 되지 않는 문제 해결.
  - 퀴즈를 풀어야 이적시장에 진입한 것으로 처리하는 상태 전환 보장.
* **수행 내용**:
  1. **원인 규명**:
     - 퀴즈 완료 후 이적시장에 진입한 상태(`lastMarketLeaveTimestamp === 0`)에서 사용자가 탭을 전환하거나 다시 이적시장 탭을 클릭했을 때, `lastMarketLeaveTimestamp > 0` 조건을 필수로 요구하던 이전 분기로 인해 `else` 블록으로 떨어져 `isMarketQuizPassed = false`로 강제 리셋되고 퀴즈 화면으로 쫓겨나던 논리적 결함 발견.
     - 퀴즈 완료 시 자격(`isMarketQuizPassed = true`)이 부여되었으나, 일반 단어 퀴즈 탭(`quiz.js`)에서 퀴즈를 풀고 왔을 때 이적시장 인증 연동이 누락되어 있던 점 보강.
  2. **이적시장 인증 생명주기 및 1분 쿨다운 전면 재설계 (`js/market.js`)**:
     - `grantMarketAccess()` 전용 함수 신설: 퀴즈 1세트(5문제) 완료 시 호출되어 `isMarketQuizPassed = true`, `lastMarketLeaveTimestamp = 0`을 확실히 설정하고 로컬스토리지 동기화.
     - `initMarketTab()` 분기 고도화:
       - `isMarketQuizPassed === true`이고 다른 탭으로 나간 적이 없거나(`lastMarketLeaveTimestamp === 0`) 나간 지 1분(60초) 이내인 경우(`elapsedSeconds < 60`) ➔ 즉시 메인 화면(`showMarketMainView`) 유지 및 이탈 타이머 0 복귀.
       - 퀴즈를 안 풀었거나(`isMarketQuizPassed === false`), 나간 지 1분 이상 경과한 경우(`elapsedSeconds >= 60`)에만 자격을 만료시키고 퀴즈 게이트웨이 화면 노출.
     - `handleMarketTabLeave()`: 오직 퀴즈를 풀어 정식 자격을 얻은 상태에서 나갈 때만 `lastMarketLeaveTimestamp = Date.now()`로 1분 타이머를 가동하고, 미인증 상태는 0 유지.
  3. **일반 단어 퀴즈 완료 연동 (`quiz.js`)**:
     - 주관식/객관식 모드 무관하게 `quiz.js`에서 5문제 정복 완료 시 `grantMarketAccess()`를 연동하여, 단어 퀴즈 탭에서 퀴즈를 풀고 이적시장으로 와도 즉시 이적시장 메인으로 입장 가능하도록 완벽 지원.
  4. **화면 이탈(백그라운드) 타이머 연동 (`app.js`)**:
     - `visibilitychange` 이벤트 리스너를 등록하여 모바일 PWA 환경이나 브라우저 탭 백그라운드 전환 시에도 이탈 타이머 정상 작동 지원.
  5. **캐시 버전 상향 및 테스트 갱신**:
     - `index.html`: `quiz.js?v=1.8`, `js/market.js?v=1.2`, `app.js?v=4.1`
     - `sw.js`: `CACHE_NAME = 'fc-star-v462'`
     - `tests/market_mode.test.cjs`: `lastLeaveTime === 0` 머무름 상태 즉시 진입 및 60초 타이머 테스트 전원 통과.
* **변경 파일**:
  - `js/market.js`: 인증 및 쿨다운 재설계 (`loadMarketAuthState`, `grantMarketAccess`, `initMarketTab`, `handleMarketTabLeave`).
  - `quiz.js`: 퀴즈 1세트 완료 시 `grantMarketAccess()` 호출 연동.
  - `app.js`: `visibilitychange` 이탈 리스너 추가.
  - `index.html`: 스크립트 버전 상향.
  - `sw.js`: PWA 캐시 버전 상향 (`v462`).
  - `tests/market_mode.test.cjs`: 테스트 케이스 보강.
  - `tests/quiz_subjective.test.cjs`: 버전 정합성 유연화.
  - `.agents/log.md`: 작업 기록 추가.
* **검증 결과**:
  - Node.js 구문 검사: 100% PASS.
  - 전체 회귀 테스트 5종(`market_mode`, `quiz_subjective`, `cloud_save_throttle`, `achievements_reconciliation`, `position_match_goal_bonus`): 100% ALL PASS.
  - `git diff --check`: 포맷/공백 결함 0건 통과.
* **최종 상태**: 완료 (Git 커밋/푸시는 사용자 지시 대기)

### 🐞 이적시장 퀴즈 미통과 상태 재진입 시 화면 미노출 결함 수정 및 퀴즈 통과 진입 규칙 엄격화 (2026-10-18)
* **날짜·시간**: 2026-10-18 13:08 (KST)
* **요청 요약**:
  - 이적시장 퀴즈를 안 풀고 다른 페이지로 진입 후 다시 이적시장 진입 시 페이지가 안 뜨는 현상 수정.
  - 퀴즈를 풀어야만 이적시장에 진입한 것으로 처리하는 규칙 엄격화.
* **수행 내용**:
  1. **화면 미노출 근본 원인 해결 (`app.js`)**:
     - `switchTab` 내 `tabs` 객체에 `'market'`과 기존 호환용 `'pack'` 키가 둘 다 동일한 DOM 요소(`marketSection`, `tabMarketBtn`)를 참조하고 있어, `key === 'pack'` 루프 실행 시 `marketSection`의 `active` 클래스가 `remove('active')`되어 화면이 숨겨지는 버그 발견 및 `'pack'` 키 완전 제거.
  2. **퀴즈 통과 진입 규칙 엄격화 (`js/market.js`)**:
     - `handleMarketTabLeave`: 오직 퀴즈를 풀어 이적시장 메인에 진입한 상태(`isMarketQuizPassed === true`)일 때만 1분 쿨다운 유효시간(`lastMarketLeaveTimestamp`)을 기록하도록 수정. 퀴즈를 풀지 않고 나간 경우 진입한 적이 없으므로 `lastMarketLeaveTimestamp = 0`으로 리셋.
     - `initMarketTab`: `isMarketQuizPassed === true && lastMarketLeaveTimestamp > 0 && elapsedSeconds < 60`인 경우에만 퀴즈 없이 메인 화면을 유지하고, 퀴즈를 풀지 않았거나 1분이 경과한 경우 무조건 퀴즈 게이트웨이 화면(`showMarketQuizView`)을 노출하여 퀴즈 1세트 필수 풀이를 강제.
  3. **캐시 버전 상향 및 회귀 방지**:
     - `index.html`: `js/market.js?v=1.1`, `app.js?v=4.0`
     - `sw.js`: `CACHE_NAME = 'fc-star-v461'`
     - `tests/market_mode.test.cjs`: 퀴즈 미통과 상태 이탈 후 재진입 시 퀴즈 강제 assertion 및 tabs 중복 키 방지 assertion 추가.
* **변경 파일**:
  - `app.js`: `tabs` 중복 키 제거.
  - `js/market.js`: 이탈 시간 및 진입 검사 로직 보강.
  - `index.html`: 스크립트 캐시 버전 갱신.
  - `sw.js`: PWA 캐시 버전 상향.
  - `tests/market_mode.test.cjs`: 신규 테스트 케이스 추가.
  - `tests/quiz_subjective.test.cjs`: app.js 버전 정규식 유연화.
  - `.agents/log.md`: 작업 기록 추가.
* **검증 결과**:
  - Node.js 구문 검사: 100% PASS.
  - 전체 회귀 테스트 5종(`market_mode`, `quiz_subjective`, `cloud_save_throttle`, `achievements_reconciliation`, `position_match_goal_bonus`): 100% PASS.
  - `git diff --check`: 포맷/공백 결함 0건 통과.
* **최종 상태**: 완료 (Git 커밋/푸시는 사용자 지시 대기)

### 🏪 카드 뽑기 모드의 '이적시장 모드' 개편 및 단계별 확정 선수 강화 시스템 구현 (2026-10-18)
* **날짜·시간**: 2026-10-18 13:00 (KST)
* **요청 요약**:
  1. 기존 카드 뽑기 탭을 '이적시장 모드'로 전면 개편.
  2. 페이지 진입 시 퀴즈 1세트(5문제) 풀이 필수 (일반 +1 FP, +1 RP / 어려움 +2 FP, +1 RP). 한 세트 완료 시 퀴즈 더풀기 대신 '이적시장 진입' 버튼 노출.
  3. 다른 페이지로 이동 후 1분(60초) 경과 후 재진입 시 다시 퀴즈 1세트 풀이 (1분 이내 재진입 시 즉시 진입).
  4. 이적시장 내 방출 탭과 영입 탭 구현:
     - 포지션별 목록 정렬/필터링 (`all`, `FW`, `MF`, `DF`, `GK`).
     - 등급(전설, 스페셜, 월드클래스 등), 포지션, 스탯, 가격(FP) 표시.
     - 선수 가격 공식: OVR 80 이하 5 FP / 81~90 10 FP / 91 이상 10 + (OVR-90)*10 FP (무강화 기준, 강화 수치당 +1 FP 추가, 방출/영입 동일).
     - 방출 제한: 선발/주장 자동 해제 팝업 확인, 11명 최소 인원 보호(11명 미만 방출 차단).
     - 영입 제한: 미보유 선수만 노출, super 등급(도전모드 보상) 제외.
  5. 선수 강화 개편: 카드 뽑기 중복 강화 폐지 ➔ 내 컬렉션 화면에서 FP를 소모하여 단계별 100% 확정 강화 (+1강 1 FP ~ +6강 6 FP, 최대 +6강).
* **수행 내용**:
  1. **스타일링 (`css/market.css`) 신규 작성**:
     - Glassmorphism 기반 반응형 이적시장 UI (서브탭, 포지션 필터 칩, 선수 카드 및 스탯 칩, 가격 뱃지, 퀴즈 게이트웨이 카드 및 배너 등).
     - 내 컬렉션 카드 단계별 강화 버튼(`.btn-deck-upgrade-step`, `.card-max-upgrade-badge`) 스타일 정의.
  2. **이적시장 비즈니스 엔진 (`js/market.js`) 신규 개발**:
     - 퀴즈 게이트웨이 로직: 목·금 객관식 / 타 요일 주관식 모드 분기, 오답 피드백, 5문제 완료 시 FP/RP 보상 및 '이적시장 진입하기' 모달.
     - 1분 쿨다운 타이머: `lastMarketLeaveTimestamp` 로컬스토리지 관리 및 60초 판정 로직.
     - 선수 가격 계산기 `calculatePlayerMarketPrice(rating, awakening)`.
     - 방출 로직 `sellPlayer`: 11명 최소 가드, 선발/주장 자동 해제, FP 지급.
     - 영입 로직 `buyPlayer`: super 등급 제외, 미보유 선수만 노출, FP 차감 후 덱 등록.
  3. **내 컬렉션 단계별 확정 강화 구현 (`js/deck.js`)**:
     - 메인 덱 및 보관함 카드 렌더링 시 현재 강화 단계(`awakening`)에 맞추어 `★{nextAwk} 강화 ({cost} FP)` 버튼 노출 (1강 1 FP ~ 6강 6 FP).
     - 최대 강화 달성 시 `★6 MAX 강화` 골드 배지 노출.
     - `upgradeCardStep(cardId)` 구현: 100% 확정 성공, FP 차감, 스탯 연동 및 클라우드 백업, 파티클 연출.
  4. **마크업 개편 및 네비게이션 연동 (`index.html`)**:
     - 상단 탭 `tabMarketBtn` ('이적시장') 개편.
     - `<section id="marketSection">`: 퀴즈 게이트웨이 뷰(`marketQuizView`) 및 이적시장 메인 뷰(`marketMainView`) 구조화.
     - `css/market.css?v=1.0` 및 `js/market.js?v=1.0` 로드 태그 추가 및 스크립트 버전(`deck.js?v=3.0`, `app.js?v=3.9`) 갱신.
  5. **앱 라이프사이클 및 이벤트 바인딩 (`app.js`)**:
     - `switchTab('market')` 라우팅 및 탭 이탈 시 `handleMarketTabLeave()` 호출.
     - `marketQuizAnswerInput` 엔터 키 keydown 리스너(IME 조합 중복 방지 가드) 등록.
     - `DOMContentLoaded` 시 `initMarketTab()` 초기화 호출.
  6. **PWA 캐시 및 서비스 워커 (`sw.js`)**:
     - `CACHE_NAME = 'fc-star-v460'` 상향 및 `market.css`, `market.js` 애셋 등록.
  7. **종합 검증 테스트 스위트 (`tests/market_mode.test.cjs`) 작성 및 전 항목 PASS**:
     - 가격 산정 공식(70~99 OVR, 강화 가산), 1분 쿨다운, 방출 제한, 영입 로직, 1~6강 확정 강화, 파일 정합성 100% 검증.
* **변경 파일**:
  - `css/market.css`: 신규 생성.
  - `js/market.js`: 신규 생성.
  - `js/deck.js`: 단계별 100% 확정 강화 버튼 및 `upgradeCardStep` 함수 구현.
  - `index.html`: 네비게이션 탭 및 마켓 섹션 마크업 개편, 스크립트 버전 갱신.
  - `app.js`: 마켓 라우팅, 이탈 쿨다운 추적, 키보드 이벤트, 초기화 연동.
  - `sw.js`: `CACHE_NAME = 'fc-star-v460'`, 신규 애셋 캐싱.
  - `tests/quiz_subjective.test.cjs`: 버전 정합성 assertion 유연화.
  - `tests/market_mode.test.cjs`: 신규 생성.
  - `.agents/progress.md`: 진행 상태 갱신.
  - `.agents/log.md`: 신규 작업 로그 추가.
* **검증 결과**:
  - Node.js 구문 검사(`market.js`, `deck.js`, `app.js`, `sw.js`, `quiz.js`, `player_data.js`): Syntax OK 100% PASS.
  - 기존 4종 회귀 테스트(`cloud_save_throttle`, `achievements_reconciliation`, `position_match_goal_bonus`, `quiz_subjective`): 100% PASS.
  - 이적시장 모드 종합 테스트(`tests/market_mode.test.cjs`): 100% ALL PASS.
* **최종 상태**: 완료 (Git 커밋/푸시는 사용자 지시 대기)

### ⚽ '도안 리츠' 스페셜 등급 선수 카드 생성 (OVR 91, AM) 및 동기화 (2026-10-18)
* **날짜·시간**: 2026-10-18 12:33 (KST)
* **요청 요약**: 도안리츠 오버롤 91, 스페셜 등급, 포지션은 AM
* **수행 내용**:
  1. **신규 카드 데이터 등록 (`player_data.js`)**:
     - `ritsu_doan` 스페셜(special) 카드 객체 추가.
     - 이름: 도안 리츠, 오버롤: 91, 포지션: AM (공격형 미드필더), 국적: Japan, 소속 클럽: FREIBURG.
     - 6대 스탯: PAC 89, SHO 90, PAS 88, DRI 91, DEF 62, PHY 82 (저돌적인 우측면 돌파, 전매특허 왼발 감아차기 슈팅 및 탈압박, 왕성한 수비 가담 반영).
     - 이미지: `player2/도안 리츠.png` 연동 (파일 실재 확인 완료).
     - 테마: 스페셜 프리셋 (`primary: "#141414"`, `secondary: "#e00028"`, `glow: "#ff2a55"`).
  2. **PWA 캐시 버전 및 브라우저 캐시 쿼리 상향**:
     - `index.html`: `player_data.js?v=1.89`
     - `sw.js`: PWA 서비스 워커 `CACHE_NAME = 'fc-star-v459'`
  3. **`선수데이터.csv` 엑셀 데이터 동기화**:
     - `convert_js_to_csv.py` 실행을 통해 총 108명 선수 데이터 완벽 동기화 완료 (109행).
  4. **테스트 스위트 보강 (`tests/quiz_subjective.test.cjs`)**:
     - 서비스 워커 `CACHE_NAME` 검증식을 정규식으로 유연화하여 향후 버전 상향 시에도 회귀 무결성 유지.
* **변경 파일**:
  - `player_data.js`: `ritsu_doan` 카드 객체 신규 등록.
  - `index.html`: `player_data.js?v=1.89` 캐시 쿼리 버전 상향.
  - `sw.js`: `CACHE_NAME = 'fc-star-v459'` PWA 버전 상향.
  - `선수데이터.csv`: 108번째 도안 리츠 레코드 동기화 (총 109행).
  - `tests/quiz_subjective.test.cjs`: PWA 캐시 버전 정규식 검증 고도화.
  - `.agents/progress.md`: 현재 작업 상태 갱신.
  - `.agents/log.md`: 신규 작업 로그 추가.
* **검증 결과**:
  - Node.js 구문 검사(`node --check`): `player_data.js`, `sw.js` 문법 오류 없음 (100% PASS).
  - CSV 정합성: 헤더 포함 총 109행, 도안 리츠 행 데이터 및 6대 세부 스탯 100% 일치 확인.
  - 전체 회귀 테스트 4종(`cloud_save_throttle`, `achievements_reconciliation`, `position_match_goal_bonus`, `quiz_subjective`): 100% PASS.
  - `git diff --check`: 포맷/공백 결함 0건 통과.
* **최종 상태**: 완료 (Git 커밋/푸시는 사용자 지시 대기)

### 📅 단어 퀴즈 목·금 복습일 객관식 / 타 요일 주관식 분기 처리 (2026-10-18)
* **날짜·시간**: 2026-10-18 12:26 (KST)
* **요청 요약**: 목금은 복습일 이므로 기존처럼 객관식으로 처리
* **수행 내용**:
  1. **요일별 퀴즈 출제 모드 분기 연동 (`quiz.js`)**:
     - `renderQuizCurrent()` 내부에서 `isMultipleChoice = typeof isReviewDay === 'function' ? isReviewDay() : false`로 설정.
     - 목요일(4) 및 금요일(5)인 복습일(`isReviewDay() === true`)에는 기존과 동일하게 4지선다형 객관식 보기(`quizChoicesWrapper`)를 출력하고, 타 요일(토, 일, 월, 화, 수)에는 주관식 직접 입력(`quizInputWrapper`) 모드로 자동 분기되도록 구현.
  2. **활성화 세트 및 모드 안내 토스트 연동 (`quiz.js`)**:
     - `showQuizSetToast()` 함수에서 목·금요일 복습일인 경우 `(4지선다 객관식)`을, 그 외 요일에는 `(주관식 직접 입력)` 모드 설명 문구를 세트 이름 뒤에 표시하여 사용자 혼선을 예방.
  3. **PWA 캐시 버전 상향**:
     - `index.html`: `quiz.js?v=1.7` 캐시 버전 갱신.
     - `sw.js`: PWA 서비스 워커 `CACHE_NAME = 'fc-star-v458'` 상향.
* **변경 파일**:
  - `quiz.js`: `isMultipleChoice = isReviewDay()` 연동 및 `showQuizSetToast` 모드 안내 보강.
  - `index.html`: `quiz.js?v=1.7` 캐시 쿼리 버전 상향.
  - `sw.js`: PWA 캐시 버전 상향 (`fc-star-v458`).
  - `tests/quiz_subjective.test.cjs`: 목·금 객관식(`true`) / 타 요일 주관식(`false`) 요일별 분기 단위 테스트 추가.
  - `.agents/progress.md`: 현재 작업 및 이전 작업 진행 상태 최신화.
  - `.agents/log.md`: 신규 작업 로그 추가.
* **검증 결과**:
  - Node.js 구문 검사(`node --check`): `quiz.js`, `sw.js` 오류 0건 (100% PASS).
  - 단위 및 통합 테스트(`tests/quiz_subjective.test.cjs`): 목·금 객관식 분기, 타 요일 주관식 분기, 정답 채점 엔진 100% 통과.
  - `git diff --check`: 포맷/공백 결함 0건 통과.
* **최종 상태**: 완료

### 📝 단어 퀴즈 객관식에서 주관식으로 전환 및 채점 엔진 고도화 (2026-10-18)
* **날짜·시간**: 2026-10-18 12:19 (KST)
* **요청 요약**: 단어 퀴즈를 객관식에서 주관식으로 변경
* **수행 내용**:
  1. **주관식 모드 전면 전환 (`quiz.js`)**:
     - `renderQuizCurrent()` 내부 `isMultipleChoice = false`로 전환하여 4지선다형 객관식 보기 컨테이너(`quizChoicesWrapper`)를 숨기고 한국어 뜻 직접 입력 필드(`quizInputWrapper`) 및 제출 버튼(`btnQuizSubmit`)을 표시하도록 구현.
     - 문제 전환 시 안내 라벨을 "다음 영어 단어의 뜻을 입력하세요"로 동적 렌더링하고 입력창 포커스 자동 활성화.
  2. **한국어 정답 검증 엔진(`checkSingleKoreanAnswer`) 유연성 대폭 강화**:
     - `cleanStr`: 문장부호, 물결표뿐만 아니라 대괄호(`[...]`) 기호까지 정규화 필터링 처리.
     - `getOptions`: 소괄호 `(...)` 및 대괄호 `[...]` 내부/외부 텍스트 추출 및 분리 파싱 지원.
     - `stem` 어미 완화 엔진 고도화: 한글 유니코드 음절 연산을 통해 명사형 전성 어미 `ㅁ` 받침을 자동 분리(예: '만남' -> '만나', '이김' -> '이기', '봄' -> '보')하고 `임|됨` 어미 변형을 지원하여 다양한 자연스러운 한국어 입력의 정답 인정 범위 확장.
  3. **사용자 경험(UX) 개선 및 단축키 연동**:
     - `app.js`: 단어 퀴즈 입력창(`quizAnswerInput`)에서 한글 조합 중(`e.isComposing || e.keyCode === 229`) Enter 입력 시 중복 제출되는 브라우저 이벤트 버그 차단.
     - `quiz.js`: 모름(Pass) 정답 피드백 알림창(`quizFeedbackBox`) 표시 시 화면 클릭뿐만 아니라 키보드 Enter/스페이스바로 즉시 다음 문제로 넘어갈 수 있도록 이벤트 리스너 연동.
  4. **PWA 캐시 및 브라우저 버전 상향**:
     - `index.html`: `quiz.js?v=1.6`, `app.js?v=3.8` 캐시 버전 갱신.
     - `sw.js`: PWA 서비스 워커 `CACHE_NAME = 'fc-star-v457'` 상향.
* **변경 파일**:
  - `quiz.js`: 주관식 모드 플래그 변경, 채점 엔진 유니코드 어미 분리/대괄호 파싱 추가, 피드백 키보드 이벤트 지원.
  - `app.js`: 퀴즈 엔터 키 이벤트 한글 IME 조합 중복 방지 가드 추가.
  - `index.html`: `quiz.js` 및 `app.js` 캐시 쿼리 버전 상향.
  - `sw.js`: PWA 캐시 버전 상향 (`fc-star-v457`).
  - `tests/quiz_subjective.test.cjs`: 주관식 전환 및 정답 채점 20여 가지 케이스 단위/통합 테스트 스위트 생성.
  - `.agents/progress.md`: 현재 작업 진행 및 완료 상태 갱신.
  - `.agents/log.md`: 작업 로그 기록.
* **검증 결과**:
  - Node.js 구문 검사(`node --check`): `quiz.js`, `app.js`, `sw.js` 오류 0건 (100% PASS).
  - 단위 및 통합 테스트(`tests/quiz_subjective.test.cjs`): 주관식 모드 활성화, 20여 가지 한국어 어근/어미/괄호 채점 케이스, IME 가드, 피드백 키보드 조작, 버전 일치 100% 통과.
  - 기존 회귀 테스트 3종(`cloud_save_throttle.test.cjs`, `achievements_reconciliation.test.cjs`, `position_match_goal_bonus.test.cjs`): 100% PASS.
  - `git diff --check`: 포맷/공백 결함 0건 통과.
* **최종 상태**: 완료

### ⚽ '데이비드 베컴' 전설 등급 선수 카드 생성 (OVR 92, AM) 및 동기화 (2026-10-12)
* **요청 요약**: 베컴 전설카드 생성 (오버롤 92, 포지션 AM)
* **수행 내용**:
  1. **신규 카드 데이터 등록 (`player_data.js`)**:
     - `david_beckham` 전설(legend) 카드 객체 추가.
     - 이름: 데이비드 베컴, 오버롤: 92, 포지션: AM (공격형 미드필더), 국적: England, 소속 클럽: MANCHESTER UTD.
     - 6대 스탯: PAC 87, SHO 90, PAS 95, DRI 89, DEF 72, PHY 85 (세계 최고의 프리킥 및 택배 크로스/패스 95, 감아차기 슛 90, 13km 활동량 피지컬 85 반영).
     - 이미지: `player2/베컴.webp` (잉글랜드 캡틴 7번 이미지 실재 파일 연동).
     - 테마: 레전드 골드 프리셋 (`primary: "#000000"`, `secondary: "#c39e5c"`, `glow: "#ffd700"`).
  2. **PWA 캐시 버전 및 브라우저 캐시 쿼리 상향**:
     - `index.html`: `player_data.js?v=1.88`
     - `sw.js`: `CACHE_NAME = 'fc-star-v456'`
  3. **엑셀 호환 CSV 동기화 (`선수데이터.csv`)**:
     - `convert_js_to_csv.py` 스크립트를 통해 전체 107명 선수(헤더 포함 108행) 데이터 일괄 동기화 완료.
  4. **무결성 및 회귀 검증**:
     - `scratch/verify_david_beckham.py`: JS 괄호/구문, 이미지 존재, CSV 108행 및 세부 스탯 100% 일치, HTML/SW 캐시 버전 일치 검증 PASS.
     - `node --check player_data.js`, `node --check sw.js`: 문법 구문 검사 통과.
     - 전체 회귀 테스트 3종(`achievements_reconciliation`, `cloud_save_throttle`, `position_match_goal_bonus`): 100% PASS.
* **변경 파일**:
  - `player_data.js`
  - `index.html`
  - `sw.js`
  - `선수데이터.csv`
  - `.agents/progress.md`
  - `.agents/log.md`
* **검증 결과**: 전체 정합성 및 무결성 검증 100% PASS
* **최종 상태**: 작업 완료 및 GitHub origin/main 푸시 완료

### 🛠️ 1일 1회 3 FP 포인트 지급 및 클라우드 동기화 결함 완벽 수정 (2026-10-07)
* **요청 요약**: 1일 1회 3 FP 포인트 지급 시스템 문제 확인 및 완벽 수정 조치.
* **수행 내용**:
  1. **날짜 문자열 표준 정규화 함수 구현 (`js/state.js`)**:
     - `normalizeDateString()` 및 `getTodayDateNormalized()` 함수를 구현하여 브라우저/OS별(Chrome, iOS Safari, Android) 날짜 표기 파편화(끝 마침표, 공백, 0패딩, ISO 등)를 YYYY-MM-DD 형식으로 안전하게 통일.
  2. **`isSyncingData` 플래그 간섭 해제 및 즉각 클라우드 백업 보장 (`js/auth.js`)**:
     - `syncUserDataOnLogin` 내부에서 상태 하이드레이션 및 3 FP 지급, 로컬 저장 후 `window.isSyncingData = false`를 먼저 정상 해제하여 `saveUserProgress(true, true)`가 가드에 걸려 차단되던 심각한 결함을 원천 해결.
  3. **데이터 절약 모드 2차 지연 백업 지원 (`js/auth.js`)**:
     - 2.5초 지연 안전 백업에도 `saveUserProgress(false, true)`로 `isLoginBackup = true` 플래그를 전달하여 데이터 절약 모드 유저도 클라우드 백업이 정상 작동하도록 보장.
  4. **동기화 충돌 모달 [로컬로 덮어쓰기] 3 FP 지급 연동 (`js/auth.js`)**:
     - `btnOverwrite.onclick` 핸들러에 오늘 첫 로그인 검사 및 3 FP 지급, 로컬 반영, `saveUserProgress(true, true)` 즉시 실행을 연동하여 로컬 선택 시 보상이 증발하던 문제 해결.
  5. **동기화 충돌 모달 [클라우드 불러오기] 새로고침 타이밍 보강 (`js/auth.js`)**:
     - `btnLoad.onclick`에서 데이터 동기화 및 클라우드 백업이 완료된 후 안전하게 새로고침되도록 대기 시간 보강.
  6. **PWA 캐시 버전 및 스크립트 캐시 쿼리 상향**:
     - `index.html`: `js/state.js?v=3.7`, `js/auth.js?v=2.84`
     - `sw.js`: `CACHE_NAME = 'fc-star-v455'`
* **변경 파일**:
  - `js/state.js`
  - `js/auth.js`
  - `index.html`
  - `sw.js`
  - `.agents/progress.md`
  - `.agents/log.md`
* **검증 결과**:
  - `scratch/verify_login_reward_fix.py`: 구문 무결성 및 4대 핵심 로직 순서 검증 100% 통과.
  - `scratch/test_login_reward_scenarios.py`: 5대 핵심 시나리오(어제 유저 접속 +3 FP, 당일 재접속 중복 방지, 기기별 포맷 정규화, 신규 유저, 레거시 백업 유저) 100% 통과.
  - `git diff --check`: 트레일링 공백 및 충돌 마커 없음 확인 완료.
* **최종 상태**: 수정, 단위 검증, Git 커밋 및 GitHub 원격 저장소 푸시 완료 (`f767d64`)

### 🔄 데이터 동기화 모달 비교창 순서 변경 및 PWA v454 배포 (2026-10-05)
* **요청 요약**: 데이터 동기화 모달(`syncConflictModal`) 내 로컬/클라우드 비교 카드 순서를 하단 액션 버튼 순서(왼쪽: 클라우드 불러오기, 오른쪽: 로컬로 덮어쓰기)와 일치하도록 변경.
* **수행 내용**:
  1. **UI 레이아웃 순서 정렬 (`index.html`)**:
     - 기존 [현재 기기(로컬)] [클라우드(서버)]로 되어 있던 2단 그리드 카드의 배치 순서를 **[클라우드(서버) - 청록색]** 좌측, **[현재 기기(로컬) - 핑크색]** 우측으로 교체.
     - 하단의 2단 액션 버튼(`btnSyncLoadCloud` [클라우드 불러오기] / `btnSyncOverwriteCloud` [로컬로 덮어쓰기]) 및 설명 안내문 순서와 수직적으로 완벽히 일치시켜 시각적 인지 부조화 해소.
  2. **PWA 캐시 버전 상향 (`sw.js`)**:
     - `CACHE_NAME = 'fc-star-v454'` 상향.
* **변경 파일**:
  - `index.html`
  - `sw.js`
  - `.agents/progress.md`
  - `.agents/log.md`
* **검증 결과**:
  - DOM 요소 위치 검증: `conflictCloudPoints` < `conflictLocalPoints`, `btnSyncLoadCloud` < `btnSyncOverwriteCloud` 100% PASS.
  - JS 핵심 파일 괄호 및 문법 검사 100% PASS.
* **최종 상태**: 완료 (PWA v454 배포 준비).
* **요청 요약**: 국대모드 토너먼트(월드컵 32강, 아시안컵 16강) 시작 시 단순 무작위 셔플 대신 시드별 배치 알고리즘 적용 (대진표 UI 시드 배지는 미표시 유지).
* **수행 내용**:
  1. **시드 포트 데이터베이스 구축 (`js/national_data.js`)**:
     - `NATIONAL_WORLD_POTS`: 32강용 Pot 1(플레이어+엘리트6+포르투갈), Pot 2(네덜란드/이탈리아/벨기에 등 강호 8팀), Pot 3(북중미/아프리카/유럽 8팀), Pot 4(유럽/아시아 도전자 8팀).
     - `NATIONAL_ASIA_POTS`: 16강용 Pot 1(플레이어+숙적 라이벌+이란+사우디), Pot 2(호주/카타르/우즈벡/이라크), Pot 3(UAE/오만/요르단/바레인), Pot 4(중국/쿠웨이트/인도네시아/태국).
  2. **시드별 브라켓 생성 알고리즘 구현 (`js/national.js`)**:
     - `generateSeededNationalTeams(playerNationId, tournamentId, size)` 구현.
     - **1번 시드 (플레이어)**: 항상 상반부 최상단(Match 0) Home에 배치되어 1라운드에서 Pot 4 도전자와 경기.
     - **2번 시드 (최강 보스/숙적 라이벌)**: 항상 하반부 최하단(Match 15 / Match 7) Home에 배치되어 **결승전(Final) 이전 조우 가능성 0%** 보장 (한일전 결승 성사).
     - **3, 4번 시드**: 4강(준결승)에서 각각 1, 2번 시드와 맞붙도록 분산 배치.
     - **1라운드 매칭 원칙**: `Pot 1 vs Pot 4`, `Pot 2 vs Pot 3` 공식 준수.
     - 포트 내에서는 무작위 셔플을 통해 매 시즌 새로운 대진 생성.
     - `startNationalTournament()` 함수에 완전 연동.
  3. **PWA 캐시 및 브라우저 버전 상향**:
     - `index.html`: `js/national_data.js?v=1.3`, `js/national.js?v=3.14`
     - `sw.js`: `CACHE_NAME = 'fc-star-v453'`
* **변경 파일**:
  - `js/national_data.js`
  - `js/national.js`
  - `index.html`
  - `sw.js`
  - `.agents/progress.md`
  - `.agents/log.md`
* **검증 결과**:
  - `scratch/test_national_seeding.py`:
    - 아시안컵(16강) 100회 시뮬레이션(플레이어 1번 시드 Match 0, 라이벌 2번 시드 Match 7, 1R 상대 Pot 4, 결승 전 조우 0회, 중복 없음) 100% PASS.
    - 월드컵(32강) 100회 시뮬레이션(플레이어 1번 시드 Match 0, 엘리트 2번 시드 Match 15, 결승 전 조우 0회, 중복 없음) 100% PASS.
    - JS 파일 괄호 무결성 및 캐시 버전 일치 100% PASS.
  - `scratch/verify_rp_reset_system.py`: 전 시스템 회귀 테스트 100% PASS.
* **최종 상태**: 구현 및 검증 완료 (PWA v453 배포 준비).
* **요청 요약**: 챔스리그(UCL / ACL) 상대팀의 OVR 설정 및 동적 스케일링 알고리즘 분석 및 브리핑 요청.
* **수행 내용**:
  1. **챔스 토너먼트 생성 알고리즘 분석 (`js/acl.js`)**:
     - `resetAclStateData()`: EPL(UCL) 및 K리그/J리그(ACL) 모드별 16강 상대팀 OVR 산출 규칙 전수 분석.
     - `updateAclPlayerTeamOvr()`: 플레이어 덱 변동 및 자국 리그 순위표 OVR 실시간 동기화 메커니즘 확인.
  2. **기준 OVR 산출 방식 확인 (`js/match_algorithm.js`)**:
     - `getPlayerTop20Ovr()`: 덱 내 각성 포함 상위 11장 카드의 평균 OVR(기본 99 캡)을 기준으로 삼는 기준점 확인.
     - `calculateFinalMatchOvrs('neutral')`: 홈/어웨이 어드밴티지 및 분위기 보정이 배제되는 중립 경기 OVR 공식 확인.
  3. **티어별 동적 OVR 스케일링 공식 도출**:
     - UCL: 초강호 보스(`top20Ovr + 1~2`, 하한 88), 강호(`top20Ovr -2~0`, 하한 85), 다크호스(`top20Ovr -6~-2`, 하한 80).
     - ACL: 서아시아 랜덤 보스 1팀(`top20Ovr + 1`, 하한 55), 아시아 강호(`top20Ovr -2~0`, 하한 55), 다크호스(`top20Ovr -10~-2`, 하한 55).
     - 자국 리그 진출팀: 리그 순위표(`leagueTeams`) 실시간 OVR 연동.
* **변경 파일**:
  - `.agents/progress.md`
  - `.agents/log.md`
* **검증 결과**:
  - `js/acl.js`, `js/match_algorithm.js`, `other_teams_data_epl.js`, `other_teams_data.js` 상호 참조 검증 완료.
* **최종 상태**: 브리핑 완료.

### ⚽ '우에다' 스페셜 90 카드 등록 및 DB/CSV 동기화, PWA v452 배포 (2026-10-04)
* **요청 요약**: 우에다 선수 카드(스페셜 등급, 오버롤 90, 포지션 ST)를 신규 등록하고 CSV 및 PWA 캐시 동기화.
* **수행 내용**:
  1. **카드 데이터 등록 (`player_data.js`)**:
     - `ayase_ueda`: 이름 '우에다', 등급 'special', 오버롤 90, 포지션 ST, 국적 Japan, 소속 FEYENOORD
     - 6대 스탯: PAC 88, SHO 91, PAS 80, DRI 85, DEF 48, PHY 87
     - 테마: primary: "#d00027", secondary: "#ffffff", glow: "#ff2a55" (페예노르트 & 스페셜 테마)
     - 이미지: `player2/우에다.png`
  2. **PWA 캐시 및 브라우저 버전 상향**:
     - `index.html`: `player_data.js?v=1.87` 상향
     - `sw.js`: `CACHE_NAME = 'fc-star-v452'` 상향
  3. **선수데이터.csv 동기화**:
     - `convert_js_to_csv.py` 실행을 통해 총 106명 선수 데이터 완벽 동기화.
* **변경 파일**:
  - `player_data.js`
  - `index.html`
  - `sw.js`
  - `선수데이터.csv`
  - `.agents/progress.md`
  - `.agents/log.md`
* **검증 결과**:
  - `scratch/verify_ayase_ueda.py`: JS 구문 무결성, 이미지 파일 확인, CSV 106명 동기화 및 버전 일치 100% PASS.
  - Node.js 구문 검사(`player_data.js`, `sw.js`) 100% PASS.
* **최종 상태**: 완료 (PWA v452 배포 및 origin/main 푸시 완료 `2cc5b2f`)

### 📚 교재 영단어 신규 8개 세트(170단어) 등록 및 PWA v451 배포 (2026-10-03)
* **요청 요약**: WORD 폴더의 교재 단어 이미지(261003~261027 총 8개 세트 16장)를 분석하여 영단어 퀴즈 스케줄러 및 통합 백업 풀에 추가 등록하고 PWA 캐시 갱신.
* **수행 내용**:
  1. **이미지 단어 전사 및 정제 (`WORD/`)**:
     - `261003`: Lesson 1 (261003-1.jpg, 261003-2.jpg) - 봄과 겨울의 변화 및 겨울 놀이 (총 22단어)
     - `261006`: Lesson 2 (261006-1.jpg, 261006-2.jpg) - 네덜란드 튤립 축제 및 국왕의 선물 (총 22단어)
     - `261010`: Lesson 3 (261010-1.jpg, 261010-2.jpg) - 해변 피서 및 피부 보호 (총 22단어)
     - `261013`: Lesson 4 (261013-1.jpg, 261013-2.jpg) - 나무 가을나기 및 영양분/생존 (총 20단어)
     - `261017`: Lesson 5 (261017-1.jpg, 261017-2.jpg) - 연날리기 및 바람/날씨 (총 20단어)
     - `261020`: Lesson 6 (261020-1.jpg, 261020-2.jpg) - 종이접기 및 바람개비/도형 (총 22단어)
     - `261024`: Lesson 7 (261024-1.jpg, 261024-2.jpg) - 토네이도 추적 및 기상 과학 (총 22단어)
     - `261027`: Lesson 8 (261027-1.jpg, 261027-2.jpg) - 풍력 발전기 및 친환경 에너지 (총 20단어)
     - 총 8개 세트, 170단어 전사 완료.
  2. **퀴즈 데이터베이스 등록 (`quiz_data.js`)**:
     - `QUIZ_WORDS_BY_DATE` 객체에 신규 날짜 키(`261003`, `261006`, `261010`, `261013`, `261017`, `261020`, `261024`, `261027`) 총 8개 그룹 등록 완료 (누적 41개 그룹).
     - `QUIZ_WORDS` 전역 백업 풀 배열 하단에 170개 단어 동기화 이식 (기존 821개 -> 총 991개로 확장).
  3. **스케줄러 가이드 문서 최신화 (`.agents/skills/add-quiz-words/quiz_vocabulary_schedule.md`)**:
     - `260922` 가동 기간 종료일(10월 2일) 지정 및 신규 8개 세트 가동 일정/학습 주제 등록.
     - 전역 백업 풀 추가 내역 및 총 단어 수(991단어) 최신화.
  4. **PWA 캐시 무효화 및 브라우저 버전 상향**:
     - `index.html`: `quiz_data.js?v=2.1` 상향
     - `sw.js`: `CACHE_NAME = 'fc-star-v451'` 상향
* **변경 파일**:
  - `quiz_data.js`
  - `.agents/skills/add-quiz-words/quiz_vocabulary_schedule.md`
  - `index.html`
  - `sw.js`
  - `.agents/progress.md`
  - `.agents/log.md`
* **검증 결과**:
  - `scratch/verify_quiz_data.py`:
    - `quiz_data.js` 중괄호/대괄호 완벽 정합성 100% PASS.
    - 날짜 키 41개 및 신규 날짜 키 8개 등록 100% PASS.
    - `QUIZ_WORDS` 총 991단어 정밀 파싱 일치 100% PASS.
* **최종 상태**: 완료 (PWA v451 배포 및 origin/main 푸시 완료)

### ⚽ '다르윈 누네스' 스페셜 90 카드 등록 및 DB/CSV 동기화, PWA v450 배포 (2026-10-03)
* **요청 요약**: 다르윈 누네스 선수 카드(스페셜 등급, 오버롤 90, 포지션 ST)를 신규 등록하고 CSV 및 PWA 캐시 동기화.
* **수행 내용**:
  1. **카드 데이터 등록 (`player_data.js`)**:
     - `darwin_nunez`: 이름 '다르윈 누네스', 등급 'special', 오버롤 90, 포지션 ST, 국적 Uruguay, 소속 LIVERPOOL
     - 6대 스탯: PAC 93, SHO 90, PAS 80, DRI 86, DEF 46, PHY 89
     - 테마: primary: "#c8102e", secondary: "#00b2a9", glow: "#ff2a55" (리버풀 & 스페셜 테마)
     - 이미지: `player2/다르윈 누네스.png`
  2. **PWA 캐시 및 브라우저 버전 상향**:
     - `index.html`: `player_data.js?v=1.86` 상향
     - `sw.js`: `CACHE_NAME = 'fc-star-v450'` 상향
  3. **선수데이터.csv 동기화**:
     - `convert_js_to_csv.py` 실행을 통해 총 105명 선수 데이터 완벽 동기화.
* **변경 파일**:
  - `player_data.js`
  - `index.html`
  - `sw.js`
  - `선수데이터.csv`
  - `.agents/progress.md`
  - `.agents/log.md`
* **검증 결과**:
  - `scratch/verify_darwin_nunez.py`: JS 구문 무결성, 이미지 파일 확인, CSV 105명 동기화 및 버전 일치 100% PASS.
  - `scratch/verify_rp_reset_system.py`: 전체 시스템 회귀 검증 100% PASS.
* **최종 상태**: 완료 (PWA v450 배포 준비 완료)

### 🔄 4대 모드 무제한 초기화 & RP 5 소모 시스템 구축 및 PWA v449 배포 (2026-10-03)
* **요청 요약**: 챔스, 컵, 국대모드, 도전모드의 1일 1회/시즌 1회 초기화 제한을 해제하고 5 RP 소모 시 무제한 초기화/재도전 가능하도록 개편. 단어 퀴즈 풀이 시 1 RP 적립, 우승 시 초기화 차단, 도전모드 당일 1개 라운드 완료 잠금 규칙 적용.
* **수행 내용**:
  1. **신규 재화 RP(Reset Point) 시스템 신설 (`js/state.js`, `js/utils.js`, `js/auth.js`, `db.js`)**:
     - `let userRP = 0;` 전역 상태 선언, LocalStorage `fc_star_user_rp` 및 Firestore 유저 스키마 연동.
     - 상단 헤더 포인트 바에 FP와 RP를 함께 표시 (`FP: 0 | RP: 0`).
     - 개발자 콘솔(`developerSetPoints`)에서 FP 및 RP 수량 개별 조정 기능 추가.
  2. **단어 퀴즈 RP 적립 연동 (`quiz.js`)**:
     - 5문제 1세트 완료 시 난이도(일반/하드)와 무관하게 **항상 +1 RP 적립** (FP는 기존대로 일반 1 FP, 하드 2 FP 지급).
     - 퀴즈 완료 모달에 `+N FP · +1 RP 획득!` 보상 문구 표출.
  3. **FA컵 & 챔피언스리그 무제한 리셋 (`js/cup.js`, `js/acl.js`, `index.html`)**:
     - `hasResetThisSeason` 제한 플래그 삭제.
     - 해당 시즌 우승 시 초기화 엄격 차단 (`🏆 우승한 대회는 초기화할 수 없습니다.`).
     - 미우승 탈락/진행 중 5 RP 소모로 16강 첫 라운드로 즉시 재도전 (`resetCupSeasonWithRP`, `resetAclSeasonWithRP`).
     - 모달/UI 버튼 텍스트 `초기화 (5 RP)` 변경.
  4. **국가대표 모드 무제한 리셋 (`js/national.js`)**:
     - `state.resetUsed` 일회성 제한 제거.
     - 우승(챔피언 등극) 시 초기화 차단 가드 적용.
     - 미우승 시 대진표 상단에 `초기화 (5 RP)` 버튼을 상시 노출하여 5 RP 소모로 32강 재도전 가능.
  5. **도전 모드 무한 재도전 & 1일 1라운드 개방 잠금 (`js/friendly.js`)**:
     - 무료 1회 실패 후 5 RP 소모 시 찬스 5% 보너스와 함께 **무한 재도전** 가능.
     - 패배 시 `challengeDailyRetryUsed = false`를 유지하여 RP만 있으면 계속 재도전 가능.
     - 승리(클리어) 시 `challengeDailyRetryUsed = true`로 전환하여 **당일 1개 라운드만 완료**되고 추가 도전은 다음 날 개방되도록 제어.
  6. **PWA 캐시 및 릴리즈 노트 배포 (`sw.js`, `js/update_data.js`, `index.html`)**:
     - `sw.js` PWA 서비스 워커 `CACHE_NAME = 'fc-star-v449'` 상향.
     - `js/update_data.js` v3.5.0 (`UNLIMITED RESET & RP SYSTEM`) 릴리즈 노트 등록.
     - `index.html` 스크립트 쿼리 버전 상향.
* **변경 파일**:
  - `js/state.js`
  - `js/utils.js`
  - `quiz.js`
  - `js/cup.js`
  - `js/acl.js`
  - `js/national.js`
  - `js/friendly.js`
  - `js/auth.js`
  - `db.js`
  - `index.html`
  - `sw.js`
  - `js/update_data.js`
  - `reset_limit_rp_plan.md`
  - `.agents/progress.md`
  - `.agents/log.md`
* **검증 결과**:
  - `scratch/verify_rp_reset_system.py`: JavaScript 11개 핵심 파일 괄호/구문 무결성, 정적 소스코드 규칙, 퀴즈 보상 적립 및 4대 모드 초기화 시뮬레이션 100% ALL PASS.
* **최종 상태**: 완료 (PWA v449 배포 완료)

### 👑 구단 주장(Captain) 선발 출전 OVR +1 & 6대 스탯 +1 보너스 시스템 구축 및 PWA v448 배포 (2026-10-01)
* **요청 요약**: 구단 주장(Captain)이 선발 베스트 11에 출전할 때 OVR +1 및 6대 능력치 +1 보너스를 적용하고 피치 UI, 팀 평균 스탯, 경기 찬스 계산 엔진에 완벽 연동.
* **수행 내용**:
  1. **매치 엔진 및 스탯 계산 보너스 연동 (`js/match_algorithm.js`, `js/utils.js`)**:
     - `getCaptainStatBonus(card, cardId)` 헬퍼 구현: 주장의 선발 베스트 11(`squadFormation`) 기용 여부를 검증하여 선발 출전 시 +1, 벤치/출전대기 시 0 반환.
     - `getPlayerPureOvr()`: 선발 주장 순수 OVR 산출 시 +1 가산.
     - `getTeamAverageStat()`, `getGoalTeamAverageStat()`: 6대 핵심 스탯(PAC, SHO, PAS, DRI, DEF, PHY) 팀 평균 산출 시 선발 주장 스탯에 +1 보너스 합산.
     - `getGoalCalculationStat()`: 경기 시뮬레이션 중 주장의 득점/도움/수비 찬스 산출 시 +1 보너스 반영.
  2. **포메이션 피치 및 주장 관리 UI 고도화 (`js/squad.js`, `index.html`)**:
     - `renderSquadFormation()`: 피치 위 미니 카드 OVR 배지 및 `totalOvr` 합산에 주장 보너스 +1 반영.
     - `updateCaptainSelectorUI()`: 주장 선발 출전 시 `👑 주장 버프 활성(OVR+1 Buff)` 배지 표출, 선발 제외(출전 대기 ⏳) 시 안전 안내.
     - `index.html`: 주장 설정 현황판에 주장 효과 설명 가이드라인 추가.
  3. **버전 상향 및 릴리즈 노트 등록 (`js/update_data.js`, `sw.js`, `index.html`)**:
     - `js/update_data.js`: `v3.4.5` (`CAPTAIN OVR BOOST`) 릴리즈 노트 추가.
     - `sw.js`: PWA 서비스 워커 `CACHE_NAME = 'fc-star-v448'` 상향.
     - `index.html`: 스크립트 쿼리 버전 상향 (`squad.js?v=3.2`, `match_algorithm.js?v=3.7`, `utils.js?v=1.2`, `update_data.js?v=2.84`).
* **변경 파일**:
  - `js/match_algorithm.js`
  - `js/utils.js`
  - `js/squad.js`
  - `index.html`
  - `js/update_data.js`
  - `sw.js`
  - `.agents/progress.md`
  - `.agents/log.md`
* **검증 결과**:
  - `scratch/verify_captain_boost.py`: 구문 및 참조 검증, 주장 선발 출전 시 OVR/스탯 +1, 출전대기 시 미적용 방어, 피치/팀평균 OVR 일관성 검증 100% PASS.
* **최종 상태**: 완료 (PWA v448 배포 준비 완료)

### 👑 도전모드 슈퍼(SUPER) 카드 수집 기반 최종 보스전 동적 개방 시스템 구축 및 PWA v447 배포 (2026-10-01)
* **요청 요약**: 모든 슈퍼카드를 보유하고 있을 때만 시즌 최종 보스(10R)가 잠기고 준비 중으로 표기되도록 전환.
* **수행 내용**:
  1. **슈퍼 카드 보유 현황 동적 판정 헬퍼 구현 (`js/friendly.js`)**:
     - `getAllSuperCards()`: `CARDS_DATABASE` 내 `rarity === 'super'`인 전체 슈퍼 카드 목록 동적 반환 (현재 5종).
     - `getUncollectedSuperCards()`: 내 덱(`playerDeck`)에 미보유 중인 슈퍼 카드 목록만 필터링.
     - `hasAllSuperCards()`: 미보유 슈퍼 카드가 0장이면 `true` 반환.
  2. **10R 최종 보스전 동적 잠금 알고리즘 개편 (`js/friendly.js`)**:
     - `isChallengeBossLocked()`를 `challengeStage === 10 && hasAllSuperCards()`로 전면 개편.
     - 미보유 슈퍼 카드가 1장이라도 남아있다면 시즌 번호와 무관하게 10R 최종 보스전이 항상 개방되어 정규 경기 및 우승 영입 진행 가능.
     - 현재 공개된 모든 슈퍼 카드를 보유한 경우에만 10R 진입 시 안전하게 잠금 및 준비 중 모달 안내.
     - 추후 신규 슈퍼 카드가 DB에 등록되는 즉시 별도 코드 수정 없이 10R가 자동으로 즉각 개방되도록 확장성 확보.
  3. **잠금 모달 및 로드맵 쇼케이스 UI 고도화 (`js/friendly.js`)**:
     - 10R 잠금 버튼 텍스트: `시즌 최종 보스전 (신규 슈퍼 카드 준비 중)`.
     - `showChallengeBossLockedModal()`: 현재 공개된 전체 슈퍼 카드 전원 영입 완료 및 차기 슈퍼스타 준비 중 안내.
     - `renderChallengeRoadmap()`: 전종 수집 시 `👑 슈퍼 컬렉션 완성 (ALL CLEAR)` 배지 및 안내 표출, 미보유 카드 존재 시 `⚡ SUPER 선택 영입 (미보유 N명)` 배지 표출.
  4. **인게임 릴리즈 노트 등록 (`js/update_data.js`)**:
     - `v3.4.4` (2026.10.01) 버전 항목 등록 (`badgeText: "DYNAMIC SUPER BOSS LOCK"`).
  5. **PWA 캐시 및 브라우저 버전 최신화**:
     - `index.html`: `js/friendly.js?v=4.5`, `js/update_data.js?v=2.83` 상향.
     - `sw.js`: PWA 서비스 워커 `CACHE_NAME = 'fc-star-v447'` 상향.
  6. **무결성 검증**:
     - `scratch/verify_super_lock.py` 실행: 슈퍼카드 0장 개방, 4장 보유/1장 미보유 개방, 5종 전종 보유 시 잠금, 차기 6번째 카드 추가 시 즉시 개방, HTML/SW 버전 일치 100% PASS.
* **변경 파일**:
  - `js/friendly.js`
  - `index.html`
  - `sw.js`
  - `js/update_data.js`
  - `.agents/progress.md`
  - `.agents/log.md`

### 🏆 도전모드 시즌 3 10R 최종 보스전 정식 개방 & 슈퍼카드 선택 영입 확장 및 PWA v446 배포 (2026-10-01)
* **요청 요약**: 도전모드 시즌 3 최종 보스 개방.
* **수행 내용**:
  1. **시즌 3 10R 최종 보스전 잠금 해제 (`js/friendly.js`)**:
     - `isChallengeBossLocked()`의 잠금 기준을 `challengeSeason >= 3 && challengeStage === 10`에서 `challengeSeason >= 4 && challengeStage === 10`으로 상향 변경하여, 시즌 3의 10스테이지 최종 결전 잠금을 완전히 해제하고 정규 경기 진행 및 우승 처리가 가능하도록 개방.
     - `showChallengeBossLockedModal()` 설명 주석 및 안내를 시즌 4 이상 대비용으로 갱신.
  2. **도전모드 로드맵 보상 쇼케이스 카드 UI 갱신 (`js/friendly.js`)**:
     - `renderChallengeRoadmap()` 내 쇼케이스 UI를 확장하여, 시즌 2~3 진행 중에는 '⚡ SUPER 선택 영입 (★6각성)' 배지와 함께 "원하는 슈퍼(SUPER) 선수 선택 영입 (실질 OVR 100)" 안내를 직관적으로 표출.
     - 차기 시즌 4 이상에서만 미공개('??? (시즌 4 특별 보상)') 상태로 노출되도록 분기 조건 최적화.
  3. **인게임 릴리즈 노트 등록 (`js/update_data.js`)**:
     - `v3.4.3` (2026.10.01) 버전 항목 추가 (`badgeText: "CHALLENGE SEASON 3 BOSS UNLOCK"`).
  4. **PWA 캐시 및 브라우저 버전 상향**:
     - `index.html`: `js/friendly.js?v=4.4`, `js/update_data.js?v=2.82` 상향.
     - `sw.js`: PWA 서비스 워커 `CACHE_NAME = 'fc-star-v446'` 상향.
  5. **테스트 콘솔 스크립트 갱신 (`콘솔코드_2.txt`)**:
     - 10스테이지 점프 스크립트의 로그 출력 및 설명을 시즌 3 및 슈퍼카드 영입 지원 문구로 개선.
  6. **무결성 검증**:
     - `scratch/verify_season3_boss.py` 스크립트 실행: 시즌 1~3 잠금 해제(False) 및 시즌 4 잠금(True) 시뮬레이션, HTML/SW 캐시 버전 일치, 슈퍼카드 5종(S메시, S음바페, S기성용, S손흥민, S김승규) 추출 100% PASS.
* **변경 파일**:
  - `js/friendly.js`
  - `index.html`
  - `sw.js`
  - `js/update_data.js`
  - `콘솔코드_2.txt`
  - `.agents/progress.md`
  - `.agents/log.md`

### 📊 리그별 상대팀 OVR MAX 값 조회 및 분석 (2026-09-30)
* **요청 요약**: 리그별 상대팀 OVR MAX 값 조회.
* **수행 내용**:
  1. **정규 리그 다이내믹 스케일링 최대 OVR 상한(Cap) 분석**:
     - `LEAGUE_CONFIGS[leagueId].maxOvrCap` 및 `resetLeagueSeasonState()` 분석:
       - **K리그 1 (`kleague1`)**: 최대 **95**
       - **J1리그 (`jleague`)**: 최대 **97**
       - **프리미어리그 (`epl`)**: 최대 **99**
  2. **1년차 기본 프리셋(Preset) 기준 리그별 상대팀 최고 OVR 팀 분석**:
     - **K리그 1**: **80** (울산 HD)
     - **J1리그**: **81** (비셀 고베)
     - **프리미어리그**: **95** (맨체스터 시티)
  3. **토너먼트 및 부가 모드(FA컵, ACL/UCL, 도전 모드) OVR MAX 비교 정리**:
     - FA/카라바오컵: 각 리그와 동일한 maxCap (95 / 97 / 99)
     - ACL: 서아시아 알 힐랄 (81)
     - UCL: 레알 마드리드 / 맨체스터 시티 (95)
     - 도전모드 10단계: 최종 보스 레알 마드리드 (98)
* **변경 파일**:
  - `.agents/progress.md`
  - `.agents/log.md`

### 🌟 '루크먼' 스페셜 등급 (OVR 89, LW, ATLETICO MADRID) 신규 카드 등록 및 PWA v445 배포 (2026-09-30)
* **요청 요약**: 루크먼 선수 생성 (스페셜 등급, 오버롤 89, 아틀레티코 마드리드) 및 깃 푸시.
* **수행 내용**:
  1. **신규 카드 데이터 등록 및 수정 (`player_data.js`)**:
     - 카드 ID: `ademola_lookman`
     - 선수명: `루크먼`
     - 오버롤(OVR): `89`
     - 포지션: `LW`
     - 국적: `Nigeria` (`https://flagcdn.com/w40/ng.png`)
     - 소속 클럽: `ATLETICO MADRID`
     - 이미지: `player2/루크먼.webp` (존재 파일 연결)
     - 희귀도: `special`
     - 테마: primary: `"#cb3524"`, secondary: `"#272e61"`, glow: `"#ff3e6c"` (아틀레티코 마드리드 로히블랑코 테마)
     - 6대 스탯: `PAC 92, SHO 88, PAS 83, DRI 90, DEF 44, PHY 75`
     - 선수 설명: 폭발적인 순간 가속도와 화려한 양발 드리블, 치명적인 결정력으로 유럽 무대를 평정한 아틀레티코 마드리드의 나이지리아 특급 윙어 루크먼입니다. 수비진의 타이밍을 빼앗는 감각적인 탈압박과 날카로운 감아차기로 경기의 판도를 뒤바꾸는 스페셜 크랙입니다.
  2. **PWA 캐시 및 브라우저 버전 상향**:
     - `index.html`: `player_data.js?v=1.85` 상향.
     - `sw.js`: PWA 서비스 워커 `CACHE_NAME = 'fc-star-v445'` 상향.
  3. **엑셀 시트 동기화 (`선수데이터.csv`)**:
     - `convert_js_to_csv.py` 스크립트를 통해 총 104명 선수 데이터 일괄 변환 동기화 완료 (105행).
  4. **무결성 검증**:
     - `scratch/verify_lookman.py` 실행: 이미지 존재, JS 구문 및 괄호 무결성, CSV 데이터/스탯 일치, HTML 및 SW 버전 일치 100% PASS.
* **변경 파일**:
  - `player_data.js`
  - `index.html`
  - `sw.js`
  - `선수데이터.csv`
  - `player2/루크먼.webp`
  - `.agents/progress.md`
  - `.agents/log.md`

---

### 📦 깃 커밋 및 푸시 완료 (915a8cc) - '모하메드 살라' 전설 등급 (OVR 91, RW, LIVERPOOL) 신규 카드 등록 및 PWA v443 배포 (2026-09-29)
* **요청 요약**: 모하메드 살라 선수 생성 (전설등급, 오버롤 91) 및 깃 푸시.
* **수행 내용**:
  1. main 브랜치 커밋 및 origin/main 원격 저장소 푸시 완료 (커밋 해시: `915a8cc`).
  2. **신규 카드 데이터 등록 (`player_data.js`)**:
     - 카드 ID: `mohamed_salah`
     - 선수명: `모하메드 살라`
     - 오버롤(OVR): `91`
     - 포지션: `RW`
     - 국적: `Egypt` (`https://flagcdn.com/w40/eg.png`)
     - 소속 클럽: `LIVERPOOL`
     - 이미지: `player2/살라.webp` (존재 파일 연결)
     - 희귀도: `legend`
     - 테마: primary: `"#000000"`, secondary: `"#c39e5c"`, glow: `"#ffd700"`
     - 6대 스탯: `PAC 93, SHO 91, PAS 86, DRI 91, DEF 45, PHY 77`
     - 선수 설명: 이집트의 파라오이자 안필드의 영원한 전설, 리버풀의 특급 윙어 모하메드 살라입니다. 폭발적인 가속력과 정교한 왼발 감아차기, 수비진을 허무는 탁월한 드리블로 프리미어리그 득점왕과 챔피언스리그를 제패한 세계 최고의 월드클래스 골잡이입니다.
  3. **PWA 캐시 및 브라우저 버전 상향**:
     - `index.html`: `player_data.js?v=1.83` 상향.
     - `sw.js`: PWA 서비스 워커 `CACHE_NAME = 'fc-star-v443'` 상향.
  4. **엑셀 시트 동기화 (`선수데이터.csv`)**:
     - `convert_js_to_csv.py` 스크립트를 통해 총 103명 선수 데이터 일괄 변환 동기화 완료.
* **변경 파일**:
  - `player_data.js`
  - `index.html`
  - `sw.js`
  - `선수데이터.csv`
  - `player2/살라.webp`
  - `.agents/progress.md`
  - `.agents/log.md`
* **검증 결과**:
  - `scratch/verify_salah.py`를 통해 선수 이미지 파일 존재, `player_data.js` 문법/괄호 무결성, `선수데이터.csv` 데이터 및 스탯 일치, `index.html`/`sw.js` 캐시 버전 일치 검증 100% 통과 (ALL TESTS PASSED).
* **최종 상태**: 완료 (origin/main 푸시 완료)

### 📦 깃 커밋 및 푸시 완료 (cc9407b) - 도전모드 상시 완료 상태 고착 버그 수정 및 PWA v442 배포 (2026-09-29)
* **요청 요약**: 도전모드에서 항상 도전 완료된 상태로 고착되어 있는 버그 해결 및 깃 푸시.
* **수행 내용**:
  1. main 브랜치 커밋 및 origin/main 원격 저장소 푸시 완료 (커밋 해시: `cc9407b`).
  2. **원인 규명**:
     - `js/auth.js`의 `applyUserDataToState(userData)`에서 클라우드(Firestore) 데이터 적용 시 `challengeLastDate`가 오늘 날짜(`getChallengeTodayDateString()`)인지 검증하지 않고, 과거에 완료했던 `challengeDailyFreeUsed`, `challengeDailyRetryUsed` 값(`true`)을 그대로 덮어씀.
     - 직후 `initChallengeState(true)`를 호출하여 `loadChallengeState()` 내부의 날짜 검사 로직까지 건너뛰어져, 과거에 한 번이라도 완료한 유저는 로그인할 때마다 영구히 "오늘의 도전 완료 (내일 다음 경기 가능)"로 잠기게 됨.
     - `app.js`의 `switchMatchSubTab('friendly')`에서 존재하지 않는 함수명(`initFriendlyMatchTab()`)을 호출하여, 친선/도전 서브탭을 눌러도 상태 초기화 및 날짜 검사가 실행되지 않음.
     - 자정 경과 시 일일 도전권을 자동으로 초기화하는 공통 헬퍼(`checkAndResetChallengeDailyState`)가 부재하였고, 경기 시작/승리/패배/우승 시 `challengeLastDate`가 오늘 날짜로 명시적 동기화되지 않음.
  3. **코드 수정**:
     - **`js/state.js`**: 날짜 검증 및 일일 기회 자동 리셋 공통 헬퍼 `checkAndResetChallengeDailyState()` 신규 구현, `loadChallengeState()` 및 `saveChallengeState()`에서 오늘 날짜 동기화 보강.
     - **`js/auth.js`**: `applyUserDataToState(userData)`에서 `userData.challengeLastDate`가 오늘 날짜가 아니면 무료/재도전 사용 여부를 즉시 `false`로 안전 리셋하고 로컬 스토리지에 동기화. `collectCurrentUserProgressData` 및 `buildLegacyProgressFromLocalStorage`에 날짜 유효성 가드 적용.
     - **`js/friendly.js`**: `initChallengeState()`, `updateChallengeButtonState()`, `startChallengeMatchSimulation()` 시작 시점에 `checkAndResetChallengeDailyState()`를 호출하여 항상 최신 당일 기회 상태를 기반으로 UI와 경기 진행이 동작하도록 보장. 재도전 시작, 경기 승리, 경기 패배, 10R 우승, 슈퍼카드 영입 완료 시 `challengeLastDate`를 오늘 날짜로 명시적 갱신.
     - **`app.js`**: `switchMatchSubTab('friendly')` 진입 시 `initChallengeState()`가 정상 호출되도록 함수 연결 수정.
     - **캐시 및 스크립트 버전 상향**: `index.html` (`state.js?v=3.5`, `friendly.js?v=4.3`, `auth.js?v=2.82`, `app.js?v=3.7`), `sw.js` (`CACHE_NAME = 'fc-star-v442'`).
* **변경 파일**:
  - `js/state.js`
  - `js/auth.js`
  - `js/friendly.js`
  - `app.js`
  - `index.html`
  - `sw.js`
  - `.agents/progress.md`
  - `.agents/log.md`
* **검증 결과**:
  - 수정한 5개 파일 구문 및 괄호 무결성 검사(Syntax OK) 통과.
  - `scratch/test_challenge_daily_reset.py`를 통해 5대 핵심 시나리오(과거 완료 유저 로그인 시 일일 도전권 자동 초기화, 당일 완료 상태 보존, 자정 경과 시 자동 리셋, app.js 탭 연동, PWA 캐시 버전 일치) 100% 통과 확인.
* **최종 상태**: 완료 (origin/main 푸시 완료)

---

### 📦 깃 커밋 및 푸시 완료 (07c8091) - 혼다 케이스케 포지션 수정(RW -> AM) 및 v441 배포 (2026-09-28)
* **요청 요약**: 깃 푸시 (혼다 케이스케 선수 포지션 AM 변경 반영).
* **수행 내용**:
  1. main 브랜치 커밋 및 origin/main 원격 저장소 푸시 완료 (커밋 해시: `07c8091`).
  2. **카드 데이터 수정 (`player_data.js`)**:
     - `keisuke_honda`: 포지션 `RW` -> `AM` 수정 및 상단 가이드라인 주석 업데이트.
  2. **PWA 캐시 및 스크립트 버전 상향**:
     - `index.html`: `player_data.js?v=1.82`
     - `sw.js`: `CACHE_NAME = 'fc-star-v441'`
  3. **`선수데이터.csv` 엑셀 시트 자동 동기화 (`convert_js_to_csv.py`)**:
     - 총 102명 선수 데이터 동기화 완료 (혼다 케이스케 포지션 AM 반영).
* **변경 파일**:
  - `player_data.js`
  - `index.html`
  - `sw.js`
  - `선수데이터.csv`
  - `.agents/progress.md`
  - `.agents/log.md`
* **검증 결과**:
  - Node.js 구문 검사(`player_data.js`, `sw.js`) 오류 없음.
  - 회귀 테스트 4종(`national_mode`, `achievements_reconciliation`, `cloud_save_throttle`, `position_match_goal_bonus`) 전부 PASS.
  - `선수데이터.csv` 103행 및 AM 포지션 무결성 확인.
* **최종 상태**: 완료

---

### 📦 깃 커밋 및 푸시 완료 (a8115d3) - 혼다 케이스케(OVR 91, RW) 추가 및 v440 배포 (2026-09-28)
* **요청 요약**: 깃 푸시.
* **수행 내용**:
  1. main 브랜치 커밋 및 origin/main 원격 저장소 푸시 완료 (커밋 해시: a8115d3).
  2. 신규 전설(Legend) 등급 '혼다 케이스케' (OVR 91, RW) 카드 `player_data.js` 등록 및 `선수데이터.csv` 100% 동기화.
  3. PWA 캐시 버전 상향 (v440) 및 정적 리소스 캐시 버스팅 적용 (`player_data.js?v=1.81`).
* **변경 파일**:
  - `player_data.js`
  - `index.html`
  - `sw.js`
  - `선수데이터.csv`
  - `player2/혼다.jpg`
  - `.agents/progress.md`
  - `.agents/log.md`
* **최종 상태**: 완료

---

### ⚽ 전설 등급 '혼다 케이스케' 카드 스펙 조정 (OVR 91, RW) 및 DB·CSV 동기화 (2026-09-28)
* **요청 요약**: 혼다 케이스케 선수 오버롤 91로 수정 및 포지션 RW로 변경.
* **수행 내용**:
  1. **카드 데이터 수정 (`player_data.js`)**:
     - ID: `keisuke_honda`, 이름: `혼다 케이스케`, 등급: `legend`, 오버롤: `91`, 포지션: `RW`
     - 국적: `Japan` (`https://flagcdn.com/w40/jp.png`), 소속: `AC MILAN`
     - 이미지: `player2/혼다.jpg`
     - 6대 스탯: `PAC 88, SHO 92, PAS 91, DRI 89, DEF 60, PHY 87`
     - 설명: "아시아 축구의 상징이자 독보적인 왼발 무회전 프리킥 마스터, 전설의 공격수 혼다 케이스케입니다. AC 밀란의 10번이자 세 차례 월드컵에서 연속 골과 도움을 기록한 불굴의 승부사로, 강력한 피지컬과 날카로운 왼발 킥, 정교한 플레이메이킹으로 측면과 중앙을 지배하는 레전드 윙어입니다."
  2. **PWA 캐시 및 스크립트 버전 상향**:
     - `index.html`: `player_data.js?v=1.81`
     - `sw.js`: `CACHE_NAME = 'fc-star-v440'`
  3. **`선수데이터.csv` 엑셀 시트 자동 동기화 (`convert_js_to_csv.py`)**:
     - 총 102명 선수 데이터로 동기화 완료 (103행).
* **변경 파일**:
  - `player_data.js`
  - `index.html`
  - `sw.js`
  - `선수데이터.csv`
  - `.agents/progress.md`
  - `.agents/log.md`
* **검증 결과**:
  - Node.js 구문 검사(`player_data.js`, `sw.js`) 오류 없음.
  - 회귀 테스트 4종(`national_mode`, `achievements_reconciliation`, `cloud_save_throttle`, `position_match_goal_bonus`) 전부 PASS.
  - `선수데이터.csv` 103행(헤더+102명) 및 스탯 무결성 확인.
* **최종 상태**: 완료

---

### 📦 깃 커밋 및 푸시 완료 (257e12f) - 친구 탭 포인트 순위표 개편 및 v438 배포 (2026-09-27)
* **요청 요약**: 깃푸시.
* **수행 내용**:
  1. main 브랜치 커밋 및 origin/main 원격 저장소 푸시 완료 (커밋 해시: 257e12f).
  2. 친구 탭 상단 유저 목록을 포인트(FP) 기준 순위표(Leaderboard)로 전면 개편.
  3. 실시간 ID 검색, 1~3위 메달, 팀 OVR 계산 연동 및 하단 피치 상세 조회 100% 보존.
  4. PWA 캐시 버전 상향 (v438) 및 정적 리소스 캐시 버스팅 적용.
* **변경 파일**:
  - index.html
  - js/friend.js
  - css/friend.css
  - sw.js
  - .agents/progress.md
  - .agents/log.md
* **최종 상태**: 완료

---

### 🥇 친구 탭 상단 유저 순위표(포인트 기준) 개편 (2026-09-27)
* **요청 요약**: 친구 탭 상단 화면 구성을 순위표 형식으로 변경 (레벨, 포인트, 오버롤 표시) 및 포인트(FP) 기준 정렬 적용.
* **수행 내용**:
  1. `index.html`: 상단 가로 캐러셀 영역을 포인트 순위표 테이블(`table.friend-ranking-table`, `tbody#friendListScroll`)로 개편하고, 순위표 헤더 및 ID 실시간 검색창(`oninput="searchFriend()"`), 클라우드 동기화 새로고침 버튼 배치. 하단 스쿼드 대형 피치 및 상세 전적 영역은 100% 원본 유지.
  2. `js/friend.js`:
     - 전체 유저 정렬 기준을 **포인트(`userPoints`) 내림차순**으로 구현 (동점 시 레벨, 팀 OVR 순).
     - 각 유저 객체에 고유 순위(`_rank`)를 계산하여 부여 (검색 필터 시에도 원래 랭킹 유지).
     - 팀 OVR 계산 헬퍼 함수(`calculateUserTeamOvr`) 구현.
     - 1~3위 메달 배지(🥇, 🥈, 🥉) 및 4위 이상 숫자 배지 표시.
     - 순위표 행 클릭 시 하단 대형 스쿼드 피치 바인딩(`selectFriend`) 및 `.active` 하이라이트 연동.
  3. `css/friend.css`:
     - 글래스모피즘 순위표 테이블, 스티키 헤더, 골드 스크롤바, 메달 배지, OVR 배지, 포인트 골드 폰트, 내 계정(`my-account`) 전용 하이라이트 스타일 구현.
  4. 버전 상향 및 검증:
     - `index.html` (`friend.css?v=1.3`, `friend.js?v=1.3`), `sw.js` (`CACHE_NAME = 'fc-star-v438'`).
     - `node --check` 구문 검사 및 프로덕션 무결성 검증 테스트 전원 PASS.
* **변경 파일**:
  - `index.html`
  - `js/friend.js`
  - `css/friend.css`
  - `sw.js`
  - `.agents/progress.md`
  - `.agents/log.md`
* **최종 상태**: 완료

---

### 🏆 tomy0304 계정 도전모드 진도 업데이트 (시즌 3 8R 대기중) (2026-09-27)
* **요청 요약**: tomy0304 도전모드 상태를 8R 대기중으로 변경.
* **수행 내용**:
  1. 원본 데이터 백업: scratch/tomy0304_backup_before_stage8.json에 변경 전 Firestore 데이터 보관 완료.
  2. Firestore REST API PATCH: fc_star_users/tomy0304 문서의 challengeStage를 8(8R 맨체스터 시티 대기중)로 설정하고, 7R 승리를 반영하여 challengeHistory를 17승 2패(19전), challengeDailyFreeUsed를 False(즉시 무료 도전 가능)로 갱신 완료.
  3. 실시간 검증: check_user_challenge.py tomy0304를 통해 시즌 3 스테이지 8 정상 반영 및 무료 도전권 활성화 확인.
* **변경 파일**:
  - fc_star_users/tomy0304 (Firestore 클라우드 문서)
  - scratch/patch_tomy_challenge_stage8.py
* **최종 상태**: 완료

---

### 📦 깃 커밋 및 푸시 완료 (852b226) - 도전모드 무결성 개편 및 v3.4.2 배포 (2026-09-27)
* **요청 요약**: 깃 푸시 및 로그 기록.
* **수행 내용**:
  1. main 브랜치 커밋 및 origin/main 원격 저장소 푸시 완료 (커밋 해시: 852b226).
  2. 도전모드 세이브/로드/동기화 4대 결함(수화 로컬 덮어쓰기 롤백, 저장 단편화 불일치, 날짜 변경 부수효과, 레거시 공통 키 교차 오염) 전면 수정 및 무결성 실전 검증 완료.
  3. son7 계정 도전모드 시즌 2 스테이지 7 (보스 OVR 98, 상대팀 아스날 FC) 원격 Firestore PATCH 반영 완료.
  4. v3.4.2 릴리즈 노트 등록 및 PWA 캐시 v437 상향 완료.
* **변경 파일**:
  - index.html
  - js/auth.js
  - js/friendly.js
  - js/state.js
  - js/update_data.js
  - sw.js
  - .agents/progress.md
  - .agents/log.md
* **검증 결과**:
  - 실전 무결성 테스트(scratch/test_production_integrity.cjs) 100% PASS.
  - git log 및 원격 저장소 푸시 정상 확인 (852b226).
* **최종 상태**: 완료

---

### 🚀 v3.4.2 버전 업데이트 및 PWA 서비스 워커/스크립트 캐시 상향 (2026-09-27)
* **요청 요약**: 버전 업데이트.
* **수행 내용**:
  1. js/update_data.js: v3.4.2 (2026.09.27) 릴리즈 노트 등록 (도전모드 세이브 무결성 개편, S김승규 정식 출시, 리그별 다이내믹 OVR 상한 차등 적용, 국대 보관함 제외 등).
  2. index.html: js/update_data.js?v=2.81 캐시 버전 상향.
  3. sw.js: PWA 서비스 워커 CACHE_NAME = 'fc-star-v437' 상향.
* **변경 파일**:
  - js/update_data.js
  - index.html
  - sw.js
* **검증 결과**:
  - Node.js 구문 검사 및 실전 시나리오 테스트 100% 통과.
* **최종 상태**: 완료

---

### 🏆 son7 계정 도전모드 진도 업데이트 (시즌 2 스테이지 7) (2026-09-27)
* **요청 요약**: son7 계정의 도전모드 진행상황을 시즌 2 스테이지 7로 수정.
* **수행 내용**:
  1. 원본 데이터 백업: scratch/son7_backup_before_stage7.json에 변경 전 Firestore 데이터 보관 완료.
  2. Firestore REST API PATCH: fc_star_users/son7 문서의 challengeSeason을 2, challengeStage를 7, challengeBossOvr를 98로 설정하고 updatedAt과 localLastUpdated를 최신 타임스탬프로 갱신 완료.
  3. 실시간 검증: check_user_challenge.py son7을 통해 원격 Firestore에 시즌 2 스테이지 7(상대팀: 아스날 FC)이 정상 반영되었음을 확인.
* **변경 파일**:
  - fc_star_users/son7 (Firestore 클라우드 문서)
  - scratch/patch_son7_challenge.py
* **최종 상태**: 완료

---

### 🛡️ 도전모드 세이브/로드/동기화 알고리즘 무결성 점검 및 롤백/불일치 결함 수정 (2026-09-27)
* **요청 요약**: 도전모드 세이브 데이터 알고리즘에 문제가 없는지 확인 및 무결성 검증.
* **발견된 문제점**:
  1. **[Hydration 로컬 덮어쓰기 롤백]**: applyUserDataToState에서 서버의 도전모드 진도를 인메모리에 주입한 직후 initChallengeState()와 initFriendlyMatchState()가 호출되어, 내부에서 loadChallengeState()를 실행함으로써 로컬스토리지의 구버전 진도로 즉각 롤백(강등)되는 치명적 결함 규명.
  2. **[저장 단편화 및 불일치(Desync)]**: saveChallengeState()가 통합 문서(fc_star_user_)를 갱신하지 않고 개별 키만 저장하여, loadLocalGameData() 시 통합 문서의 구버전 데이터가 우선 로드되어 경기 승리 결과가 유실되는 현상 규명.
  3. **[읽기 함수의 쓰기 부수효과]**: loadChallengeState() 날짜 변경 시 인메모리 불완전 상태에서 saveChallengeState()를 호출하던 문제 규명.
  4. **[레거시 공통 키 폴백의 타 계정 교차 오염]**: buildLegacyProgressFromLocalStorage에서 아이디별 키 미존재 시 공통 키로 폴백되어 타 계정의 도전모드 진도가 유출되던 문제 규명.
* **수행 내용**:
  1. js/friendly.js: initChallengeState(skipLoad = false) 및 initFriendlyMatchState(skipLoad = false)에 skipLoad 플래그를 추가하여 하이드레이션 시 로컬스토리지 재조회 차단.
  2. js/auth.js: applyUserDataToState에서 skipLoad = true 전달, buildLegacyProgressFromLocalStorage에서 myId 미존재(게스트) 시에만 공통 키 폴백을 허용하여 계정 간 교차 오염 완전 차단.
  3. js/state.js: saveChallengeState() 실행 시 fc_star_user_ 통합 문서도 실시간 동시 갱신(Dual-Write)하도록 보강, loadChallengeState() 날짜 변경 시 saveChallengeState() 호출 부수효과 제거.
  4. index.html (state.js?v=3.4, friendly.js?v=4.2, auth.js?v=2.81), sw.js (CACHE_NAME = 'fc-star-v436') 상향.
* **변경 파일**:
  - js/friendly.js
  - js/auth.js
  - js/state.js
  - index.html
  - sw.js
  - scratch/test_production_integrity.cjs
* **검증 결과**:
  - 실전 시나리오 단위 검증(scratch/test_production_integrity.cjs, scratch/test_challenge_full_fix.cjs, scratch/test_unified_storage.cjs) 100% 통과.
  - Node.js 구문 검사(node --check) 및 git diff --check 통과.
* **최종 상태**: 완료

---

### 🏆 son7 계정 도전모드 진도 업데이트 (시즌 2 스테이지 6) (2026-09-25)
* **요청 요약**: `son7` 계정의 도전모드 진도를 시즌 2 스테이지 6으로 변경.
* **수행 내용**:
  1. 원본 Firestore 계정 데이터 백업 (`scratch/son7_backup_20260925_221803.json`).
  2. Firestore REST API PATCH를 통해 `fc_star_users/son7` 문서의 `challengeSeason`을 `2`, `challengeStage`를 `6`으로 업데이트하고 `updatedAt` 및 `localLastUpdated` 타임스탬프를 실시간으로 갱신.
* **변경 파일**:
  - `fc_star_users/son7` (Firestore 클라우드 문서)
  - `scratch/get_firestore_son7.py`
  - `scratch/patch_son7_challenge.py`
  - `.agents/progress.md`
  - `.agents/log.md`
* **검증 결과**:
  - Firestore REST API 응답 확인: `challengeSeason: 2`, `challengeStage: 6`, `updatedAt: 2026-09-25T13:18:17.924835Z` 정상 반영 확인.
* **최종 상태**: 완료.

### 🛡️ 다중 아이디 간 진행상황 교차 오염 차단 및 Safety Pre-Sync 레거시 코드 완전 제거 (2026-09-25)
* **요청 요약**: 여러 아이디 간 진행상황(FP, 덱, 도전모드 진도 등) 교차 오염(Cross-Contamination) 발생 문제 해결 및 `syncUserDataOnLogin` 내 `[Safety Pre-Sync]` 레거시 코드 검토·제거.
* **검토 및 분석 결과**:
  1. `[Safety Pre-Sync]` 검토 결과: 과거 단일 로컬스토리지 시절의 임시 코드였으며, 현재 `applyUserDataToState`가 서버의 전체 도전모드 필드를 완전하게 복원하고 있으므로 완전히 불필요함. 오히려 로그인 시점 이전 계정 메모리와 새 계정 서버 데이터를 비교하여 로컬스토리지를 덮어씀으로써 계정 간 오염을 유발하는 원인으로 확인되어 **완전 삭제**.
  2. 다중 계정 교차 오염 원인:
     - 계정 전환/로그아웃/게스트 진입 시 인메모리 전역 변수가 리셋되지 않아 직전 계정의 데이터가 새 계정 문서로 복사됨.
     - 공용 타임스탬프(`fc_star_local_last_updated`)로 인해 다른 계정의 최근 플레이가 새 계정의 동기화 충돌 모달을 오작동시키고, 로컬 선택 시 직전 계정 데이터로 클라우드를 덮어씀.
     - `collectCurrentUserProgressData` 및 `loadChallengeState`의 공용 키 fallback으로 타 계정 데이터가 혼입됨.
* **수행 내용**:
  1. **전역 상태 완전 초기화 (`resetStateToDefault`) 구현 (`js/state.js`)**:
     - FP(0), 레벨(1), 덱({}), 포메이션, 스탯, 업적, 국대, 컵/아챔, 도전모드(시즌1 스테이지1), 친선 등 모든 인메모리 전역 상태를 순수 기본값으로 리셋하는 함수 구현.
     - `loadLocalGameData()`, `handleAuthSubmit()`, `handleGuestPlay()`, `handleLogout()` 시작 시점에 호출하여 인메모리 잔여 오염 100% 원천 차단.
  2. **`syncUserDataOnLogin` 내 `[Safety Pre-Sync]` 완전 삭제 및 타임스탬프 격리 (`js/auth.js`)**:
     - `[Safety Pre-Sync]` 코드 블록(1253~1266) 완전 삭제.
     - `localLastUpdated`를 공용 키 대신 해당 유저의 통합 문서(`fc_star_user_${targetUserId}.localLastUpdated`)에서만 추출하도록 격리하여 엉뚱한 충돌 모달 발생 방지.
  3. **공용 키 Fallback 완전 배제 (`js/auth.js`, `js/state.js`)**:
     - `collectCurrentUserProgressData` 및 `loadChallengeState`에서 공용 키 fallback 조회를 제거하고 인메모리 및 해당 계정 통합 문서 캐시만 사용하도록 일원화.
  4. **PWA 캐시 및 스크립트 버전 상향**:
     - `index.html`: `js/state.js?v=3.3`, `js/auth.js?v=2.80`
     - `sw.js`: `CACHE_NAME = 'fc-star-v435'`
* **변경 파일**:
  - `js/state.js`
  - `js/auth.js`
  - `index.html`
  - `sw.js`
  - `scratch/test_unified_storage.cjs`
  - `.agents/progress.md`
  - `.agents/log.md`
* **검증 결과**:
  - `scratch/test_unified_storage.cjs` (멀티 유저 격리, 상태 하이드레이션, 레거시 마이그레이션, Firestore 1:1 매핑, 다중 계정 교차 오염 차단 시뮬레이션) 5개 단위 테스트 100% PASS.
  - `scratch/verify_initial_cloud_sync.cjs` 초기 클라우드 동기화 테스트 PASS.
* **최종 상태**: 작업 완료.

### 🗑️ 로컬 삭제 로직 완전 폐지 및 오너 일치 기반 통합 스토리지 체계 확정 (2026-09-24)
* **요청 요약**: 로컬 데이터 삭제 기능의 존속 여부 검토 후, 계정 전환/로그아웃 시 공용키를 지우던 위험한 로컬 삭제 로직을 완전 폐지하고 순수 아이디별 통합 스토리지(`fc_star_user_${userId}`) 체계로 확정.
* **수행 내용**:
  1. **로컬 삭제 로직 완전 폐지 및 함수 단순화 (`js/auth.js`)**:
     - `handleAuthSubmit()`, `handleGuestPlay()`, `handleLogout()`에서 계정 전환 시 호출되던 로컬 키 삭제 루프를 영구히 폐지.
     - `clearLocalGameData(targetUserId, removeUnifiedDoc)`는 명시적 단일 유저 문서 삭제 요청 시에만 동작하도록 최소화.
  2. **오너 일치 기반 레거시 마이그레이션 안전 가드 구축 (`js/auth.js`)**:
     - `loadLocalGameData(targetUserId)`에서 통합 문서가 없는 계정이 처음 접근할 때, `fc_star_local_data_owner` 또는 `fc_star_current_user`가 현재 계정과 일치할 때만 1회 안전 마이그레이션을 수행하도록 구현.
     - 타 계정이 남겨둔 레거시 데이터가 신규 계정으로 잘못 복사되는 오염을 100% 원천 차단.
  3. **PWA 캐시 및 스크립트 버전 상향**:
     - `index.html`: `js/auth.js?v=2.79`
     - `sw.js`: `CACHE_NAME = 'fc-star-v434'`
* **변경 파일**:
  - `js/auth.js`
  - `index.html`
  - `sw.js`
  - `scratch/test_unified_storage.cjs`
  - `.agents/progress.md`
  - `.agents/log.md`
* **검증 결과**:
  - `scratch/test_unified_storage.cjs` (멀티 유저 격리, 상태 하이드레이션, 레거시 마이그레이션, Firestore 1:1 매핑) 4개 단위 테스트 100% PASS.
  - `scratch/verify_initial_cloud_sync.cjs` 초기 클라우드 동기화 테스트 PASS.
* **최종 상태**: 작업 완료 및 깃 푸시 완료.

### 🗄️ 로컬스토리지 아이디별 독립 저장 및 Firebase 1:1 일치 통합 JSON 구조 변환 (2026-09-24)
* **요청 요약**: 로컬스토리지에 아이디별로 데이터가 독립적으로 분리 저장되게 하고, 저장 구조를 Firebase Firestore 문서(`progressData`)와 1:1로 일치하는 단일 JSON 문서 구조(`fc_star_user_${userId}`)로 통합 변환.
* **수행 내용**:
  1. **Firebase Firestore 1:1 스키마 직렬화 및 하이드레이션 엔진 구축 (`js/auth.js`)**:
     - `applyUserDataToState(userData)`: 단일 JSON 객체로부터 게임 인메모리 상태(포인트, 레벨, 덱, 포메이션, 스타일, 리그, 컵, ACL, 퀴즈, 커리어, 업적, 연승, 국대, 도전모드, 친선전 등)를 100% 일괄 복원하는 공통 하이드레이션 엔진 구현.
     - `collectCurrentUserProgressData(targetUserId)`: Firestore와 1:1 일치하는 44개 핵심 필드를 포함한 표준 데이터 직렬화 엔진 구현.
     - `buildLegacyProgressFromLocalStorage(targetUserId)`: 기존 개별 키로부터 진행 데이터를 직접 빌드하는 안전 마이그레이션 헬퍼 구현.
  2. **단일 통합 문서 원자적 저장 및 로드 로직 구현 (`js/auth.js`, `js/state.js`)**:
     - `saveAllToLocalStorage(targetUserId)`: `fc_star_user_${myId}` 단일 통합 키 저장 + 하위 호환을 위한 개별 키 동시 저장(Dual-Write) 및 안전 가드 보강.
     - `loadLocalGameData(targetUserId)`: 통합 문서 우선 로드 및 레거시 개별 키 자동 1회 안전 마이그레이션 연동.
     - `state.js` 초기화 시점에 `preloadedUserData` (`fc_star_user_${activeOwner}`) 우선 조회 및 즉시 주입 연동.
     - `clearLocalGameData(targetUserId, removeUnifiedDoc = false)`: 계정 전환 또는 로그아웃 시에도 유저별 통합 문서는 영구 보존되도록 개선.
  3. **PWA 캐시 및 스크립트 버전 상향**:
     - `index.html`: `js/state.js?v=3.2`, `js/auth.js?v=2.78`
     - `sw.js`: `CACHE_NAME = 'fc-star-v433'`
* **변경 파일**:
  - `js/auth.js`
  - `js/state.js`
  - `index.html`
  - `sw.js`
  - `scratch/test_unified_storage.cjs`
  - `scratch/verify_initial_cloud_sync.cjs`
  - `.agents/progress.md`
  - `.agents/log.md`
* **검증 결과**:
  - `scratch/test_unified_storage.cjs`: 4개 단위 테스트(멀티 유저 격리, 상태 하이드레이션, 레거시 자동 마이그레이션, Firestore 1:1 매핑 스키마 무결성) 100% PASS.
  - `scratch/verify_initial_cloud_sync.cjs`: 초기 클라우드 동기화 테스트 PASS.
* **최종 상태**: 작업 완료 및 Git 푸시 완료.

### ☁️ 데이터 절약 모드 시 로그아웃 시점 클라우드 최종 백업 연동 (2026-09-24)
* **수행 내용**:
  1. **진행 데이터 직렬화 헬퍼 함수 분리 (`js/auth.js`)**:
     - `collectCurrentUserProgressData()` 공통 함수를 신설하여 `saveUserProgress`와 `handleLogout`에서 데이터 직렬화 로직을 일원화.
  2. **로그아웃 전 클라우드 강제 저장 보장 (`js/auth.js`)**:
     - `handleLogout()`을 `async` 함수로 전환하여, 로그아웃 확인 시 절약 모드 여부와 관계없이 최종 진행 데이터를 `await dbService.saveProgress(currentUser, progressData, false)`로 클라우드에 100% 저장 완료한 후 세션 정리 및 리로딩을 수행하도록 구현.
  3. **PWA 캐시 및 스크립트 버전 상향**:
     - `index.html`: `js/auth.js?v=2.77`
     - `sw.js`: `CACHE_NAME = 'fc-star-v432'`
* **변경 파일**:
  - `js/auth.js`
  - `index.html`
  - `sw.js`
  - `.agents/progress.md`
  - `.agents/log.md`
* **검증 결과**:
  - 회귀 테스트 4종(`national_mode`, `achievements_reconciliation`, `cloud_save_throttle`, `position_match_goal_bonus`) 전부 PASS 및 Node.js 구문 검사 통과.
* **최종 상태**: 작업 완료 (Git 커밋 및 푸시는 사용자 지시 대기).

### 💾 Firebase Firestore 유저 데이터 백업 (2026-09-24)
* **요청 요약**: Firestore 클라우드 유저 데이터 백업 (`backup_firestore.py` 실행).
* **수행 내용**:
  1. `backup_firestore.py`를 실행하여 Firestore REST API(`my-family-ab699`)를 통해 `fc_star_users` 컬렉션의 모든 유저 문서를 실시간으로 추출.
  2. 로컬 백업 파일 [`fc_star_users_backup.json`](file:///g:/내%20드라이브/투자정리2/축구카드/fc_star_users_backup.json) 생성 (총 14명 유저 데이터, 1.93MB, 75,834줄).
  3. 백업된 14개 계정 목록: `et`, `fc_tokyo`, `ooks`, `ooks12`, `sea`, `son7`, `test1`, `test12`, `tomy`, `tomy0304`, `vc`, `vltlzmffjq3`, `woals510`, `xt`.
* **최종 상태**: 백업 완료.

### 🌱 상단 헤더 데이터 절약 모드 배지 아이콘 전용 간소화 (2026-09-24)
* **요청 요약**: 상단 헤더에 표시되는 절약 모드 배지에서 텍스트("절약 모드")를 제거하고 아이콘만 남겨 컴팩트하게 표시.
* **수행 내용**:
  1. **헤더 배지 구조 간소화 (`index.html`)**:
     - `#headerDataSaverBadge` 내 `<span>절약 모드</span>`를 제거하고 `<i class="fa-solid fa-leaf"></i>` 아이콘만 단독 배치. 마우스 호버 시 상세 툴팁(`title="🌱 데이터 절약 모드 켜짐 (접속 시에만 클라우드 백업)"`) 유지.
  2. **원형 컴팩트 글래스모피즘 스타일 리팩토링 (`css/global.css`)**:
     - `.header-data-saver-badge`를 32x32px 원형 배지(`border-radius: 50%`)로 디자인하여 모바일/PC 헤더 공간 효율성 극대화 및 호버 인터랙션(scale 1.05 & 글로우 이펙트) 적용.
  3. **PWA 캐시 및 스크립트 버전 상향**:
     - `index.html`: `css/global.css?v=3.2`
     - `sw.js`: `CACHE_NAME = 'fc-star-v431'`
* **변경 파일**:
  - `index.html`
  - `css/global.css`
  - `sw.js`
  - `.agents/progress.md`
  - `.agents/log.md`
* **검증 결과**:
  - 회귀 테스트 4종(`national_mode`, `achievements_reconciliation`, `cloud_save_throttle`, `position_match_goal_bonus`) 전부 PASS.
* **최종 상태**: 작업 완료 (즉시 Git 커밋 및 푸시 완료).

### ⚡ 리그별 상대팀 다이내믹 스케일링 최대 OVR 상한(Cap) 차등 적용 (K리그 95 / J리그 97 / EPL 99) (2026-09-24)
* **요청 요약**: 시즌 전환 시 적용되는 상대팀 다이내믹 스케일링의 최대 OVR 제한을 리그별로 차등 설정 (K리그 95, J리그 97, EPL 99).
* **수행 내용**:
  1. **플레이어 상위 덱 OVR 계산 확장 (`js/match_algorithm.js`)**:
     - `getPlayerTop20Ovr(customCap)`으로 시그니처를 확장하여 호출처에서 커스텀 상한선을 전달할 수 있도록 지원하고, 기본 시스템 상한을 95에서 99로 확장.
  2. **리그별 최대 OVR 상한선 정의 및 스케일링 적용 (`js/league.js`)**:
     - `LEAGUE_CONFIGS`에 `maxOvrCap` 속성 추가:
       - `kleague1`: `95`
       - `jleague`: `97`
       - `epl`: `99`
     - `resetLeagueSeasonState()`에서 상대 강팀 및 중하위팀의 rating 산출 시 `Math.min(maxCap, ...)`을 적용하여 리그별 상한선을 절대 초과하지 않도록 강제.
  3. **컵 대회 스케일링 동기화 (`js/cup.js`)**:
     - `resetCupStateData()`에서 활성 리그의 `maxOvrCap`을 준수하도록 K2 및 J리그 하부 초청팀(`shimizu`, `iwata`, `chiba`, `yamagata` 등)의 스케일링 로직 보강.
  4. **PWA 캐시 및 스크립트 버전 상향**:
     - `index.html`: `js/match_algorithm.js?v=3.6`, `js/league.js?v=5.1`, `js/cup.js?v=3.3`
     - `sw.js`: `CACHE_NAME = 'fc-star-v430'`
* **변경 파일**:
  - `js/match_algorithm.js`
  - `js/league.js`
  - `js/cup.js`
  - `index.html`
  - `sw.js`
  - `.agents/progress.md`
  - `.agents/log.md`
* **검증 결과**:
  - `scratch/test_league_caps.cjs` 단위 테스트를 통해 OVR 105 덱 환경에서 K리그 최대 95, J리그 최대 97, EPL 최대 99 제한 정확히 작동 확인.
  - Node.js 구문 검사 오류 없음.
  - 회귀 테스트 4종(`national_mode`, `achievements_reconciliation`, `cloud_save_throttle`, `position_match_goal_bonus`) 전부 PASS.
* **최종 상태**: 작업 완료 (Git 커밋 및 푸시는 사용자 지시 대기).

### 🇯🇵 J리그 상대팀 득점 시 주요선수 매핑 누락 해결 (`[상대 공격수]` -> 스타 선수) (2026-09-24)
* **요청 요약**: J리그 경기 중 상대팀 득점 상황에서 상대팀 주요 선수가 매핑되지 않고 `[상대 공격수]`로 출력되는 현상 수정.
* **원인 분석**:
  - `js/match_algorithm.js`의 `determineOpponentScorerAndAssister`에서 EPL(`currentLeagueId === 'epl'`)만 분기되어 있어, J리그 플레이 시 K리그 프리셋(`OTHER_TEAMS_PLAYERS_PRESET`)을 조회하여 상대 선수 배열이 빈 값이 됨에 따라 fallback 문자열 `"[상대 공격수]"`가 반환되었음.
* **수행 내용**:
  1. **경기 알고리즘 상대 선수 매핑 보강 (`js/match_algorithm.js`)**:
     - `determineOpponentScorerAndAssister(opponentTeamId)` 내에 `currentLeagueId === 'jleague'` 분기를 추가하여 `OTHER_TEAMS_PLAYERS_PRESET_JLEAGUE`의 11개 구단 22명 스타 플레이어(오사코, 무토, 에릭, 오세훈, 스즈키 유마, 우사미, 에우베르 등)가 득점자/도움자로 정확히 매핑되도록 구현.
  2. **ACL 연동 보강 (`js/acl.js`)**:
     - `getActiveAclPlayersPreset()`에서 `jleague`일 때 J리그 및 K리그 선수를 병합하여 ACL 매치에서도 상대 선수가 정상적으로 매핑되도록 지원.
  3. **PWA 캐시 및 스크립트 버전 상향**:
     - `index.html`: `js/match_algorithm.js?v=3.5`, `js/acl.js?v=3.7`
     - `sw.js`: `CACHE_NAME = 'fc-star-v429'`
* **변경 파일**:
  - `js/match_algorithm.js`
  - `js/acl.js`
  - `index.html`
  - `sw.js`
  - `.agents/progress.md`
  - `.agents/log.md`
* **검증 결과**:
  - J리그 11개 전 구단(`kobe`, `hiroshima`, `machida`, `kashima`, `gamba`, `marinos`, `urawa`, `cerezo`, `verdy`, `kawasaki`, `nagoya`) 상대 득점자/도움자 실제 스타 선수 100% 매핑 단위 테스트 통과.
  - Node.js 구문 검사(`match_algorithm.js`, `acl.js`, `sw.js`) 오류 없음.
  - 회귀 테스트 4종(`national_mode`, `achievements_reconciliation`, `cloud_save_throttle`, `position_match_goal_bonus`) 전부 PASS.
* **최종 상태**: 작업 완료 (Git 커밋 및 푸시는 사용자 지시 대기).

### 🇰🇷 국대 모드 보관함(isStored) 선수 완전 제외 처리 (2026-09-24)
* **요청 요약**: 국대 모드에서 보관함에 있는 선수들은 후보 및 스쿼드에 나오지 않도록 제외 처리.
* **수행 내용**:
  1. **국대 후보 선발 필터 수정 (`js/national_squad.js`)**:
     - `getNationalEligibleCards`에 `!item.isStored` 조건을 추가하여 보관함에 보관 중인 카드가 후보 목록 및 기용 가능 목록에서 제외되도록 필터링.
  2. **스쿼드 요약, 핵심 선수 및 피치 렌더링 검증 강화 (`js/national_squad.js`)**:
     - `getNationalSquadSummary`, `getNationalKeyPlayerStatus`, `nationalPitchCard`에서 보관함 선수가 포함되어 있을 경우 유효하지 않은 카드(무명 선수)로 처리하여 팀 OVR 및 핵심 선수 활성화에서 배제.
  3. **국대 OVR 및 선수 선발 로직 가드 (`js/national.js`)**:
     - `nationalRoleOvr`, `nationalPickPlayer`에서 보관함 카드를 제외하는 유효성 가드 적용.
  4. **보관함 이동 시 국대 스쿼드 자동 해제 (`js/deck.js`)**:
     - `moveToStorage` 실행 시 `nationalModeState.squad` 및 `nationalSquadPresets`에서도 해당 카드를 `null`로 자동 해제하여 동기화.
  5. **PWA 캐시 및 스크립트 버전 상향**:
     - `index.html`: `js/deck.js?v=2.9`, `js/national_squad.js?v=2.7`, `js/national.js?v=3.12`
     - `sw.js`: `CACHE_NAME = 'fc-star-v428'`
* **변경 파일**:
  - `js/national_squad.js`
  - `js/national.js`
  - `js/deck.js`
  - `index.html`
  - `sw.js`
  - `tests/national_mode.test.cjs`
  - `.agents/progress.md`
  - `.agents/log.md`
* **검증 결과**:
  - Node.js 구문 검사(`national_squad.js`, `national.js`, `deck.js`, `sw.js`) 오류 없음.
  - 회귀 테스트 4종(`national_mode`, `achievements_reconciliation`, `cloud_save_throttle`, `position_match_goal_bonus`) 전부 PASS.
* **최종 상태**: 작업 완료 (Git 커밋 및 푸시는 사용자 지시 대기).

### ⚽ 신규 슈퍼 등급 'S김승규' 카드 생성 및 DB·CSV 동기화 (2026-09-24)
* **요청 요약**: 슈퍼 김승규 선수 카드 생성 (OVR 94, DEF 94, GK).
* **수행 내용**:
  1. **신규 카드 등록 (`player_data.js`)**:
     - ID: `super_kim_seung_gyu`, 이름: `S김승규`, 등급: `super`, 오버롤: `94`, 포지션: `GK`
     - 국적: `South Korea` (`https://flagcdn.com/w40/kr.png`), 소속: `KOREA`
     - 이미지: `player2/슈퍼 김승규.png` (사전 검증 완료)
     - 6대 스탯: `PAC 91, SHO 88, PAS 93, DRI 91, DEF 94(요청값), PHY 90`
     - 설명: "전설을 초월한 궁극의 수문장이자 벤투호 빌드업 축구의 황금빛 방패, 슈퍼 김승규(S김승규)입니다. 동물적인 반사신경과 경이로운 선방 능력으로 골문을 든든하게 지켜내며, 필드 플레이어 수준의 정교한 롱패스로 후방 빌드업을 완성하는 대한민국 최고의 골키퍼입니다."
  2. **PWA 캐시 및 스크립트 버전 상향**:
     - `index.html`: `player_data.js?v=1.79`
     - `sw.js`: `CACHE_NAME = 'fc-star-v427'`
  3. **`선수데이터.csv` 엑셀 시트 자동 동기화 (`convert_js_to_csv.py`)**:
     - 총 101명 선수 데이터로 갱신 완료 (`super_kim_seung_gyu` 정상 포함 확인).
* **변경 파일**:
  - `player_data.js`
  - `index.html`
  - `sw.js`
  - `선수데이터.csv`
  - `.agents/progress.md`
  - `.agents/log.md`
* **검증 결과**:
  - Node.js 구문 검사(`player_data.js`, `sw.js`) 오류 없음.
  - 회귀 테스트 4종(`national_mode`, `achievements_reconciliation`, `cloud_save_throttle`, `position_match_goal_bonus`) 전부 PASS.
  - `선수데이터.csv` 102행(헤더+101명) 및 스탯 무결성 확인.
* **최종 상태**: 작업 완료 (Git 커밋 및 푸시는 사용자 지시 대기).

### 🚀 데이터 절약 모드(Data Saver Mode) 정식 탑재 & v3.4.1 업데이트 (2026-09-24)
* **요청 요약**: 모바일 데이터 및 배터리 절약을 위한 '데이터 절약 모드' 설정 신설 (클라우드 백업은 오직 접속/로그인 완료 시에만 1회 수행, 플레이 중 자동 백업 완전 차단).
* **수행 내용**:
  1. **데이터 절약 모드 코어 로직 구현 (`js/state.js`, `js/auth.js`)**:
     - `isDataSaverMode` 전역 상태 선언 및 로컬스토리지(`fc_star_data_saver`) 연동, `js/state.js` 내 누락된 catch 구문 복원.
     - `saveUserProgress(forceImmediate = false, isLoginBackup = false)` 시그니처 확장 및 `isDataSaverMode && !isLoginBackup` 가드 적용: 경기 진행, 팩 개봉, 선수 각성, 퀴즈 풀이 등 플레이 중 발생하는 모든 불필요한 Firestore 클라우드 업로드 호출을 완벽하게 차단.
     - `saveAllToLocalStorage()`는 항상 최우선으로 실행되어 모든 로컬 게임 데이터를 100% 안전하게 실시간 보존.
     - Firestore 계정 `progressData`에 `isDataSaverMode` 필드를 추가하여 다중 기기 환경에서도 절약 모드 설정 동기화 보장.
     - `toggleDataSaverMode(isChecked)` 및 `updateDataSaverUI()` 신설: 절약 모드를 OFF로 끌 때 즉시 최신 데이터로 1회 클라우드 동기화 수행.
  2. **접속/로그인 완료 시점 1회 백업 보장 (`js/auth.js`)**:
     - 수동 로그인, 자동 세션 복원, 게스트 로그인, 회원가입 완료 직후 `saveUserProgress(true, true)`를 호출하여 데이터 절약 모드 켜짐 여부와 관계없이 접속 시점 1회 백업을 확실하게 보장.
     - `syncUserDataOnLogin`에서 원격 `userData.isDataSaverMode` 복원 및 UI 동기화.
  3. **글래스모피즘 UI & 상단 헤더 배지 (`index.html`, `css/global.css`)**:
     - 계정 정보 모달(`authLoggedInState`) 내부에 세련된 글래스모피즘 토글 스위치 카드(`.data-saver-card`) 배치 및 실시간 동적 상태 안내문 렌더링.
     - 데이터 절약 모드 활성화 시 상단 헤더에 에메랄드 테마의 `🌱 절약 모드` 배지(`.header-data-saver-badge`) 노출 (클릭 시 계정 모달 즉시 오픈).
  4. **업데이트 릴리즈 노트 & 캐시 갱신 (`js/update_data.js`, `sw.js`, `index.html`)**:
     - `js/update_data.js`: v3.4.1 데이터 절약 모드 릴리즈 노트 등록.
     - 서비스 워커 캐시 버전 상향: `sw.js` `CACHE_NAME = 'fc-star-v426'`.
     - 리소스 쿼리 버전 상향: `css/global.css?v=3.1`, `js/state.js?v=3.1`, `js/auth.js?v=2.76`, `js/update_data.js?v=2.80`.
* **변경 파일**:
  - `js/state.js`
  - `js/auth.js`
  - `index.html`
  - `css/global.css`
  - `js/update_data.js`
  - `sw.js`
  - `.agents/progress.md`
  - `.agents/log.md`
* **검증 결과**:
  - `scratch/test_js_syntax.py`를 통한 모든 JS 파일(`state.js`, `auth.js`, `sw.js`, `update_data.js`) 브라켓 매칭 및 구문 검사 100% 통과 (`All OK: True`).
  - Git 상태 및 diff 검사 무결성 확인.
* **최종 상태**: 작업 완료 (Git 푸시는 사용자 지시 대기).

### 🚀 Release Notes v3.4.0 업데이트 및 원격 저장소 푸시 (2026-09-24)
* **요청 요약**: Release Notes v3.4 업데이트 및 원격 푸시 (J1리그 개방, 최다 득점 선수 통산 득점 업적 개편분 반영).
* **수행 내용**:
  1. **Release Notes v3.4.0 등록 (`js/update_data.js`)**:
     - `UPDATE_LOGS` 최상단에 `v3.4.0` (J1리그 개방, 선수 통산 득점 업적, 신규 선수 카드, 명예의 전당 국대 탭 개편) 공지 등록 및 최신 플래그(`latest: true`) 지정.
  2. **PWA 캐시 및 스크립트 버전 상향**:
     - `index.html`: `js/update_data.js?v=2.79`, `js/league.js?v=5.0`, `js/achievements.js?v=1.3`
     - `sw.js`: `CACHE_NAME = 'fc-star-v425'`
  3. **원격 저장소 동기화**:
     - 변경 사항(`js/update_data.js`, `js/league.js`, `js/achievements.js`, `index.html`, `sw.js`, `tests/achievements_reconciliation.test.cjs`, 문서)을 커밋하고 `origin/main` 브랜치로 푸시 완료.
* **변경 파일**: `js/update_data.js`, `js/league.js`, `js/achievements.js`, `index.html`, `sw.js`, `tests/achievements_reconciliation.test.cjs`, `.agents/progress.md`, `.agents/log.md`.
* **검증 결과**: JS 문법 무결성 100% 통과, 시뮬레이션 테스트 통과, `git diff --check` 통과, origin/main 푸시 성공.
* **최종 상태**: 완료 (v3.4.0, PWA 캐시 v425).

### 🇯🇵 J1리그 감독 이적 및 리그 선택 완전 개방 (2026-09-24)
* **요청 요약**: 리그 선택에서 J리그 개방 (기존 개발 완료된 J1리그 엔진 및 FA컵/아시아 챔피언스리그 시스템에 연결).
* **수행 내용**:
  1. **임시 차단 가드 제거 (`js/league.js`)**:
     - `transferToLeague()` 및 `confirmLeagueTransfer()` 내 J1리그 이적 시도 차단 코드 `if (targetLeagueId === 'jleague') { alert("아직 준비중입니다."); return; }` 제거.
  2. **감독 이적 모달 J1리그 카드 UI 활성화 (`js/league.js`)**:
     - `openLeagueTransferModal()` 내 J1리그 분기를 K리그1 및 프리미어리그와 동일하게 `setCardActive(jleagueCard, btnJLeague, currentLeagueId === 'jleague', '#e60012', 'linear-gradient(135deg, #e60012, #ff8c00)')`로 정돈.
     - 현재 리그 진행 중이 아닐 때 '준비 중 🔒' ➔ '부임하기 🚀' 활성 버튼으로 변경.
  3. **PWA 캐시 및 스크립트 버전 상향**:
     - `index.html`: `js/league.js?v=5.0`
     - `sw.js`: `CACHE_NAME = 'fc-star-v424'`
* **변경 파일**: `js/league.js`, `index.html`, `sw.js`, `.agents/progress.md`, `.agents/log.md`.
* **검증 결과**: JS 구문 괄호/브래킷 무결성 100% PASS, `git diff --check` 통과.
* **최종 상태**: 완료 (league v5.0, PWA 캐시 v424). Git 푸시는 사용자 요청 시 대기.

### ⚽ 득점 업적 판정 기준 수정: 클럽 통산 득점 ➔ 우리팀 최다 득점 선수의 통산 득점 (2026-09-23)
* **요청 요약**: 업적에서 클럽 전체 통산 득점이 아니라 우리팀 최다 득점 선수의 통산 득점으로 300골, 500골, 1000골 업적을 달성하도록 수정.
* **수행 내용**:
  1. **업적 설명 및 진행도 계산 함수 전환 (`js/achievements.js`)**:
     - `goals300`, `goals500`, `goals1000`의 설명(`desc`)을 '우리팀 최다 득점 선수의 통산 득점 300/500/1000골을 달성하세요.'로 수정.
     - 진행도 측정 함수(`checkProgress`)를 `getTotalCareerGoals()`에서 `getTopPlayerCareerGoals()`로 변경.
  2. **최다 득점 선수 통산 득점 집계 헬퍼 `getTopPlayerCareerGoals()` 신설**:
     - 일반 커리어(`careerStats.playerGoals`) + 어려움 커리어(`careerStatsHard.playerGoals`)의 선수별 통산 골 집계.
     - 현재 진행 중인 시즌의 실시간 리그 선수 득점(`leaguePlayerStats` 내 우리팀 선수 `p.goals`) 통합 가산.
     - 선수 ID별(`goalsById`) 및 동일 선수 카드 버전 차이 고려 이름별(`goalsByName`) 합산값 중 최댓값을 추출하여 안전하게 반환.
  3. **보정 및 실시간 트리거 연동**:
     - `reconcileAchievements()`: 업적 탭 진입 시 `getTopPlayerCareerGoals()`를 호출하여 300/500/1000골 달성 여부 보정.
     - `checkCareerAchievements()`: 경기 및 리그 종료 시 최다 득점 선수 기준으로 실시간 업적 언락.
  4. **PWA 캐시 및 스크립트 버전 상향**:
     - `index.html`: `js/achievements.js?v=1.3`
     - `sw.js`: `CACHE_NAME = 'fc-star-v423'`
  5. **테스트 및 검증 동기화**:
     - `tests/achievements_reconciliation.test.cjs`: 선수별 득점(`playerGoals`) 기반 검증 케이스로 갱신.
     - Python 시뮬레이션 테스트 4종 및 JS 구문 괄호 무결성 100% PASS.
* **변경 파일**: `js/achievements.js`, `index.html`, `sw.js`, `tests/achievements_reconciliation.test.cjs`, `.agents/progress.md`, `.agents/log.md`.
* **검증 결과**: 시뮬레이션(단일 선수 501골 달성 판정, 팀 총합 1500골이어도 선수 250골 시 미달성 판정, 시즌 실시간 골 가산 및 듀얼 버전 선수 합산) 100% 통과, `git diff --check` 통과.
* **최종 상태**: 완료 (achievements v1.3, PWA 캐시 v423). Git 푸시는 사용자 요청 시 대기.

### 🏆 통산 득점(300/500/1000골) 및 클럽 통산 승리(1000/2000승) 신규 업적 5종 추가 (2026-09-23)
* **요청 요약**: 업적에 통산 득점 300골, 500골, 1000골 및 클럽 통산 1000승, 2000승 추가.
* **수행 내용**:
  1. **신규 업적 5종 DB 등록 (`js/achievements.js`)**:
     - `goals300`: 골 폭격기 (300골) - 클럽 통산 누적 300골 달성 (maxVal: 300, unit: '골')
     - `goals500`: 골 마스터 (500골) - 클럽 통산 누적 500골 달성 (maxVal: 500, unit: '골')
     - `goals1000`: 천 골의 신화 (1000골) - 클럽 통산 누적 1000골 달성 (maxVal: 1000, unit: '골')
     - `wins1000`: 천승 클럽 (1000승) - 클럽 통산 누적 1000승 달성 (maxVal: 1000, unit: '승')
     - `wins2000`: 불멸의 왕조 (2000승) - 클럽 통산 누적 2000승 달성 (maxVal: 2000, unit: '승')
  2. **클럽 통산 누적 득점 및 승리 집계 헬퍼 구현**:
     - `getTotalCareerGoals()`: 일반 커리어(`careerStats.gf`) + 어려움 커리어(`careerStatsHard.gf`) + 명예의 전당(`hallOfFame`) 보정 + 현재 진행 중인 시즌(`leagueTeams` 유저팀 `gf`)의 실시간 득점을 통합 집계.
     - `getTotalCareerWins()`: 일반 커리어(`careerStats.w`) + 어려움 커리어(`careerStatsHard.w`) + 명예의 전당(`hallOfFame`) 보정 + 현재 진행 중인 시즌(`leagueTeams` 유저팀 `w`)의 실시간 승수를 통합 집계.
     - `checkCareerAchievements()`: 통산 득점/승리 목표치 달성 시 실시간으로 업적 언락을 처리하는 헬퍼 함수 추가.
  3. **보정 및 트리거 연동**:
     - `reconcileAchievements()`: 업적 탭 진입 시 통산 득점 및 승수 조건을 검사하여 자동 언락 보정.
     - `checkLeagueEndAchievements()` 및 `updateLeagueWinStreak()` (`js/league.js`): 리그 경기 종료 및 시즌 종료 시점에 통산 업적 실시간 체크 연동.
  4. **상태 관리 및 클라우드 동기화 호환성 보장**:
     - `js/state.js`: `userAchievements` 기본 상태에 5종 키 추가 및 로컬스토리지 복원 시 안전 병합.
     - `js/auth.js`: Firebase 클라우드 계정 데이터 복원 시 구버전 데이터와 신규 5종 업적 키를 스프레드 병합하여 기존 업적 상태 및 보상 수령 상태 보존.
  5. **검증 및 캐시 갱신**:
     - `tests/achievements_reconciliation.test.cjs`: 신규 5종 업적 ID 및 통산 득점/승수 달성 검증 테스트 업데이트.
     - Python 시뮬레이션 및 JS 구문 괄호/브래킷 무결성 100% 검증 통과.
     - PWA 캐시 버전 `fc-star-v422`(`sw.js`) 및 스크립트 버전(`index.html`) 상향.
* **변경 파일**: `js/achievements.js`, `js/state.js`, `js/auth.js`, `js/league.js`, `index.html`, `sw.js`, `tests/achievements_reconciliation.test.cjs`, `.agents/progress.md`, `.agents/log.md`
* **검증 결과**: 전체 JS 문법 검사 및 통산 누적/보정 시뮬레이션 테스트 통과.
* **최종 상태**: 완료.
* **요청 요약**: player_data.js 변경사항(CAM ➔ AM 포지션 변경) 반영 및 깃 푸시 요청.
* **수행 내용**:
  1. **선수 포지션 AM 통일 (`player_data.js`)**:
     - `lee_seung_woo_kr`(이승우), `lee_kang_in`(이강인), `cesinha`(세징야), `takumi_minamino`(미나미노), `takefusa_kubo`(쿠보)의 position 값을 `CAM`에서 `AM`으로 일괄 통일.
     - 슬롯 배치 호환성(`isPositionCompatible`), 정포지션 보너스(`getPositionMatchGoalBonus`), 전술 핵심 선수(DRI 80 이상) 보너스 등 게임 엔진과의 완벽 호환 확인.
  2. **선수데이터.csv 시트 자동 동기화**: `convert_js_to_csv.py` 스크립트를 실행하여 100명 선수 전체 스펙 및 포지션 변경분을 CSV로 100% 동기화 최신화 완료.
  3. **PWA 캐시 및 버전 상향**:
     - `index.html`: `player_data.js?v=1.78`
     - `sw.js`: `CACHE_NAME = 'fc-star-v421'`
  4. **원격 저장소 동기화**: `git diff --check` 공백 검사 통과 후 GitHub `origin/main` 브랜치에 커밋 및 푸시 완료.
* **변경 파일**:
  - `player_data.js`: 5인 선수 포지션 AM 변경
  - `선수데이터.csv`: 최신화 동기화
  - `index.html`: player_data.js 쿼리 버전 상향
  - `sw.js`: PWA 캐시 버전 v421 상향
* **검증 결과**: CSV 100명 변환 완료, `git diff --check` 통과, 푸시 완료.
* **최종 상태**: 완료.
* **요청 요약**: 내 컬렉션 페이지에서 슈퍼카드를 더블클릭하여 카드를 뒤집을 때, 제자리에서 뒤집히지 않고 한 카드 정도 아래 화면에서 뒤집히는 위치 이탈 현상 수정 요청.
* **원인 분석**:
  - `css/card.css`의 `.fut-card.is-super .card-front` 선택자에 오버레이 레이어 배치를 위해 불필요하게 `position: relative;`가 지정되어 있었음.
  - 이로 인해 `.card-front`가 일반 문서 흐름을 차지하면서, 형제 요소인 `.card-back`의 정적 기준 위치(static position)가 `.card-front`의 아래(정확히 1카드 높이만큼 아래)로 밀려나 렌더링되고 있었음.
  - 반면 일반 카드는 `.card-front`와 `.card-back`이 둘 다 `position: absolute;`로 동일한 위치에 겹쳐져 있어 정상적으로 제자리에서 뒤집혔음.
* **수행 내용**:
  1. **슈퍼카드 앞면 position 정상화 (`css/card.css`)**: `.fut-card.is-super .card-front`에서 버그를 유발하던 `position: relative;` 속성을 완전 제거하여 상위 공통 규칙인 `position: absolute;`를 온전히 계승하도록 수정.
  2. **앞/뒷면 절대 위치 방어 강화 (`css/card.css`)**: `.card-front, .card-back`에 `top: 0; left: 0;` 및 `-webkit-backface-visibility: hidden;`을 명시하여 브라우저 환경에 관계없이 항상 (0, 0) 좌표에 100% 겹쳐진 채 3D 축 중심 회전이 일어나도록 완벽 방어.
  3. **PWA 캐시 및 버전 상향**:
     - `style.css`: `css/card.css?v=1.8`
     - `index.html`: `style.css?v=2.4`
     - `sw.js`: `CACHE_NAME = 'fc-star-v420'`
* **변경 파일**:
  - `css/card.css`: `.fut-card.is-super .card-front` 불필요 속성 제거 및 절대 좌표 고정
  - `style.css`: card.css 캐시 버전 상향
  - `index.html`: style.css 캐시 버전 상향
  - `sw.js`: PWA 캐시 버전 v420 상향
* **검증 결과**: `git diff --check` 후행 공백 검사 통과, CSS 무결성 검증 통과(is-super relative 제거 및 top/left 0 명시 확인).
* **최종 상태**: 완료.
* **요청 요약**: 명예의 전당에서 일반모드~국대 탭 아래에 리그 선택 탭을 하위로 배치하고, 리그 버튼 크기를 줄여 3개 리그가 한 줄에 들어가도록 수정하며, 리그별 데이터의 시즌별 성적을 최신순으로 나열하도록 요청.
* **수행 내용**:
  1. **탭 순서 계층화 재배치 (`index.html`)**:
     - 상위 메뉴: `.fame-sub-tabs` (일반 모드 / 어려움 모드 / 지옥 모드 / 업적 / 국대)
     - 하위 메뉴: `.fame-league-tabs` (K리그1 / 프리미어리그 / J1리그)
     - 상위 탭 선택 시 업적/국대 탭에서는 하위 리그 탭이 자동으로 숨겨지며, 일반/어려움 모드 선택 시 하위에 리그 탭이 자연스럽게 연계 노출되도록 배치 정돈.
  2. **3개 리그 버튼 1줄 컴팩트 반응형 디자인 (`index.html`, `css/card.css`)**:
     - `.fame-league-tabs`: `flex-wrap: nowrap; gap: 6px;` 설정으로 줄바꿈 원천 방지.
     - `.fame-league-tab-btn`: `flex: 1 1 0; min-width: 0;` 균등 분할 및 컴팩트 패딩/폰트(0.76rem, 모바일 0.71rem), 엠블럼 아이콘 축소(16px/14px), 텍스트 한 줄 유지 (`white-space: nowrap;`).
     - 리그별 고유 테마 컬러(K리그 초록 광채, EPL 핑크레드 광채, J1리그 스카이블루 광채) 글래스모피즘 액티브 스타일 탑재.
     - 360px 모바일 화면에서도 3개 버튼이 줄바꿈 없이 1줄에 완벽하게 표시되도록 반응형 미디어 쿼리 최적화.
  3. **명예의 전당 시즌별 성적 최신순 나열 (`js/league.js`)**:
     - `renderHallOfFameSub()` 함수 내 `filteredFame` 추출 시 `.sort((a, b) => (b.year || 0) - (a.year || 0))`를 적용.
     - 기존 과거순(2026 -> 2046)에서 최신 연도순(2046 -> ... -> 2026)으로 상단부터 정렬되어 최신 성적을 직관적으로 확인 가능.
  4. **PWA 캐시 및 버전 상향**:
     - `style.css`: `css/card.css?v=1.7`
     - `index.html`: `style.css?v=2.3`, `js/league.js?v=4.8`
     - `sw.js`: `CACHE_NAME = 'fc-star-v419'`
* **변경 파일**:
  - `index.html`: 탭 DOM 순서 교체 및 리그 버튼 마크업 정돈, 캐시 쿼리 버전 상향
  - `css/card.css`: `.fame-league-tabs` 및 버튼 3종 반응형 컴팩트 1줄 스타일 신설
  - `js/league.js`: 명예의 전당 시즌 필터링 결과 연도 내림차순(최신순) 정렬 추가
  - `style.css`: card.css 캐시 버전 상향
  - `sw.js`: PWA 캐시 버전 v419 상향
* **검증 결과**: `git diff --check` 통과, DOM 계층 순서 및 3개 버튼 1줄 스타일, 최신순 정렬 알고리즘 단위 테스트(`scratch/verify_fame_layout.py`) 100% PASS.
* **최종 상태**: 완료.
* **요청 요약**: Firebase 클라우드 전체 데이터 백업 수행.
* **수행 내용**:
  1. `backup_firestore.py`를 통해 Firestore `fc_star_users` 컬렉션의 전체 14개 사용자 계정 문서를 REST API로 일괄 조회 및 JSON 직렬화 저장 (`fc_star_users_backup.json`, 약 1.6MB).
  2. 백업 대상 계정: `et`, `fc_tokyo`, `ooks`, `ooks12`, `sea`, `son7`, `test1`, `test12`, `tomy`, `tomy0304`, `vc`, `vltlzmffjq3`, `woals510`, `xt` (총 14개).
  3. 방금 갱신된 `tomy0304`의 2047년 1R, 2046 트레블 및 국대 월드컵 우승 데이터 정상 포함 확인.
  4. 시점별 복원 안정성을 위해 `scratch/fc_star_users_backup_20260921_143140.json`에 타임스탬프 사본 추가 보관.
* **변경 파일**:
  - `fc_star_users_backup.json`: 최신 전체 백업본 갱신
  - `scratch/fc_star_users_backup_20260921_143140.json`: 타임스탬프 보관용 사본 생성
* **검증 결과**: 14개 계정 데이터 누락 없이 100% 저장 확인, tomy0304 최신 데이터 일치 확인.
* **최종 상태**: 완료.
* **요청 요약**: tomy0304 아이디의 진행상황을 2047 라운드 1로 변경하고, 명예의 전당에 2046년 트레블(리그, 컵, 챔스 우승) 및 득점왕 미토마 19골, 도움왕 S기성용 15도움 반영, 국대 2046년 월드컵 우승 및 득점/도움 순위 데이터 적절히 생성.
* **수행 내용**:
  1. **원본 데이터 안전 백업**: `scratch/tomy0304_current_backup.json`에 수정 전 71개 필드 계정 전체 데이터 안전 저장.
  2. **2047년 1라운드 새 시즌 진입**:
     - `leagueYear`: 2047, `leagueRound` / `leagueRoundEpl`: 1
     - `leagueTeams` / `leagueTeamsEpl`: EPL 20개 구단 0경기·0승점 새 시즌 초기화 (리버풀 rating: 99 보존)
     - `leaguePlayerStats` / `leaguePlayerStatsEpl`: 새 시즌 초기화 (`{}`)
     - `cupState` / `cupStateEpl`: 2047년 16강 브래킷 생성 및 초기화
     - `aclState` / `aclStateEpl`: 2047년 챔스 16강 브래킷 생성 및 초기화
     - `consecutiveLeagueTitles`: 20연패로 상향 갱신
  3. **명예의 전당 2046년 트레블 및 개인 타이틀 반영 (`hallOfFame`, `careerStats`)**:
     - 2046년 프리미어리그 리버풀 우승 (1위, 34승 3무 1패, 96득점 18실점, 승점 105)
     - 코리아/FA컵 우승 🏆, 아시아/유럽 챔피언스리그 우승 🏆 (역대급 트레블 달성)
     - 득점왕: 미토마 (19골), 도움왕: S기성용 (15도움)
     - `careerStats`: 통산 전적(+34승 3무 1패, +96득점 +18실점) 및 미토마 통산 골(+19골) 누적 갱신
  4. **국대 2046년 월드컵 우승 및 기록 생성 (`nationalModeState`)**:
     - 대한민국(KR): 2046년 월드컵 우승 🏆 (7전 전승, 21득점 5실점)
     - 통산 득점 Top 5: 손흥민(8골), 이강인(5골), 황희찬(4골), 조규성(3골), 이승우(1골)
     - 통산 도움 Top 5: 이강인(6도움), 손흥민(4도움), 황희찬(3도움), 이승우(2도움), 설영우(1도움)
     - 일본(JP) 탭 대비 2046년 월드컵 4강 진출(4승 1무 1패) 및 미토마/쿠보/이토/미나미노 득점·도움 기록 연동
     - `nationalModeState.year`: 2047년 진입 완료
  5. **원격 Firestore 패치 및 실시간 검증**:
     - `updateMask`를 활용해 18개 필드를 원자적으로 정밀 패치 완료 (HTTP 200).
     - REST GET API를 통해 순위표, 명예의 전당, 국대 아카이브 무결성 100% 교차 검증 완료.
* **변경 파일**:
  - `scratch/tomy0304_current_backup.json`: 사전 안전 백업본
  - `scratch/prepare_tomy0304_2047.py`: 데이터 가공 및 패치 빌드 스크립트
  - `scratch/apply_tomy0304_2047.py`: Firestore 패치 전송 스크립트
  - `scratch/verify_tomy0304_2047.py`: 실시간 클라우드 데이터 검증 스크립트
  - Firestore 문서 `fc_star_users/tomy0304` 18개 필드 원격 업데이트
* **검증 결과**: GET API 응답 검증 완료 (2047년 1R, HOF 2046년 트레블 & 미토마 19골·S기성용 15도움 일치, 국대 2046년 월드컵 우승 및 득점/도움 순위 정상 출력).
* **최종 상태**: 완료.
* **요청 요약**: 명예의 전당 내 국대 탭 디자인 수정 요청.
* **수행 내용**:
  1. **국가 선택 탭 바 신설**: 대한민국(KR)과 일본(JP) 국기 및 국가명이 포함된 반응형 탭 버튼을 구성하고, 탭 전환 시 테마 글로우 효과와 부드러운 전환 구현 (switchNationalHofNation).
  2. **국가대표팀 헤더 & 트로피 진열장 구현**: 대표팀 대형 국기, 포메이션, 대표 스타 배지와 함께 우승(황금 왕관), 준우승(실버 메달), 4강 진출(브론즈 메달) 트로피 진열장 렌더링.
  3. **통산 누적 전적 대시보드(Career Stats Dashboard)**: 통산 경기수, 전적(승률), 득/실점 마진과 함께 국대 통산 득점 Top 5 및 도움 Top 5 순위 메달 리더보드 구축.
  4. **연도별 국제대회 카드 그리드(Tournament History Grid)**: 월드컵(32강 본선), 아시안컵(16강 본선), 올림픽, 아시안게임 출전 기록을 최신순으로 정렬하여 우승/준우승/4강/기타 메달 배지, 최종 결과, 경기 전적, 득실차, 재도전 사용 여부, 완료일을 고급스러운 fame-card로 렌더링. 출전 기록 부재 시 고급 플레이스홀더 제공.
  5. **UI 클린업**: 국대/업적 탭 진입 시 클럽 리그 선택 탭 바(.fame-league-tabs)를 자동 숨김 처리하여 화면 집중도 극대화.
  6. **PWA 캐시 및 버전 상향**: style.css(css/card.css?v=1.6), index.html(style.css?v=2.2, js/national_hof.js?v=1.1, app.js?v=3.6), sw.js(fc-star-v418).
* **변경 파일**:
  - js/national_hof.js: 렌더링 엔진 전면 재작성 (국가 탭, 대시보드, 리더보드, 토너먼트 카드)
  - css/card.css: 국대 명예의 전당 전용 반응형 글래스모피즘 스타일 추가
  - app.js: switchFameSubTab 시 리그 탭 표시 토글
  - style.css: card.css?v=1.6 캐시 버전 상향
  - index.html: 스타일 및 스크립트 캐시 쿼리 버전 상향
  - sw.js: CACHE_NAME = 'fc-star-v418'
* **검증 결과**: JS 문법 검사 통과, 후행 공백 제거 완료, 국대 명예의 전당 렌더링 단위 테스트 통과, 4대 회귀 테스트(national_mode, achievements_reconciliation, cloud_save_throttle, position_match_goal_bonus) 전체 PASS.
* **최종 상태**: 완료 (PWA v418, national_hof v1.1).

### 🔄 1) 영어 단어 퀴즈 시스템 반전 및 스마트 채점 적용
*   **기존 방식**: 한국어 뜻이 제시되면 영어 단어를 타이핑하는 방식.
*   **변경 사항 (반전)**: **영어 단어가 화면에 제시되면 한국어 뜻을 입력**하는 방식으로 전면 수정.
*   **동사/형용사 유연한 채점 로직 개발**:
    *   사용자가 완벽히 똑같은 정답을 적지 않더라도 핵심 키워드가 포함되면 정답으로 판정하는 유연한 알고리즘 탑재.
    *   예: 정답이 `~에 가다`일 때, 사용자가 `가다`만 입력해도 정답 판정.
    *   입력값 및 정답 텍스트에서 불필요한 조사, 특수 기호, 괄호 내용 등을 정규화(Normalization)하여 유사도 분석 후 정답률을 극대화함.

### 🃏 2) 카드 중복 획득 시 '각성(Awakening)' 시스템 구현
*   **기존 방식**: 카드를 뽑으면 수량(Quantity)이 단순 증가.
*   **변경 사항 (각성 시스템)**:
    *   모든 카드 수량은 **무조건 1개**로 고정.
    *   이미 보유하고 있는 동일한 카드를 중복 획득하는 경우, 기존 카드가 **'각성'** 상태로 전환됨.
    *   최대 **5각성(★5)**까지 성장 가능.
    *   각성이 1단계 상승할 때마다 **선수의 모든 오버롤 및 세부 능력치가 +1씩 증가**하는 스탯 부스트 효과 제공.
    *   UI 상에서 각성 수치를 별(★) 또는 텍스트로 화려하게 표현하도록 카드 렌더링 수정.

### 🎨 3) 카드 팩 오프닝 애니메이션 & 타이밍 연출 디버깅
*   **카드 팩 열기 오프닝 타이밍 정상화**:
    *   모달이 켜지기 전에 카드가 화면에 먼저 뒤집힌 상태로 렌더링되어 보이는 문제를 해결하기 위해 브라우저 강제 레이아웃 리플로우(`void wrapper.offsetWidth`)를 적용.
    *   모달 활성화 지연 시간을 조정(0.4초 ➔ 0.6초)하여 모달 배경이 완벽히 켜진 후 카드가 서서히 부드럽게 떠오르도록 애니메이션 연출을 조정.
*   **뒤집힌 상태(Back Face) 시작 연출 보정**:
    *   카드가 등장할 때 앞면(Front Face)이 일순간 노출되었다가 다시 뒤집히던 시각적 오류를 디버깅.
    *   카드를 초기화할 때 CSS `transition`을 일시적으로 꺼서(Snap) 강제로 카드 뒷면(FC STAR 로고) 상태로 배치한 후 애니메이션이 시작되도록 로직을 개선하여 연출 완성도를 극대화함.
*   **내 구단 영입하기 버튼(btnCollect) 충돌 수정**:
    *   가챠 오프닝 후 정상적으로 수집을 완료할 수 있도록 `index.html`에 누락되어 있던 `btnCollect` 버튼을 알맞은 위치에 재배치하고 동작을 연동함.

### 📝 4) 날짜별 인텔리전트 영단어 스케줄러 출제 엔진 도입 및 셔플 출제 설계
*   **기존 방식**: 최근 추가된 순 60개 단어 중에서 순차적으로 오프셋(`quizOffset`)을 추적하고 순차 범위 학습을 제어하던 방식.
*   **변경 사항 (지능형 스케줄러)**:
    *   **날짜 기반 자동 매핑**: 시스템 날짜를 감지하여 `QUIZ_WORDS_BY_DATE` 맵핑 객체에서 **"오늘보다 작거나 같으면서(<=) 가장 최신인 날짜"**에 등록된 교재 단어 세트(각 22단어 분량)를 실시간 판단하여 출제 풀로 자동 연계.
    *   **Fisher-Yates 무작위 셔플**: 해당 날짜 세트의 전체 단어 풀을 무작위로 섞은 후 **정확히 5개의 단어**만을 퀴즈 큐(`quizQueue`)로 추출하여 중복 없이 다이내믹하게 출제.
    *   **오프라인 가드 및 안전 보장(Fallback) 구축**: 매칭되는 날짜 스케줄이 비어 있거나 부재할 경우 자동으로 전역 통합 백업 풀(`QUIZ_WORDS`)의 최신 25개 단어로 즉시 리턴(Fallback)하여 시스템 먹통 및 예외 충돌을 완벽 차단.

### 📚 5) 신규 대규모 교재 단어 업데이트 (총 8개 예약 그룹, 402개 단어 대규모 확장)
*   **추가된 내용**: 교재의 주요 챕터 및 이미지(1번부터 14번) 전체를 분석하여 중복이 제거된 **총 176개의 신규 영단어와 뜻**을 이원화 탑재(일자별 스케줄러 세트 + 전역 백업 풀).
*   **등록된 신규 스케줄러 날짜 및 주제 그룹 (각 22단어 탑재, 총 176단어)**:
    *   `260531`: 디바이스 사용 습관, 두뇌 자극 및 숙면 유도 (22단어)
    *   `260602`: 일상 기상, 캠핑, 날씨 및 감정 묘사 (22단어)
    *   `260606`: 용, 불, 경기 승리 및 준비 행동 동사 (22단어)
    *   `260609`: 자연환경, 연못, 껍데기 및 달팽이/곤충 보호 (22단어)
    *   `260613`: 지구본, 종/시계 알람 및 묘사 공간 도형 (22단어)
    *   `260616`: 종이접기, 삼각형/직사각형 및 방향/날개 묘사 (22단어)
    *   `260620`: 중간 크기, 신체(입, 코, 혀) 및 2차원 다각형 오려 내기 (22단어)
    *   `260623`: 요트, 우주선, 파인애플 및 입체 공간 모퉁이 묘사 (22단어)
*   **퀴즈 시스템 연동**: 전역 백업 풀(`QUIZ_WORDS`)이 기존 226단어에서 신규 단어 176단어가 하단에 차곡차곡 동기화 누적되어 **총 402단어**의 역대 최대 규모 영단어 보관소로 업그레이드 완료.

### 🎨 6) 전북 현대 공식 엠블럼 (SVG) 적용 및 브랜드 디자인 강화
*   **배경**: 기존 트로피 및 쉴드 형태의 일반 FontAwesome 아이콘으로 렌더링되던 메인 팀 디자인 요소를 개선하여 팬심과 현실감을 높임.
*   **반영 사항**:
    *   **헤더 메인 로고**: 기존 트로피 아이콘 대신 `img/mark_jb.svg` 공식 엠블럼을 헤더 로고 영역에 완벽히 배치. 마크에 은은한 전북 초록색의 네온 글로우 효과(`filter: drop-shadow`)와 크기가 부드럽게 커졌다 작아지는 미세 애니메이션(`emblemPulse`)을 적용하여 고급스러운 아이덴티티 연출.
    *   **경기 진행 매치업 보드 (Scoreboard)**: 전북 현대가 홈 또는 원정팀으로 출제될 때 매치업 화면의 팀 엠블럼 영역에 공식 초록색 SVG 엠블럼을 동적으로 렌더링하도록 퀴즈/시뮬레이터 로직 개선.

### 📅 7) K리그 일 단위 진행 제한 및 경기 완료 포인트 보상 추가 & K리그 팀명 변경
*   **K리그 일 단위 경기 제한**: 학습 과적합 방지 및 현실적인 일 단위 리그 운영을 위해 **하루에 단 한 경기만 진행할 수 있도록 제한**을 구축했습니다.
    *   **개발자 모드 바이패스**: `ooks12` 계정의 개발자 모드 활성화 시에는 이 제한을 해제하여 무제한 시뮬레이션이 가능합니다.
*   **경기 참여 보상 시스템**: 경기 승패나 결과(승/무/패)와 전혀 무관하게, 리그 경기를 정상 완수하면 **무조건 +1 FP(가차 포인트) 보상**이 지급되도록 채점 보상을 확대 연동했습니다.
*   **K리그 참가 구단 교체**:
    *   `수원 FC` (suwon_fc) ➔ **`부천 FC` (bucheon_fc)** 로 교체.
    *   `대구 FC` (daegu) ➔ **`FC 안양` (anyang)** 로 교체.
    *   K리그 12팀 프리셋 및 라운드별 경기 대진 Fixtures까지 완벽히 교체 동기화 완료.

### 🧹 8) app.js 비대화 문제 해결을 위한 자바스크립트 구조 리팩토링 (전통적 스크립트 분할)
*   **리팩토링 배경**: `app.js` 파일이 2,500줄 이상으로 비대해져 코드 가독성 저하 및 검색 시간 지연 문제 발생.
*   **로컬 실행 보장(CORS 우회)**: 별도의 Node.js 서버나 가상 환경 없이 기존처럼 더블 클릭(`file://` 프로토콜)만으로도 즉시 실행이 가능하도록, HTML 스크립트 태그를 순서대로 나열하여 전역 스코프를 공유하는 **전통적 스크립트 분할 방식** 채택.
*   **모듈별 코드 이관**:
    *   **사운드 엔진 (`sound.js`)**: 오디오 연출 및 효과음 재생 로직(`initAudio()`, `playSound()`)을 완벽 분리.
    *   **영어 단어 퀴즈 엔진 (`quiz.js`)**: 단어 검증 로직(`checkKoreanAnswer()`), 퀴즈 상태 제어(`initQuizRound()`, `renderQuizCurrent()`), 정답 판정 및 패스 처리 등 약 500줄 가량의 독립된 비즈니스 로직 전량 이관.
*   **결과**: `app.js` 본문 파일 크기가 기존 약 2,500줄에서 **1,900줄 대**로 슬림해졌으며 코드 검색 및 수정 효율이 극대화됨.

### 🔄 9) 영어 단어 퀴즈 출제 순서 초기화 버튼 추가
*   **추가 배경**: 유저가 원할 때 최신으로 추가된 단어(맨 마지막 배열)부터 퀴즈가 다시 출제되도록 리셋하는 편의 기능 요청.
*   **반영 사항**:
    *   **UI 버튼 배치**: '영어 단어 퀴즈' 타이틀 옆에 미려하게 디자인된 **[🔄 순서 초기화]** 글래스모피즘 버튼 배치. 마우스 호버 시 금빛 광채 효과와 입체 애니메이션 구현.
    *   **초기화 비즈니스 로직 (`resetQuizOffset()`)**: 버튼 클릭 시 브라우저 컨펌 확인창을 띄운 뒤 `quizOffset`을 즉시 `0`으로 세팅하고 `initQuizRound()`를 호출하여 가장 최근 추가된 최신 단어 세트(역순 10개)부터 바로 출제되도록 갱신. 로컬스토리지 및 Firestore(로그인 상태 시)와도 즉시 연계 세이브되도록 안전 장치 적용.

### 🔄 10) 카드 뽑기 화면 보유 포인트 추가 표시
*   **추가 배경**: 유저가 카드 뽑기를 진행할 때 현재 보유한 FP(포인트)를 상단 헤더뿐만 아니라 카드 뽑기 버튼 바로 하단에서도 직관적으로 확인할 수 있도록 요청.
*   **반영 사항**:
    *   **UI 레이아웃**: `index.html` 내 카드 팩 개봉비용 바로 위에 보유 포인트를 보여주는 `.pack-points-info` 요소를 추가 디자인하여 배치.
    *   **동적 바인딩**: `app.js` 내 `renderUserPoints()`가 호출될 때 헤더 포인트 위젯뿐만 아니라 카드 뽑기 화면 내 신규 포인트 라벨(`#packUserPointsVal`)의 값도 실시간으로 동기화되어 갱신되도록 연동.

### 🎨 11) 모바일(360x800) 카드팩 빈공간 축소 및 중복 타이틀 숨김 처리
*   **추가 배경**:
    *   모바일 화면에서 카드팩 이미지가 0.75~0.85 비율로 축소되면서 발생하는 레이아웃 상의 과도한 하단 여백(Whitespace)을 줄여달라는 요청.
    *   하단 네비게이션 탭이 이미 각 메뉴를 직관적으로 명시하므로, 화면 상단의 크고 중복된 메인 섹션 타이틀 텍스트를 숨겨 화면을 효율적으로 활용하고자 함.
*   **반영 사항**:
    *   **카드팩 빈공간 해결**: `transform: scale()` 동작 시 차지하는 가상 영역과 실제 여백 편차를 계산하여 모바일 미디어 쿼리 내에 음수 `margin-bottom`(`-72px`, `-120px`)을 유동적으로 적용. 추가적으로 모바일 기기에서의 `.pack-container` `min-height: auto;`로 강제 조율하여 버튼이 카드팩 아래에 부드럽게 붙도록 개선.
    *   **중복 타이틀 숨김**: 모바일 브레이크포인트(max-width: 768px) 영역에서 모든 메인 섹션의 `h2.deck-title`을 `display: none;` 처리하여 단어 퀴즈 탭 내의 '순서 초기화' 및 '진행도' 위젯이 가로 일렬로 깔끔하게 배치되도록 공간 확보 극대화.

### 🎨 11) 모바일(360x800) 카드팩 빈공간 축소 및 중복 타이틀 숨김 처리
*   **추가 배경**:
    *   모바일 화면에서 카드팩 이미지가 0.75~0.85 비율로 축소되면서 발생하는 레이아웃 상의 과도한 하단 여백(Whitespace)을 줄여달라는 요청.
    *   하단 네비게이션 탭이 이미 각 메뉴를 직관적으로 명시하므로, 화면 상단의 크고 중복된 메인 섹션 타이틀 텍스트를 숨겨 화면을 효율적으로 활용하고자 함.
*   **반영 사항**:
    *   **카드팩 빈공간 해결**: `transform: scale()` 동작 시 차지하는 가상 영역과 실제 여백 편차를 계산하여 모바일 미디어 쿼리 내에 음수 `margin-bottom`(`-72px`, `-120px`)을 유동적으로 적용. 추가적으로 모바일 기기에서의 `.pack-container` `min-height: auto;`로 강제 조율하여 버튼이 카드팩 아래에 부드럽게 붙도록 개선.
    *   **중복 타이틀 숨김**: 모바일 브레이크포인트(max-width: 768px) 영역에서 모든 메인 섹션의 `h2.deck-title`을 `display: none;` 처리하여 단어 퀴즈 탭 내의 '순서 초기화' 및 '진행도' 위젯이 가로 일렬로 깔끔하게 배치되도록 공간 확보 극대화.

### 🎓 12) 영어 단어 퀴즈 레벨(Level) 시스템 도입
*   **추가 배경**: 유저가 단어 학습을 연속으로 완수할 때 학습 동기 부여 및 성취감을 고취시킬 수 있도록 RPG 스타일의 레벨(Level) 성장 시스템 탑재 요청.
*   **반영 사항**:
    *   **레벨 성장 로직**: 단어 퀴즈 1세트(10문제 완료)를 모두 올바르게 해결할 때마다 **사용자의 레벨이 1씩 영구 증가**하도록 비즈니스 엔진(`quiz.js`) 개편.
    *   **영구 저장 및 클라우드 동기화**: `userLevel` 변수를 전역 선언하여 로컬스토리지(`fc_star_user_level`) 캐싱 및 로그인 상태 시 `db.js` Firestore 가상/실제 클라우드 서버 데이터 백업 시스템과 자동 세이브 연동 완료.
    *   **단어 퀴즈 화면 UI**: '영어 단어 퀴즈' 탭 내 우측 진행도 바로 옆에 **레벨: 1** 형태로 레벨 표시기 추가 바인딩.
    *   **레벨업 축하 피드백 연출**: 10문제 완료 시 나타나는 성공 오버레이에 **"레벨 업! Lv. X 달성 🚀"** 골드 뱃지를 동적으로 구현하여 시각적 성취감 극대화.

### 🎁 13) 레벨별 특별 보상 및 '이승우' 특급 선수카드 지급 시스템 구축
*   **추가 배경**: 특정 타겟 레벨 달성 시 유저에게 장기적인 학습 목표를 제시하고, 도달 시 즉각적이고 특별한 보상을 안겨주는 성장 보상 시스템 구축 요청.
*   **반영 사항**:
    *   **레벨 2 도달 시 목표 알림**: 영어 단어 퀴즈 세트 완료 후 레벨 2가 되는 시점에 **"레벨 10 달성 시 '이승우' 카드를 획득할 수 있습니다. 레벨 10마다 '특별한' 카드가 제공됩니다."** 라는 골드 테두리형 전용 프리미엄 안내 팝업(`levelRewardModal`)을 노출해 동기 부여 제공.
    *   **레벨 10 도달 시 이승우 카드 확정 지급**: 실제로 퀴즈를 풀어 레벨 10을 달성하는 순간, **"이승우(LW, 오버롤 82)"** 선수 카드를 사용자 덱(`playerDeck`)에 강제 지급 및 저장 처리. 이미 보유하고 있다면 **각성 수치(Awakening)를 +1** 상승시켜 수집 가치를 보존.
    *   **레벨 20, 30 등 10배수 고레벨 도달 시 랜덤 카드 보상 지급**: 향후 추가될 레벨별 고유 스페셜 카드가 준비되기 전 임시 조치로, **레벨 20, 30, 40 등 10의 배수(단, 10레벨 제외)에 도달할 때마다 선수 데이터베이스(CARDS_DATABASE)에서 무작위로 1명을 추출하여 즉시 지급하는 룰 적용**. 동일 카드를 보유 중일 시 각성 수치(+1) 상승 연계 적용 완료.
    *   **레벨 보상 팝업 레이아웃**: 프리미엄 글래스모피즘 기반의 전용 알림 창 `#levelRewardModal`을 `index.html`에 구조 설계하여 확인 버튼 클릭 시 자연스러운 애니메이션과 함께 닫히도록 제작. 앞으로도 레벨 10이 오를 때마다 특별 보상이 지급될 것임을 나타내는 안내 문구도 추가 바인딩 완료.
    *   **개발자 레벨 조율 디버거 추가**: `ooks12` 계정의 개발자 모드 전용으로 단어 퀴즈 화면 내 **레벨 라벨을 클릭 시 임의의 레벨로 강제 조정할 수 있는 `developerSetLevel()` 치트 탑재**. 이를 통해 레벨 10 또는 20, 30으로 즉시 조율 시 퀴즈 실전 완료 타이밍과 정확히 100% 동일하게 이승우/랜덤카드 획득 팝업 및 수집 저장이 완벽하게 작동하는지 개발자 단독으로 빠르게 교차 검증 가능하도록 연동 완료.

### 🃏 14) 내 컬렉션(덱) 카드 능력치(Rating) 내림차순 정렬 적용
*   **추가 배경**: 유저가 수집한 카드들이 영입 순서가 아닌, 선수의 실제 능력치(오버롤 점수)가 높은 순대로 정렬되어야 구단의 전력 분포를 한눈에 직관적으로 파악할 수 있으므로 이에 대한 정렬 시스템 개선 요청.
*   **반영 사항**:
    *   **정렬 정밀화**: `app.js` 내 `renderDeck()` 렌더링 함수에 내장 정렬(`keys.sort()`) 알고리즘 설계.
    *   **각성 보너스 연계 적용**: 선수의 단순 '기본 능력치'뿐만 아니라 중복 카드를 획득하여 상승한 **'각성 보너스 스탯(+1~+5)'이 최종 합산 반영된 실제 오버롤 점수(`getAwakenedCard().rating`)를 기준**으로 실시간 내림차순(점수가 높은 순)으로 자동 정렬되도록 고도화하여 수집 성장의 재미를 강화.

### 🃏 15) 레벨 20 특별 보상 '손흥민' 카드 출시 및 연동
*   **추가 배경**: 유저가 10레벨을 돌파하고 장기적인 성장의 가치를 느낄 수 있도록 레벨 20 도달 시 대한민국을 대표하는 프리미어리그 월드스타 '손흥민' 특별 카드가 100% 확정 지급되도록 특별 보상 라인업 확장 요청.
*   **반영 사항**:
    *   **손흥민 선수 데이터 생성 (`player/player_data.js`)**: 토트넘 홋스퍼 브랜드 테마(딥 네이비 `#132257`, 화이트, 골드 광채)를 적용하고, 월드클래스 오버롤 점수 **`89`**에 포지션 **`LW`**, 초고속 페이스(`PAC: 91`), 가공할 결정력(`SHO: 89`) 스펙의 특급 선수 카드 객체 `"son_heung_min"` 제작 완료.
    *   **레벨 20 획득 로직 탑재 (`app.js`)**: 퀴즈 1세트 완료로 **레벨 20**에 도달하는 시점에 손흥민 카드가 확정 영입되며, 덱 소유 시 각성 단계(+1)가 증가하도록 연동. 전용 축하 팝업과 전용 문구(*Lv. 20 도달 기념으로 대한민국 최고의 월드클래스 슈퍼스타 '손흥민' 선수카드가 지급되었습니다!*)가 나오도록 모달 출력 분리 설계 완료.

### 🃏 16) 레벨 30 특별 보상 '이강인' 전설 카드 출시 및 연동
*   **추가 배경**: 레벨 20에 이어 레벨 30 도달 시 수집할 수 있는 대한민국 대표 특급 플레이어 '이강인' 특별 전설 카드의 추가 및 전용 지급 연동 요청.
*   **반영 사항**:
    *   **이강인 선수 데이터 생성 (`player/player_data.js`)**: 파리 생제르맹(PSG) 팀 테마(파리 블루 `#002F6C`, 레드, 골드 프레임)를 입히고, 전설 카드 등급으로 오버롤 **`86`**, 포지션 **`CAM`**, 탁월한 패싱(`PAS: 89`) 및 드리블(`DRI: 88`) 능력치를 가진 특급 미드필더 `"lee_kang_in"` 카드 추가 완료.
    *   **레벨 30 달성 보상 연동 (`app.js`)**: 사용자가 퀴즈를 완료하여 **레벨 30**에 도달하는 순간 이강인 전설 카드를 사용자 덱에 강제 지급 및 저장되도록 구현. 중복 소유 시 각성 수치(+1)가 적용되며, 레벨 30 달성 전용 보상 축하 문구가 동적으로 팝업되도록 설정 완료.

### 🛡️ 17) 전북 현대 18인 전체 선수 카드 특징 설명 작성 및 '캡틴' 김태환 특별 표기
*   **추가 배경**: 구단에 소속된 모든 선수 카드의 몰입도와 재미를 높이기 위해, 각 선수의 개성을 반영한 고유의 백-설명(Characteristics/Description)을 부여하고, 전북 현대의 주장인 김태환 선수에게 캡틴 관련 표기를 추가하도록 요청.
*   **반영 사항**:
    *   **18인 선수 고유 설명 부여 (`player/player_data.js`)**: `lee_bum_soo`, `kim_tae_hwan`, `jeong_tae_wook`, `구자룡`, `안현범` 등 전북 현대 스쿼드 18명 전원의 포지션 및 플레이 스타일을 반영한 다채롭고 고급스러운 설명 텍스트를 `description` 필드로 대거 작성 및 추가.
    *   **김태환 '캡틴' 특화 설명**: 김태환 선수의 설명에 **"전북의 든든한 캡틴"** 문구를 정식 반영하여 팀의 리더로서의 상징성을 부여 완료.

### 🏆 18) 2026 K리그 12개 구단 공식 엠블럼 연동 및 경기 보드/순위표 UI 고도화
*   **추가 배경**: K리그 구단들이 맞붙을 때 실제 리그의 현장감을 고취하기 위해, `img/` 폴더에 구비된 타 구단 공식 엠블럼 이미지 자산들을 시스템 내에 연동하고, 상대 팀 선수들의 득점/도움 스탯이 실시간으로 시뮬레이션되도록 개선 요청.
*   **반영 사항**:
     - getTeamEmblemPath()에 J1리그 및 FA컵 16개 구단 엠블럼 매핑 및 img/ 폴더 내 고화질 투명 PNG 엠블럼 16종(mark_tokyo.png, mark_kobe.png 등 200x200 RGBA) 정규화 제작 배치 완료.
    *   **타 팀 선수 시뮬레이션 및 개인 스탯 레이스 구축**:
        *   `player/other_teams_data.js`를 신설하여 2026 K리그 11개 상대 구단들의 대표 선수 명단 및 포지션 데이터를 완벽히 데이터베이스화 (울산 이동경, 서울 린가드/송민규, 강원 양민혁 등).
        *   매치 시뮬레이션 시, 유저 경기뿐만 아니라 다른 11개 구단들의 경기 내에서 실제 해당 팀 선수들이 일정 확률(~0.25 확률)로 골/도움을 득점하도록 연동하는 `simulateOtherPlayersStats()` 시스템 구축.
        *   리그 페이지 내에 실시간으로 집계되는 **[K리그 1부 득점 순위 (Top 5)]** 및 **[도움 순위 (Top 5)]** 개인 타이틀 레이스 위젯을 유려한 UI 디자인으로 탑재 완료.
        *   개인 타이틀 레이스 내에서 유저가 보유한 전북 현대 선수가 랭크인될 경우, 한눈에 알아볼 수 있도록 **형광 초록 네온 배경과 금색 글씨(Gold Highlight)**로 스포트라이트 처리하여 몰입감 극대화.
    *   **안전한 데이터 마이그레이션**: 상대 팀 스쿼드나 구단 프리셋이 업데이트되는 과정에서 기존 유저 세이브 파일이 손상되거나 게임이 멈추지 않도록, `initLeague()` 실행 시 기존 기록을 신규 구단/선수 구조로 안전하게 전환해주는 마이그레이션 체크 로직 설계 완료.

### 📱 19) 모바일 반응형 순위표 가독성 개선 및 시즌 리셋 버튼 위치 재배치
*   **추가 배경**:
    *   순위표에 각 구단 엠블럼 이미지가 추가되면서 모바일(좁은 화면) 환경에서 텍스트가 겹치거나 가로로 늘어지는 시각적 레이아웃 붕괴 문제 해결 요청.
    *   모바일 환경에서 레이아웃을 망가뜨리며 길게 표시되던 '시즌 리셋' 버튼을 1줄로 정렬하고, 자주 사용하지 않는 특성을 감안해 페이지 최하단으로 깔끔히 이동시켜 줄 것을 요청.
*   **반영 사항**:
    *   **모바일 순위표 최적화 (`style.css`)**: 미디어 쿼리(640px 이하) 내에서 순위표의 non-vital 열(승, 무, 패, 득실차 등)을 `display: none;` 처리하고, 팀명과 승점(PTS)에 여유 공간을 몰아주어 글씨 겹침 현상을 원천 차단함.
    *   **시즌 리셋 버튼 최하단 재배치 및 스타일 보정**:
        *   `index.html` 내에서 기존 순위표 상단/중간에 위치하던 시즌 리셋 버튼 `#btnResetSeason`을 리그 탭 및 페이지 전체의 **가장 최하단 영역(득점/도움 순위표 아래)**으로 구조적 위치를 이동시킴.
        *   모바일 기기에서 텍스트가 여러 줄로 줄바꿈되어 깨지는 현상을 방지하고자 `white-space: nowrap;` 스타일링을 강제 지정하여 항상 깔끔하게 한 줄 버튼으로 유지되도록 보정함.

### 🏛️ 20) 명예의 전당 시즌 결산(득점/도움 1위) 및 '통산 성적'(승/무/패, 골득실, 득점 Top 3) 트래킹 시스템 구축
*   **추가 배경**: 단발성 리그 시뮬레이션을 넘어, 유저가 시즌을 거듭하며 쌓아 올린 역사를 보존할 수 있도록 명예의 전당(Hall of Fame)의 기능을 극대화하고, 팀의 역사적인 통산 누적 데이터를 추적하고자 함.
*   **반영 사항**:
    *   **시즌 결산 개인 타이틀 수상 기록 보존 (`app.js`)**: 시즌 종료 시점에 우리 팀(전북 현대) 선수가 K리그 전체 득점왕 또는 도움왕을 차지했을 경우, 명예의 전당 시즌 우승 기록에 해당 선수의 이름과 스탯이 **"🏆 득점왕: OOO (X골)", "🏆 도움왕: OOO (X도움)"** 형태로 영구 보존 및 렌더링되도록 결산 알고리즘 설계.
    *   **통산 누적 성적 (All-Time Stats) 대시보드 구축**:
        *   유저의 모든 시즌 성적을 누적 관리할 수 있도록 `careerStats` (통산 승, 무, 패, 득점, 실점 및 개인별 누적 득점 기록) 변수를 도입하고 `localStorage`와 Firebase Cloud 간의 자동 실시간 세이브/로드 체계 연동.
        *   명예의 전당 탭 상단에 **[통산 누적 성적]** 대시보드를 미려한 글래스모피즘 박스로 설계.
        *   통산 전적(승률 표시 포함) 및 팀의 **"All-Time 역대 최고 득점자 Top 3"** 랭킹을 실시간 집계하여 골드/실버/브론즈 메달 아이콘과 함께 동적으로 출력하도록 UI 연동 완료.

### 📱 21) PWA(Progressive Web App) 도입을 통한 홈 화면 앱 설치 기능 추가
*   **추가 배경**: 사용자가 매번 웹 브라우저 URL 주소를 쳐서 진입하는 번거로움을 해결하고, 모바일 및 데스크톱 환경에서 마치 실제 설치형 네이티브 앱처럼 단축 아이콘으로 즉시 실행하고 오프라인 캐싱 혜택을 누릴 수 있도록 요청.
*   **반영 사항**:
    *   **`manifest.json` 신설**: 앱의 이름(`FC STAR`), 테마 컬러, 백그라운드 컬러, 시작 URL 등을 규정하고, 전북 현대 공식 엠블럼(`img/mark_jb.svg`)을 앱 공식 설치 아이콘으로 완벽히 설정 완료.
    *   **`sw.js` (Service Worker) 신설**: 핵심 정적 파일(HTML, CSS, JS, 음향, 이미지 자산)들을 웹브라우저 백그라운드 캐시에 영구 보관하고 오프라인 상태에서도 작동할 수 있게 캐싱 로직 설계.
    *   **PWA 연동 및 등록 로직 구현 (`app.js`, `index.html`)**: HTML 헤더에 매니페스트 링크를 추가하고, `app.js` 로드 시 서비스 워커(`sw.js`)를 안전하게 등록하여 브라우저 조건 충족 시 주소창에 "앱 설치" (홈 화면에 추가) 배너가 부드럽게 나타나도록 연동 완료.

### 🛠️ 22) 카드 세부 레이아웃 보정 및 플레이어 데이터 문법 오류 디버깅
*   **반영 사항**:
    *   **스쿼드 데이터 Syntax Error 해결 (`player/player_data.js`)**: 선수 데이터베이스의 마지막 요소(`lee_ju_hyeon`) 뒤에 누락되었던 괄호 닫기(`}`) 문법 오류를 디버깅하여 `CARDS_DATABASE` 변수가 웹브라우저에서 `undefined`로 평가되어 로그인이 막히던 크리티컬한 버그를 완벽히 해결함.
    *   **카드 오버롤(Overall Rating) 스탯 오버랩 튜닝 (`style.css`)**: 3D 카드 디자인의 등급 뱃지 및 각성 별점 위치(`top: 1.2rem` ➔ `top: 0.6rem`)와 세부 스탯 위치(`top: 2.2rem`)를 섬세하게 평행 이동시켜, 카드 팩을 오픈하거나 덱을 렌더링할 때 선수의 오버롤 점수 텍스트와 시각적으로 겹치지 않고 고급스럽게 정돈되도록 스타일 보정 완료.

### 🔄 23) 멀티 PC 동기화 가이드(agent.md) 신설 및 실제 코드 괴리율 정정
*   **추가 배경**: 두 PC 간 소스 코드만 공유되고 대화 기록은 유실되는 환경의 연속성을 확보하고, 기존 기획서와 실제 배포 소스 코드 간 발생한 괴리를 바로잡아 AI 에이전트의 오작동을 차단하고자 함.
*   **반영 사항**:
    *   **`agent.md` 초간결 신설**: 에이전트가 로딩 즉시 스펙을 파악하도록 핵심 수학적 공식(1% 독립 확률, 포메이션 OVR 및 득점률 계산식)과 대기 중인 요구사항만 요약 박제.
    *   **퀴즈 문항 팩트체크 정정**: 기존 로그상 10문제로 설명되던 퀴즈 세트가 실제로는 **5문제** 완료 시 레벨업 및 보상이 연동됨을 확인하여 바로잡음.
    *   **출제 알고리즘 괴리 정정**: 기존 기획에 존재하던 60개 단어 순환 오프셋 대신, 당일 날짜(`YYMMDD`)를 스케줄러 `QUIZ_WORDS_BY_DATE`에 매핑하여 단어 풀을 무작위 추출 및 셔플 출제하는 **지능형 날짜 스케줄러**가 실질적으로 돌아가고 있음을 확인하여 동기화함.
    *   **레벨 40 보상 누락 교정**: 누락되었던 **Lv. 40 도달 시 '박지성(Legend)' 전설 카드** 확정 지급 및 각성 연동 비즈니스 상태를 확인하여 기록 최신화 완료.

### 🔄 24) 4-2-3-1 포메이션 AM 슬롯 배치 자유도 향상 (W, CM 기용 지원)
*   **추가 배경**: 4-2-3-1 포메이션의 중앙 공격형 미드필더(AM) 자리에 현실 축구 고증에 따라 전방위 미드필더(CM)뿐만 아니라 측면 파괴력이 강한 윙어(W - LW/RW)들까지 유연하게 기용하여 공격진의 스위칭 시너지를 극대화하기 위함.
*   **반영 사항**:
    *   **포지션 호환성 검증 개편 (`js/squad.js`)**: `isPositionCompatible` 내에 `displayPos === 'AM'` 분기를 신설하여, AM 슬롯에 배치 시 `['CM', 'LW', 'RW']` 세 가질 모두 통과(True)시키도록 로직 재설계 완료.
    *   **전술 적합도 및 보너스 엔진 연동**: AM 자리에 윙어를 기용하더라도 해당 윙어의 실시간 각성 스펙 OVR과 드리블 능력치 보너스가 `js/match.js` 경기 공격 찬스 공식과 정밀하게 유기적으로 맞물려 정상 연동됨을 교차 검증 완료.

### 🔄 25) 이승우 국가대표 '스페셜' 카드 신설 및 레벨 보상 라인업 재정비
*   **추가 배경**: 국대 이미지 자산(`이승우_kr.png`)을 활용하여 새로운 동기부여 요소인 태극전사 이승우 카드를 신설하고, 레벨 40/50 특별 보상 라인업을 리빌딩하여 유저의 중장기적인 영어 단어 학습 성취감을 고취하고자 함.
*   **반영 사항**:
    *   **선수 데이터베이스 신설 (`player_data.js`)**: `"lee_seung_woo_kr"` 카드 정보 추가. 태극전사 국대 테마(프라이머리 레드, 세컨더리 네이비, 스페셜 네온 핑크 광채 `#ff2a55`), 86 OVR, LW 포지션, **패스(PAS) 능력치 83 지정**, 국대 활약 설명 상세 추가.
    *   **스페셜 등급 3D 카드 렌더링 지원 (`js/card.js`)**: `generateCardHTML` 내에 신규 `"special"` 등급 분기를 신설하여, 대한민국 전용 Red & Navy 메탈릭 그라데이션 광채 배지(✨ 스페셜, 섀도우 포함)가 카드 상단에 입체감 있게 노출되도록 디자인 최적화 완료.
    *   **개별 스페셜 카드 독립 1% 가챠 공식 구현 (`js/pack.js`)**: `openPack` 실행 시 레전드($N_L$)와 스페셜($N_S$) 카드가 각각 정확히 1%의 독립된 등장 확률을 누리도록 전체 프리미엄 확률을 $(N_L + N_S) \times 1\%$로 동적 연산하는 고품격 수학적 가챠 시스템 탑재 완료.
    *   **레벨 보상 릴레이 구조 재배치 (`js/auth.js`)**:
        *   **Lv. 40**: 태극전사 **'이승우(스페셜)'** 카드 지급으로 갱신.
        *   **Lv. 50**: 기존 40 레벨 보상이었던 불멸의 캡틴 **'박지성(Legend)'** 카드로 변경 및 재배치.
        *   Lv. 2에서 팝업되는 목표 달성 안내 문구 및 레벨 40/50 도달 시 나타나는 골드 테두리형 안내 오버레이 문구 완벽 동기화 및 정정 완료.

### 🔄 26) 친선 경기 5초 타임아웃 레이스 및 로컬 캐싱 폴백 엔진 구축
*   **추가 배경**: 친선경기 탭 진입 시 가끔씩 무한 로딩(스피너만 회전) 현상이 발생하는 문제 해결을 요청함. 외부 API(`window.dbService.fetchRankings()`)가 네트워크 불통, 방화벽, Firebase 할당량 제한 등으로 인해 무한 보류 상태가 될 때 UI가 굳어버리는 크리티컬한 레이아웃 먹통 현상으로 분석됨.
*   **반영 사항**:
    *   **5초 타임아웃 레이스 (`js/match.js`)**: 친선전 상대 목록 로드 시 `Promise.race()`를 활용하여 5초(`5000ms`) 타임아웃 프로미스와 Firestore 호출을 병렬 경쟁 수행하도록 아키텍처 개선.
    *   **원격 유저 로스터 로컬 캐싱**: API 호출 성공 시 가입된 유저 로스터 배열 전체를 로컬스토리지 `fc_star_friendly_users_cache` 키로 즉시 직렬화 저장.
    *   **2단계 오프라인 폴백 세이프가드**:
        *   네트워크 에러 또는 5초 타임아웃 초과 시, 로컬 캐시 데이터를 최우선으로 파싱하여 매칭 리스트를 복구 및 자동 출력하도록 설계.
        *   로컬 캐시마저 존재하지 않는 완전 신규 기기의 경우에만 시각적 경고 문구(*네트워크 연결이 불안정하며, 저장된 오프라인 캐시 데이터가 없습니다.*)를 제공하는 2단계 안전 보완책 수립.
    *   **폴백 로드 시 시각적 Toast 경보 연동**: 캐시 데이터를 복원하여 화면을 구성한 경우, 사용자에게 오프라인 캐시 데이터가 사용 중임을 투명하게 알릴 수 있도록 *"⚠️ 네트워크 지연으로 오프라인 캐시 데이터를 로드했습니다."* 라는 네온 오렌지 경고 Toast를 하단에 즉각 팝업함.
    *   **코드 모듈화 리팩토링**: 정상 성공 케이스와 예외/타임아웃 캐시 로딩 케이스에서 중복되어 쓰이던 유저 카드 HTML 렌더링 블록을 `renderFriendlyUserList(users, listEl)` 헬퍼 함수로 완전 독립 분리하여 소스 코드의 결합도를 낮추고 유지보수성을 원천 확보함.
    *   **중괄호 문법 오류 긴급 디버깅 (Critical Fix)**: 헬퍼 함수 분리 도중 소스 코드 끝자락에 누락/잔존해 있던 불필요한 닫는 중괄호(`}`) 문법 오류를 추적하여 즉시 제거함. 이 SyntaxError로 인해 브라우저가 `js/match.js` 파일의 파싱을 중단하여 전역 함수인 `syncJeonbukOvr`를 로드하지 못하고, 결국 로그인 시 "계정 데이터 동기화 도중 에러가 발생했습니다: syncJeonbukOvr is not defined" 메시지와 함께 로그인이 실패하던 크리티컬한 버그를 완벽히 해결함.

### 🎨 27) 경기진행 및 포메이션 페이지 하단 100px 안전 여백 확보
*   **추가 배경**: 일부 스마트폰 기종 및 브라우저 하단 시스템 바 또는 하단 고정 탭 메뉴에 가려져 포메이션 페이지의 하단 전술 버튼이나 경기진행 페이지의 '경기 시작' 버튼 등 일부 컨트롤 영역이 클릭되지 않거나 시각적으로 차단되는 레이아웃 겹침 문제를 접수함.
*   **반영 사항**:
    *   **하단 안전 패딩 적용 (`css/global.css`)**: 탭 콘텐츠가 나타나는 주 영역인 `#squadSection`(포메이션 탭) 및 `#matchSection`(경기진행 탭)에 전역 스타일로 `padding-bottom: 100px;`를 적용함.
    *   **사용자 경험 개선**: PC, 태블릿, 모바일 등 기종을 막론하고 두 화면의 최하단 콘텐츠 아래에 항상 넉넉한 100px 높이의 투명한 공백이 확보되어, 스크롤을 끝까지 내렸을 때 하단 고정 탭 바와 겹쳐서 가려지는 불편함을 말끔히 해소함.

### 🎨 28) 3-4-3 포메이션 슬롯 오버랩 디버깅 및 레이아웃 재배치
*   **추가 배경**: 3-4-3 포메이션 화면에서 수비수(특히 중앙 센터백인 LCM)와 골키퍼(GK) 카드가 세로로 겹쳐서 선수 정보 및 OVR 뱃지가 가려지는 문제를 접수함.
*   **반영 사항**:
    *   **3-4-3 슬롯 좌표 전면 미세조정 (`js/squad.js`)**:
        *   골키퍼(GK: `top: 90%`)의 위치는 유지하고, 그 정면에 일렬로 겹치던 중앙 센터백(LCM: 기존 `76%` -> `68%`) 및 좌우 센터백(LCB/RCB: 기존 `74%` -> `66%`)을 각각 위로 올려 수직 공간을 확보함.
        *   수비진의 상향 이동에 맞추어 미드필더진과 공격형 미드필더 슬롯들(RCM: `55%`->`48%`, LB/RB: `48%`->`42%`, CM: `34%`->`28%`)도 정비례하게 위로 리밸런싱함.
    *   **사용자 경험 개선**: 골키퍼와 수비진 사이에 넉넉한 공간이 마련되어 모바일 및 웹 피치 내에서 카드 정보가 절대 가려지지 않고 깔끔하게 독립 분리되어 렌더링되도록 디자인 완성도를 확보함.

### 🔊 29) 단어 퀴즈 자동 발음(TTS) 상시 On 강제 및 토글 UI 제거
*   **추가 배경**: 유저가 단어 학습의 집중도와 효율을 극대화하기 위해, 단어가 노출될 때 항상 발음을 동반하여 학습하도록 자동발음 기능을 100% 켠(On) 상태로 고정하고 번잡스러운 설정 토글 스위치를 감추어 달라고 요청함.
*   **반영 사항**:
    *   **토글 컨트롤 주석 비활성화 (`index.html`)**: 영어 단어 퀴즈 탭 상단 헤더의 단어 순서 초기화 버튼 옆에 배치되어 있던 자동발음 `.quiz-autoplay-toggle` 요소를 HTML 주석 처리 및 숨김(`display: none`) 처리하여 UI 노이즈를 완벽하게 제거함.
    *   **전역 자동재생 상태 상시 참 고정 (`js/state.js`)**: `isQuizTtsAutoplay`의 초기화 기본값 변수 선언부를 `true`로 지정하고, LocalStorage 강제 쓰기(`setItem('..., 'true')`)를 기동하여 기기를 처음 켜도 항상 자동 발음이 켜진(Auto-run) 상태가 유지되도록 백엔드 비즈니스 상태를 강제함.
    *   **렌더링 충돌 예외 방어 (`quiz.js`)**: UI 상에서 체크박스 컨트롤이 보이지 않더라도 `renderQuizCurrent()` 실행 시 널 가드(`if (autoplayCheckbox)`)가 이미 철저히 설계되어 있어 아무런 구문 에러 없이 부드럽게 5문항 자동발화 루프가 돌아가도록 검증 완료함.

---

### 🤝 30) 친선경기 릴레이 매칭 엔진 구축 — 실시간 Firebase 상대 매칭 시스템 (2026-06-01)
*   **추가 배경**: 친선경기 탭에 다른 실제 가입 유저들과 OVR 오름차순으로 순차 릴레이 대결을 진행하고, 매칭 결과가 주간 실시간 순위표에 반영되도록 고도화 요청.
*   **반영 사항**:
    *   **Firestore 전체 조회 후 JS 정렬 방식 적용 (`db.js`)**: `orderBy()` 쿼리 사용 시 `updatedAt` 필드가 누락된 문서들이 전부 유실되는 Firebase 특성을 극복하기 위해 전체 컬렉션을 조회한 후 클라이언트에서 `safeGetDate()` 헬퍼로 안전하게 정렬하도록 구조 변경.
    *   **사용자 ID 보정 (`db.js`)**: Firestore 일부 문서에 `id` 필드가 없는 경우 `doc.id`(문서 키)로 자동 보정하는 `rawId = data.id || doc.id` 폴백 적용.
    *   **실시간 OVR·포메이션·핵심선수 동적 산출 (`db.js`)**: 상대방의 `squadFormation` 및 `playerDeck`(각성 수치 포함)을 실시간 역추적하여 `calculatedOvr`, `activeFormation`, `bestPlayerName`을 동적으로 계산하여 반환.
    *   **전적 없는 유저 순위표 제외 (`js/match.js`)**: `fetchRankings()`로 가져온 전체 유저 중 `w + d + l === 0`인 전적 미보유 유저를 순위표에서 완벽히 필터링하여 표시하지 않도록 처리.
    *   **MOCK 데이터 구별 배지 및 데이터 리프레시 버튼 추가 (`index.html`, `js/match.js`)**: 원격 DB 연결 여부에 따라 실시간 DB(초록) / AI 봇 MOCK(분홍) 상태 배지가 동적으로 전환되고, 헤더의 [데이터 리프레시] 버튼 클릭 시 Firebase 강제 재동기화가 실행됨.

### 📅 31) 친선경기 주간 마감 알고리즘 구현 — 매주 금요일 23:59:59 기준 (2026-06-01)
*   **추가 배경**: 1주일 단위로 친선경기 전적을 마감하고 상위 3개 팀에게 주장 카드 +1 각성 보상을 지급하는 시즌 결산 시스템 구축 요청. 마감 시점은 매주 금요일 밤 23:59:59로 지정.
*   **반영 사항**:
    *   **주간 마감 체크 함수 (`checkFriendlySeasonClose`, `js/match.js`)**: 친선경기 탭 진입 시마다 시즌 시작일(`fc_star_friendly_season_start_date_${myId}`)과 현재 날짜를 비교하여 가장 가까운 금요일 23:59:59 마감일이 지났는지 자동 판정.
    *   **마감 결산 격발 (`triggerFriendlySeasonClose`, `js/match.js`)**: 마감 조건 충족 시 현재 순위표 DOM을 파싱하여 최종 순위를 추출, 1~3위 달성 시 스쿼드 주장 카드 각성 +1 지급(풀강 ★5 시 FP +5 대체 지급), 결산 모달 팝업 출력, 전적 전면 초기화 및 다음 시즌 시작일 갱신.
    *   **주간 마감 결산 모달 UI (`index.html`)**: 프리미엄 글래스모피즘 스타일의 `#friendlyCloseModal`을 신설. 최종 순위, 전적 요약, 주장 카드 강화 보상 상세(Before/After 각성 시각화) 또는 FP 대체 보상 UI가 동적으로 채워져 출력됨.
    *   **D-Day 배지 동적 갱신 (`updateFriendlyMatchPreview`, `js/match.js`)**: 마감까지 남은 일수가 순위표 우상단의 `#friendlyDDayBadge`에 실시간 갱신되고, 마감 임박 시 빨간색으로 경보 변환됨.

### 🛡️ 32) 친선경기 하루 3회 릴레이 제한 및 상태 영구 보존 강화 (2026-06-01)
*   **추가 배경**: 데이터 리프레시 클릭 시 대결 진행 횟수(인덱스, 오늘 대결 수)가 초기화되는 버그 수정 및 새로고침·재로그인 시에도 당일 플레이한 횟수가 보존되도록 요청.
*   **반영 사항**:
    *   **데이터 리프레시 시 릴레이 상태 온존 (`refreshFriendlyOpponentsForce`, `js/match.js`)**: 강제 동기화 함수 내에서 `friendlyCurrentOpponentIndex`와 `friendlyMatchesToday`를 덮어쓰지 않도록 보호. 중계창은 첫 경기(index === 0) 상태일 때만 초기화.
    *   **`friendlyMatchLastDate` 클라우드 동기화 추가 (`js/auth.js`)**: `saveUserProgress()` 저장 데이터에 `friendlyMatchLastDate` 필드 추가. `syncUserDataOnLogin()` 복원 시 해당 필드를 읽어 `localStorage`에도 동기화하여 브라우저 재기동 및 디바이스 변경 후에도 날짜 기준이 유지되도록 강화.
    *   **날짜 변경 시 클라우드 즉시 리셋 동기화 (`initFriendlyMatchState`, `js/match.js`)**: 새로운 날짜가 감지되어 카운터가 0으로 리셋될 때 `saveUserProgress()`를 즉시 호출하여 리셋된 상태가 Firestore에도 즉시 갱신되도록 설계.

### 🗑️ 33) 시즌마감 강제 테스트 버튼 및 함수 완전 삭제 (2026-06-01)
*   **추가 배경**: 개발 검증 목적으로 만들었던 `forceCloseFriendlySeason()` 함수와 관련 테스트 UI 요소를 배포 코드에서 완전히 제거 요청.
*   **반영 사항**:
    *   `js/match.js` 내 `forceCloseFriendlySeason()` 함수 전체 삭제. 자동 마감 조건(`checkFriendlySeasonClose`)과 모달 내 보상 수령 버튼(`closeFriendlyCloseModal`)만 남아 정식 배포 플로우로 운영됨.






### 🔄 34) 기성용 & 김민재 신규 레전드 카드 생성 및 레벨 60 보상 연동 (2026-06-02)
*   **기성용 (`ki_sung_yueng`) 카드**: CM 포지션, 87 OVR, **패스(PAS) 능력치 92로 지정된 전설(legend) 등급 카드**를 신규 탑재. 소속 클럽은 **`KOREA`** 국대로 설정하고 이미지 `player/기성용.png` 매핑.
*   **김민재 (`kim_min_jae`) 카드**: CB 포지션, 87 OVR, **패스(PAS) 능력치 80 이상(80 지정)의 전설(legend) 등급 카드**를 신규 탑재. 소속 클럽은 `BAYERN MUNICH`로 설정하고 이미지 `player/김민재.webp` 매핑.
*   **레벨 60 달성 보상 지정 (`js/auth.js`)**: 퀴즈를 풀고 **레벨 60**에 도달하는 시점에 기성용 전설 카드가 유저에게 확정 지급되도록 연동. 레벨 2 진입 시 보상 안내 팝업 문구 및 레벨 60 달성 전용 보상 축하 문구를 추가 연동 완료.

### 🎨 35) 카드 이미지 텍스트 왼쪽 정렬 및 팀 이름 배치 최적화 (2026-06-02)
*   **카드 좌측 정렬 및 여백 확보 (`css/card.css`)**: 카드 전면 오버롤, 포지션, 국적 마크, 팀 이름이 포함된 헤더 정보 컨테이너(`.card-header-stats`)를 왼쪽 정렬(`align-items: flex-start`)로 변경하고 카드 가장자리로부터 **`20px` 왼쪽 마진**(`left: 20px`)을 주어 안정적인 레이아웃 구축.
*   **팀 이름 하단 배치 (`js/card.js`, `css/card.css`)**: 기존 상단 헤더 영역에 묶여있던 팀 이름(`<div class="card-club">`) 엘리먼트를 선수 이미지가 나오는 **`.card-image-container` 영역 내부 하단**으로 이동시킴. 수치적으로 이미지 하단 경계선으로부터 **`10px` 여백**(`bottom: 10px`, `left: 20px`)에 정확하게 절대 좌표 배치되도록 조정하여 카드 종류 및 크기 변화에 상관없이 이미지와 일치하는 정렬 배치 실현.

### ⚙️ 36) 코리아컵 중립 구장 룰 고증 및 연장전 득점 확률 밸런싱 (2026-06-02)
*   **코리아컵 원정 패널티 제거 (`js/cup.js`)**: 컵대회는 중립 구장(Neutral Ground)에서 진행되므로, 기존 경기 시뮬레이션 공식에서 상대팀에게 고정 적용되던 **원정 보정치 `+ 0.05` 실점 확률 가중치를 제거(0으로 설정)**하여 공정한 매치 환경 마련.
*   **연장전 득점 확률 리밸런싱 (`js/match_algorithm.js`)**: 컵대회 연장전 돌입 시 득점 확률을 **플레이어 35%(기본), 상대방 30%(기본)**로 각각 개편하고, OVR 등급차에 따른 가중치를 유지하여 박진감 넘치는 승부가 나도록 유도. 확률 상한선 캡도 기존 40%에서 50%로 확장.

### 🔄 37) 파이썬 스크립트 기반 CSV 데이터베이스 동기화 엔진 도입 (2026-06-02)
*   **`update_csv.py` 신설 (유니코드 이스케이프 지원)**: 기존에 엑셀 수작업 및 부분 스크립트 작성 중 쉼표와 따옴표로 인해 설명글이 쪼개지거나 스탯이 0으로 깨지던 버그를 고도화된 **Brace-Balancing(중괄호 쌍추적) 파이썬 파서**로 전면 해결.
*   **데이터베이스 완전 동기화**: `player_data.js`를 정교하게 읽어들여 31명의 선수 전원의 오버롤, 스탯, 고유 설명을 완벽하게 파싱한 후 **`선수데이터.csv` 파일을 일괄 생성 및 100% 동기화 업데이트 완료** (인코딩 UTF-8-sig 적용으로 한글 깨짐 원천 차단).



### 🔄 38) 이미 5각성인 카드 영입 시 1 FP 보상 지급 시스템 구축 (2026-06-02)
*   **보상 로직 구현 (`js/pack.js`)**: 카드 팩 개봉 후 영입하기(`collectCard()`) 진행 시, 이미 최대 각성 단계(5각성)에 도달한 중복 카드가 나올 경우 소모된 **1 FP를 즉시 환급(보상)**해주는 보상 환류 시스템을 신설했습니다.
*   **사용자 피드백 보완**: 기존에 카드가 단순 흡수되던 아쉬움을 달래고, 안내 토스트 메시지(*이미 최대 각성 상태(5각성)인 OOO 선수를 영입하여 보상으로 1 FP가 지급되었습니다!*)를 노출하여 보상 사실을 명확히 전달하도록 변경 완료했습니다.



### 🔄 39) 구형 가입 계정 로그인 시 K리그 팀 구조 자동 마이그레이션 예외 처리 (2026-06-02)
*   **원인 분석**: 구형 버전 세이브 데이터를 가진 아이디(예: `test` 등)로 로그인 시, Firestore에서 구버전 리그 팀 배열(`suwon_fc`, `daegu` 포함)을 복원했으나 현재 배포 스크립트(`JEONBUK_FIXTURES`)는 신규 개편 팀명(`bucheon_fc`, `anyang`)을 참조하여 `updateMatchPreviewBoard()`에서 `undefined` 참조 에러(`Cannot read properties of undefined (reading 'name')`)가 나던 로그인 락 버그 발견.
*   **마이그레이션 엔진 탑재 (`checkAndMigrateLeagueTeams`, `js/league.js`)**:
    *   로컬/클라우드 데이터 로딩 및 로그인 동기화 시점에 자동으로 구버전 팀 ID를 신규 개편 팀 구조(`suwon_fc` ➔ `bucheon_fc`, `daegu` ➔ `anyang`)로 매핑하고 OVR 점수를 보정해 주는 마이그레이션 함수 신설.
    *   만약 복구된 리스트 중 필수 구단 프리셋이 완전히 누락된 경우, 전체 K리그 12개 구단 프리셋(`K_LEAGUE_TEAMS_PRESET`) 구조로 안전 자동 재구축(Rebuild)하여 2중 충돌 방어망 설계.
*   **로그인 동기화 연동 (`js/auth.js`)**: `syncUserDataOnLogin()` 함수 내에서 데이터 할당 즉시 마이그레이션 함수를 격발시켜, UI 렌더링에 진입하기 전에 구조 매핑을 강제 동기화시킴으로써 에러를 원천 차단 완료.


## 📁 4. 수정된 파일 리스트 및 역할

| 파일명 | 변경된 내용 요약 |
| :--- | :--- |
| **[index.html](file:///c:/Users/ooks1/OneDrive/바탕 화면/축구카드/index.html)** | PWA 매니페스트 링크 설정, 명예의 전당 내 통산 성적 전용 렌더링 영역 추가, 시즌 리셋 버튼 위치를 리그 탭 최하단으로 구조 재배치 및 **단어 퀴즈 탭 내의 '자동 발음' 토글 UI 감춤 주석 처리** |
| **[app.js](file:///c:/Users/ooks1/OneDrive/바탕 화면/축구카드/app.js)** | **레벨 30 도달 시 이강인 전설 카드 지급 및 축하 팝업 추가**, K리그 12개 구단 공식 엠블럼 연동 헬퍼 작성, 상대 팀 선수 경기 시뮬레이션 및 리그 개인 득점/도움 순위 실시간 집계 로직 탑재, 명예의 전당 내 시즌 결산 팀내 수상 기록 보존 로직 및 통산 성적(`careerStats`) 세이브/로드/렌더링 연동, 서비스 워커 등록 코드 탑재 |
| **[style.css](file:///c:/Users/ooks1/OneDrive/바탕 화면/축구카드/style.css)** | 카드 내 등급 및 스탯 오버랩 해결을 위한 top 좌표 미세 조정, 모바일(640px 이하) 환경 내 순위표 승/무/패 열 display none 처리로 텍스트 겹침 완벽 해결, 시즌 리셋 버튼 white-space 한줄 보정 및 마진 튜닝, 통산 누적 성적 유리막(Glassmorphism) 스타일링 추가 |
| **[player_data.js](file:///c:/Users/ooks1/OneDrive/바탕 화면/축구카드/player_data.js)** | **이승우 국가대표 스페셜 등급 카드(lee_seung_woo_kr)** 정보 신규 추가 및 등급 기본값 마이그레이션 적용 |
| **[player/other_teams_data.js](file:///c:/Users/ooks1/OneDrive/바탕 화면/축구카드/player/other_teams_data.js)** | **[신설]** 2026 K리그 11개 상대 팀 대표 선수들의 이름, 포지션, 오버롤 등 백엔드 시뮬레이션용 스쿼드 정보 데이터베이스 구축 |
| **[manifest.json](file:///c:/Users/ooks1/OneDrive/바탕 화면/축구카드/manifest.json)** | **[신설]** 홈 화면 추가 및 네이티브 앱 실행을 위한 PWA 설정 구성 (아이콘: 전북 현대 SVG 엠블럼 연동) |
| **[sw.js](file:///c:/Users/ooks1/OneDrive/바탕 화면/축구카드/sw.js)** | **[신설]** 웹앱 오프라인 작동 환경 제공 및 고속 로딩을 위한 자산 캐싱 서비스 워커 구동 스크립트 작성 |
| **[FCstar_todo.txt](file:///c:/Users/ooks1/OneDrive/바탕 화면/축구카드/FCstar_todo.txt)** | 완료된 PWA 홈 화면 추가, 모바일 화면 최적화, 통산 전적 보존 작업 내용 체크오프 반영 |
| **[agent.md](file:///c:/Users/ooks1/OneDrive/바탕 화면/축구카드/agent.md)** | **[신설]** 멀티 PC 환경용 초간결 AI 에이전트 브레인 트랜스퍼 가이드 및 정밀 수학적 확률/비즈니스 엔진 공식 요약 정리 |
| **[js/squad.js](file:///c:/Users/ooks1/OneDrive/바탕 화면/축구카드/js/squad.js)** | 4-2-3-1 포메이션의 중앙 공격형 미드필더(AM) 슬롯에 플레이어 네이티브 미드필더(CM) 및 윙어(LW/RW)를 모두 배치할 수 있도록 포지션 호환성 검증 알고리즘 개편 및 **3-4-3 포메이션의 선수 슬롯 좌표(CM, LM/RM, DM, CB) 수직 오버랩 디버깅을 위해 위로 일괄 보정 이동** |
| **[js/card.js](file:///c:/Users/ooks1/OneDrive/바탕 화면/js/card.js)** | 신규 "special" 등급 뱃지 렌더링 로직 추가 및 태극전사 전용 메탈릭 그라데이션 광채 스타일링 설계 |
| **[js/pack.js](file:///c:/Users/ooks1/OneDrive/바탕 화면/js/pack.js)** | 스페셜 등급 선수 추가에 맞추어 개별 스페셜 카드당 독립 1% 뽑기 등장 확률 보장 연산 로직 고도화 |
| **[js/auth.js](file:///c:/Users/ooks1/OneDrive/바탕 화면/js/auth.js)** | 레벨 40(이승우 국대 스페셜) 및 레벨 50(박지성 전설) 리빌딩에 따라 레벨업 보상 연동 비즈니스 로직 및 가이드 팝업 업데이트 |
| **[js/match.js](file:///c:/Users/김재욱/OneDrive/바탕 화면/축구카드/js/match.js)** | 친선 경기 상대 목록 로딩 시 외부 API 호출에 대해 5초 타임아웃 레이스(`Promise.race`) 및 로컬스토리지 캐싱(`fc_star_friendly_users_cache`)을 적용하여 지연 상황 발생 시 오프라인 캐시 폴백 및 경고 토스트가 활성화되도록 구조 개편. **[2026-06-01 추가]** 주간 마감 알고리즘(`checkFriendlySeasonClose`, `triggerFriendlySeasonClose`) 탑재, 전적 없는 유저 순위표 완전 제외, 데이터 리프레시 시 대결 카운터 보존, 마감 D-Day 배지 동적 갱신, `forceCloseFriendlySeason()` 테스트 함수 삭제, `initFriendlyMatchState()` 날짜 리셋 시 즉시 클라우드 동기화 적용 |
| **[js/auth.js](file:///c:/Users/김재욱/OneDrive/바탕 화면/축구카드/js/auth.js)** | 레벨 40(이승우 국대 스페셜) 및 레벨 50(박지성 전설) 리빌딩에 따라 레벨업 보상 연동 비즈니스 로직 및 가이드 팝업 업데이트. **[2026-06-01 추가]** `friendlyMatchesHistory`, `friendlyCurrentOpponentIndex`, `friendlyMatchesToday`, `friendlyMatchLastDate`, `friendlySeasonStartDate` 클라우드 세이브/복원 필드 완전 탑재 |
| **[db.js](file:///c:/Users/김재욱/OneDrive/바탕 화면/축구카드/db.js)** | **[2026-06-01 추가]** `fetchFriendlyOpponents()` 내 Firestore `orderBy` 제거 → 전체 조회 후 JS 안전 정렬로 변경, `doc.id` 폴백 보정, 상대방 실시간 OVR·포메이션·핵심선수 동적 산출 로직 탑재, `friendlyMatchesHistory` 노출 추가 |
| **[index.html](file:///c:/Users/김재욱/OneDrive/바탕 화면/축구카드/index.html)** | PWA 매니페스트 링크 설정, 명예의 전당 내 통산 성적 전용 렌더링 영역 추가, 시즌 리셋 버튼 위치를 리그 탭 최하단으로 구조 재배치, 단어 퀴즈 탭 내의 '자동 발음' 토글 UI 감춤 주석 처리. **[2026-06-01 추가]** 친선경기 주간 마감 결산 모달(`#friendlyCloseModal`) 신설, Mock 상태 구별 배지(`#friendlyDataStatusBadge`), D-Day 배지(`#friendlyDDayBadge`), 데이터 리프레시 버튼(`#btnRefreshFriendly`), 친선경기 문자중계창(`#friendlyCommentaryScroll`) 추가 |

---
| **[index.html](file:///c:/Users/ooks1/OneDrive/바탕 화면/축구카드/index.html)** | PWA 매니페스트 링크 설정, 명예의 전당 내 통산 성적 전용 렌더링 영역 추가, 시즌 리셋 버튼 위치를 리그 탭 최하단으로 구조 재배치, 단어 퀴즈 탭 내의 '자동 발음' 토글 UI 감춤 주석 처리. 캐시 우회를 위해 `style.css`, `js/card.js`, `js/cup.js`, `js/match_algorithm.js` 호출부에 버전 **`?v=1.3`** 쿼리스트링 일괄 갱신. |
| **[player_data.js](file:///c:/Users/ooks1/OneDrive/바탕 화면/축구카드/player_data.js)** | CM 포지션 레전드 등급 **기성용(`ki_sung_yueng`, PAS: 92, 클럽: KOREA)** 선수 및 CB 포지션 레전드 등급 **김민재(`kim_min_jae`, PAS: 80, 클럽: BAYERN MUNICH)** 선수 데이터 신규 추가 및 박진섭(`park_jin_seob`) 패스 스탯 `75` 조정 완료. |
| **[js/auth.js](file:///c:/Users/ooks1/OneDrive/바탕 화면/축구카드/js/auth.js)** | **레벨 60 도달 시 기성용 전설 카드 확정 지급 및 축하 팝업 추가**, 레벨 2 진입 시 노출되는 보상 알림 텍스트에 기성용 보상 정보 추가 연동. **[2026-06-02 추가]** 로그인 동기화 시 구형 계정의 팀 데이터 구조 마이그레이션(`checkAndMigrateLeagueTeams`) 강제 호출 연동. **[2026-06-03 추가]** 레벨 70 도달 시 김민재 전설 카드 확정 지급 및 각성 연동, 레벨 2 알림에 김민재 보상 추가. |
| **[js/card.js](file:///c:/Users/ooks1/OneDrive/바탕 화면/축구카드/js/card.js)** | 팀명(`<div class="card-club">`) 엘리먼트를 기존 헤더 위젯에서 빼서 `.card-image-container` 내부 하단으로 위치 이동 처리. |
| **[css/card.css](file:///c:/Users/ooks1/OneDrive/바탕 화면/축구카드/css/card.css)** | 카드 앞면 스탯 헤더(`.card-header-stats`)를 왼쪽 마진 `20px` 및 왼쪽 정렬로 변경하고, `.card-club`을 `position: absolute; bottom: 10px; left: 20px;`로 지정하여 선수 이미지 하단 밀착 배치 완료. |
| **[style.css](file:///c:/Users/ooks1/OneDrive/바탕 화면/축구카드/style.css)** | `css/card.css` 임포트 호출에 캐시 방지 파라미터 `?v=1.3` 추가 적용. |
| **[js/cup.js](file:///c:/Users/ooks1/OneDrive/바탕 화면/축구카드/js/cup.js)** | 코리아컵 경기 시뮬레이터 내 상대팀 OVR 계산 공식에서 원정 패널티(상대 득점 가중치) `+ 0.05` 제거. |
| **[js/match_algorithm.js](file:///c:/Users/ooks1/OneDrive/바탕 화면/축구카드/js/match_algorithm.js)** | 연장전 득점 시뮬레이션 확률을 **플레이어 35%, 상대방 30%**로 각각 수정하고 OVR 격차에 따른 가산/감산을 적용한 후 상한선 캡을 50%로 확장 적용. |
| **[선수데이터.csv](file:///c:/Users/ooks1/OneDrive/바탕 화면/축구카드/선수데이터.csv)** | `player_data.js` 내 31명의 모든 선수 스펙 및 설명글을 100% 최신화 및 동기화 처리 완료. (한글 Excel 깨짐 방지 BOM 추가) |
| **[update_csv.py](file:///c:/Users/ooks1/.gemini/antigravity/brain/9a2ed9bf-f6d0-48d9-9640-b25531fbc385/scratch/update_csv.py)** | **[신설]** `player_data.js`를 정교하게 읽어 구조화된 CSV로 변환 및 중괄호 검증을 지원하는 파이썬 기반 데이터베이스 연동 스크립트 추가. |
| **[db.js](file:///c:/Users/ooks1/OneDrive/바탕 화면/축구카드/db.js)** | **[2026-06-02 추가]** `getUserData(id)` 메서드 내 Firestore 조회 오류 발생 시 `"network_error"` 에러 객체를 던지도록 변경하여 네트워크 장애 상황 식별 지원. |
| **[app.js](file:///c:/Users/ooks1/OneDrive/바탕 화면/축구카드/app.js)** | **[2026-06-02 추가]** 모바일 오프라인 재접속 시 로컬 로그인 세션을 잃지 않고 오프라인 상태로 복원해 로컬스토리지를 유지 및 렌더링하도록 갱신, **모바일 하드웨어 뒤로가기 버튼 연동(더블 클릭 시 앱 종료, 모달 활성 시 모달 닫기) 기능 탑재**. |
| **[js/friendly.js](file:///c:/Users/ooks1/OneDrive/바탕 화면/축구카드/js/friendly.js)** | **[2026-06-02 추가]** `closeFriendlyMatchModal()` 함수가 유실되어 에러가 나던 현상을 수정하기 위해 모달을 닫는 함수를 명시적으로 정의함, **친선경기 탭 진입 및 매칭 모달 로드 시 24시간 이내 로컬 캐시 유효 시 Firestore 조회를 건너뛰고 캐시 데이터를 즉시 로드하도록 캐싱 성능 고도화 탑재**. |
| **[sw.js](file:///c:/Users/ooks1/OneDrive/바탕 화면/축구카드/sw.js)** | PWA 서비스 워커 cache name 버전을 `fc-star-v102`로 상향하여 클라이언트 에셋 캐시를 새로고침 및 강제 동기화 유도. |

---

### 🔄 40) 모바일 종료 후 재시작 시 오프라인/네트워크 미연결 세션 복원 및 로컬스토리지 보존 (2026-06-02)
*   **원인 분석**: 모바일 및 지하철 탑승구 등 무선 네트워크 초기 연결이 지연되는 환경에서 앱 실행 시, Firestore 유저 조회가 예외를 던지며 실패할 때 이를 계정 소멸(`null`)로 간주하고 `fc_star_current_user` 세션을 영구 삭제하여 강제 로그아웃시키는 버그가 존재했습니다. 이로 인해 오프라인에서 기저장된 로컬스토리지가 초기화된 것처럼 착시가 일어나며 친선경기 DB 및 유저 데이터 덱 조회가 마비되었습니다.
*   **해결 방식**:
    *   `db.js` 내 `dbService.getUserData` 호출 중 에러 발생 시 예외를 전파(`throw new Error("network_error")`)하고, 계정이 명확히 존재하지 않는 문서 미존재 상태(`doc.exists === false`)에서만 정상적으로 `null`을 반환하도록 개선했습니다.
    *   `app.js`에서 `"network_error"` 예외 감지 시 로컬 로그인 세션을 그대로 유지(`currentUser = savedUser`)하고, `loadFriendlyMatchesState()`로 로컬 친선경기 정보를 매칭한 뒤 토스트 메시지 알림과 함께 현재 기기의 로컬스토리지 백업 데이터들로 모든 화면을 정상 복구 연동 완료했습니다.
    *   `index.html`에서 관련 스크립트 경로에 `?v=1.4`를 적용하고 `sw.js` 캐시명을 `fc-star-v100`으로 상향하여 이전 캐싱 버그를 원천 배제했습니다.

### 🔄 41) 모바일 브라우저 뒤로가기 버튼 가로채기 및 더블클릭 종료 처리 (2026-06-02)
*   **배경 및 요구사항**: 모바일 크롬 등의 브라우저에서 게임을 즐기던 중 뒤로가기 키를 누르면 이전 웹페이지나 히스토리 부재로 인해 앱이 즉시 종료(탭 이탈)되는 불편함이 있었습니다. 모달이나 레이어가 열려 있으면 뒤로가기로 해당 모달을 먼저 닫고, 모달이 없는 메인 화면에서는 2초 이내 두 번 눌렀을 때만 브라우저가 종료되도록 개선을 희망하셨습니다.
*   **구현 방법**:
    *   `app.js` 내 PWA 최초 기동 시점(`DOMContentLoaded` 마감 직전)에 `history.pushState({ page: 'main' }, '')` 더미 엔트리를 삽입하고 `window`에 `popstate` 리스너를 결합했습니다.
    *   뒤로가기 입력 시 `checkAndCloseActiveModal()`을 격발하여 현재 화면에 띄워진 모달/슬롯 드로어 8종(`#drawerOverlay`, `#formationModal`, `#squadNumberModal`, `#authModal`, `#levelRewardModal`, `#friendlyMatchModal`, `#friendlyCloseModal`, `#revealModal`) 중 열린 것을 순차 탐지해 닫고 히스토리 스택을 다시 밀어 넣는 방식으로 페이지 이탈을 방어했습니다.
    *   모달이 전혀 없을 때는 `lastBackPressTime`을 기반으로 2초(2000ms) 이내에 연속 뒤로가기 요청이 들어왔는지 연산하고, 1회 클릭 시 `"이전 버튼을 한 번 더 누르면 종료됩니다."` 토스트 알림을 띄우며, 2회 연타 시에만 `history.back()`을 직접 호출해 브라우저를 빠져나가도록 안드로이드 네이티브 앱 급의 모바일 사용성 가로채기 엔진을 완성하였습니다.
    *   `friendly.js` 내에 기존에 선언 없이 호환 호출만 되던 `closeFriendlyMatchModal()`을 명시적으로 설계하고, 버전업을 위해 `sw.js` 캐시명을 `fc-star-v101`로, `friendly.js?v=1.4` 쿼리를 업데이트하였습니다.

### 🔄 42) 친선경기 다른 유저 DB 및 대결 목록 24시간 로컬 캐싱 고도화 (2026-06-02)
*   **배경 및 목적**: 친선경기 메뉴나 상대 매칭 모달에 진입할 때마다 Firestore에서 가입자 순위표(`fetchRankings`) 및 매칭 상대 목록(`fetchFriendlyOpponents`) 전체 조회를 매번 실행함에 따라, 모바일 통신 상태에 영향을 많이 받아 로딩 딜레이가 발생하고 Firestore 읽기 할당량이 비효율적으로 소모되던 현상을 최적화하고자 하였습니다.
*   **최적화 설계**:
    *   `js/friendly.js` 내 `initFriendlyMatchTab()` 및 `openFriendlyMatchModal()` 진입 시 로컬스토리지 내에 캐싱된 데이터(`fc_star_friendly_users_cache` 및 `fc_star_friendly_cached_opponents`)와 캐싱 시간 기록(`fc_star_friendly_users_cache_time` 및 `fc_star_friendly_opponents_cache_time`)을 먼저 대조 검증합니다.
    *   캐시 타임스탬프와 현재 시간의 차이가 **24시간(86,400,000ms) 미만**인 경우, 외부 네트워크 호출을 완전히 생략하고 로컬스토리지 데이터를 가공하여 화면에 **즉시(Instant Load)** 인쇄되도록 가속했습니다.
    *   로컬 캐시가 없거나 24시간이 경과한 상태일 때만 원격 Firestore DB에서 실시간 조회를 수행하고 새로운 시간 정보와 유저 목록 데이터를 기입 캐싱 갱신하도록 처리했습니다.
    *   친선경기 메뉴 상단의 **"새로고침(동기화)" 버튼(`#btnRefreshFriendly`)** 클릭 시에는 강제 리로드 의도로 판단하여 로컬 캐시 목록 및 24시간 타임스탬프를 일괄 삭제한 뒤 최신 Firebase 원격 DB 조회를 강제 격발하여 동기화하고 새 캐시를 기입하도록 조화롭게 연계 완료했습니다.


### 🔄 43) 레벨 70 특별 보상 '김민재' 카드 출시 및 연동 (2026-06-03)
*   **추가 배경**: 유저가 60레벨을 돌파하고 더욱 장기적인 성장의 재미를 누릴 수 있도록 레벨 70 도달 시 대한민국을 대표하는 월드클래스 '김민재' 전설 카드가 100% 확정 지급되도록 특별 보상 추가 요청.
*   **반영 사항**:
    *   **레벨 70 획득 로직 탑재 (`js/auth.js`)**: 퀴즈 완료로 레벨 70에 도달하는 시점에 김민재 전설 카드(`kim_min_jae`)가 확정 영입되며, 덱 소유 시 각성 단계(+1)가 증가하도록 연동. 전용 축하 팝업과 전용 문구(*Lv. 70 도달 기념으로 대한민국 최고의 피지컬 괴물 수비수 '김민재' 전설 카드가 지급되었습니다!*)가 출력되도록 설계.
    *   **레벨 2 안내 팝업 문구 최신화 (`js/auth.js`)**: 레벨 2 진입 시 예고 팝업에 "레벨 70이 되면 괴물 수비수 '김민재'" 정보가 보존 및 표기되도록 수정.
    *   **에이전트 가이드 동기화 (`agent.md`)**: 에이전트 동기화 가이드에 레벨 70 김민재 전설 카드 보상 내역을 기록하여 공동 개발 상태 최신화 완료.

### 🔄 44) 홈/원정 OVR 어드밴티지 조절 및 명세 최신화 (2026-06-03)
*   **추가 배경**: 홈/원정 전력 격차 보정이 경기 흐름에 과도한 편향을 주지 않도록 홈 어드밴티지를 기존 `+3 OVR`에서 **`+2 OVR`**로 완화 조절 요청.
*   **반영 사항**:
    *   **시뮬레이터 핵심 상수 조정 (`js/league.js`)**: 리그 경기 시뮬레이션 진입 시 적용되던 홈/원정 OVR 격차 연산 상수 `+3`을 **`+2`**로 감축 적용.
    *   **미리보기 현황판 UI 최신화 (`js/league.js`)**: 경기 진행 탭 내 매치 프리뷰 영역의 홈 안내 문구를 *"홈 경기 (전주성) - HOME ADVANTAGE +2 OVR"* 로 텍스트 표기 갱신.
    *   **공식 가이드 및 알고리즘 명세서 최신화 (`agent.md`, `match_algorithm.md`)**: 에이전트 브레인 트랜스퍼 가이드 및 경기 시뮬레이터 수학 명세서 내 홈 버프 수학식 및 텍스트를 `+2 OVR` 기준으로 일제히 동기화 및 갱신 완료.


## 🔮 5. 향후 작업 계획 (Next Actions)
- [x] **개발자 모드 추가**: 클릭 한 번으로 경기 시뮬레이션 즉시 완료, FP 포인트 치트 기능.
- [x] **리그 시스템 보완**: 시즌 종료 후 전체 리셋 방식에서 '다음 연도 시즌 돌입' 방식으로 마이그레이션.
- [x] **명예의 전당 기능**: 각 시즌별 순위와 기록을 보존하는 신규 페이지 개발.
- [x] **코드 최적화 및 모듈화**: 비대해진 `app.js`를 로컬 실행에 지장 없도록 분할 리팩토링 완료.
- [x] **스페셜 및 전설 선수 카드**: 레벨 성장 목표 도달 시 증정하는 특별 선수(손흥민, 이강인 등) 시스템 도입.
- [x] **PWA 및 모바일 사용성 극대화**: 모바일 순위표 레이아웃 보완 및 서비스 워커 탑재를 통한 오프라인 홈 화면 설치 지원.
- [x] **통산 기록 트래킹**: 명예의 전당 내 영구 소장용 구단 통산 누적 기록 및 역대 최고 득점자 Top 3 차트 구현.
- [x] **매치 엔진 공통 모듈화 및 돌발 변수 연동**: K리그, 친선전, 코리아컵 전반에 걸친 득점자/도움자(어시스트 다각화) 및 PK/퇴장 이벤트 연동 완료.
- [ ] **실시간 단어 퀴즈 다양화**: 주관식 입력 외에 다지선다형 카드 선택 모드 등 퀴즈 형태 다변화.

---

### ⚙️ 45) 매치 엔진 개선 및 공통 모듈화 작업 (2026-06-03)
*   **어시스트 기록자 다각화**:
    *   기존 경기 시뮬레이션에서 모든 플레이어 골의 도움을 CM 포지션에만 적립하던 것을 개선하여 공격 옵션에 맞춰 ST, LW, RW, CM/LCM/RCM 등으로 다양화하였습니다.
    *   `js/match_algorithm.js` 내에 공통 함수 `determineScorerAndAssister(selectedOption)`를 구현하여 세부 전술 연출에 적합한 득점자/도움자 객체를 반환하도록 중앙 모듈화했습니다.
*   **경기 특별 돌발 변수 도입 (PK 및 레드카드)**:
    *   매 경기 진행 중(tick 진행) 4% 확률로 돌발 변수가 발생하도록 설계된 `rollSpecialMatchEvent(activePlayers, opponentName)` 엔진을 탑재했습니다.
    *   **패널티킥(PK)**: 플레이어 80% / 상대팀 75% 성공 확률을 가지며, 성공 시 스코어를 올리고 해설 및 득점 기록에 연동됩니다.
    *   **레드카드(퇴장)**: 상대 수비수 혹은 전북 수비수가 다이렉트 퇴장을 당하며 해당 팀 OVR에 영구적인 $\pm 5$ 보정을 가합니다. OVR 변동에 맞춰 실시간으로 공격 찬스 획득 확률(`activePlayerAttackProb`)을 즉시 재계산 및 업데이트하여 매칭 밸런스에 반영합니다.
*   **3대 시뮬레이터 연동 완료**:
    *   **K리그 시뮬레이터 (`js/league.js`)**: `processPlayerGoal(goalData)`이 파싱 방식이 아닌 득점 데이터 객체를 수용하게끔 개편했으며, 개발자 모드 및 일반 모드 전체 시뮬레이션 루프에 돌발 변수 처리를 이식했습니다.
    *   **친선전 시뮬레이터 (`js/friendly.js`)**: 친선전 시뮬레이션에서도 돌발 변수(PK 및 퇴장) 로직을 연계하여 최종 스코어 및 전적 판정에 반영했습니다.
    *   **코리아컵 시뮬레이터 (`js/cup.js`)**: 코리아컵 단판 경기 루프 및 연장전 시뮬레이터(`runActualCupExtraTime`) 전반에 `determineScorerAndAssister` 및 돌발 변수 엔진을 완벽히 이식했습니다. 통계 기록기인 `addPlayerStatRecord`는 플레이어 어시스트는 100% 누적하고, AI 구단은 기존처럼 50% 확률로 누적하도록 분기 튜닝을 완료했습니다.
*   **수정된 파일 정보 테이블에 업데이트**:
    *   `js/match_algorithm.js`, `js/league.js`, `js/friendly.js`, `js/cup.js` 변경 내역 적용.

| 파일명 | 변경된 내용 요약 |
| :--- | :--- |
| **[js/match_algorithm.js](file:///c:/Users/김재욱/OneDrive/바탕 화면/축구카드/js/match_algorithm.js)** | 공격 찬스 옵션에 맞춰 ST, LW, RW, CM/LCM/RCM 에 어시스트를 다각화해주는 `determineScorerAndAssister`와 PK/퇴장 등 4% 확률 돌발 변수를 제공하는 `rollSpecialMatchEvent` 공통 함수 추가 |
| **[js/league.js](file:///c:/Users/김재욱/OneDrive/바탕 화면/축구카드/js/league.js)** | 득점자/도움자 동적 데이터를 수용하도록 `processPlayerGoal`을 리팩토링하고, 개발자 모드 및 일반 모드 시뮬레이션 루프에 PK/퇴장 특별 이벤트와 OVR 실시간 변동 연동 완료 |
| **[js/friendly.js](file:///c:/Users/김재욱/OneDrive/바탕 화면/축구카드/js/friendly.js)** | 친선 경기 시뮬레이터에 돌발 변수(PK, 퇴장) 연출 및 이에 따른 OVR 보정, 실시간 공격권 획득 확률 갱신 처리 이식 |
| **[js/cup.js](file:///c:/Users/김재욱/OneDrive/바탕 화면/축구카드/js/cup.js)** | 코리아컵 정규 중계 시간 및 연장전(`runActualCupExtraTime`)에 득점자/도움자 동적 다각화 및 돌발 변수 처리 적용, `addPlayerStatRecord`에서 어시스트가 명확하게 전달된 플레이어 득점은 100% 어시스트를 기록하도록 리팩토링 |
| **[task.md](file:///C:/Users/김재욱/.gemini/antigravity/brain/5995569f-cd9d-45e2-ae6b-313fb70a36a6/task.md)** | 매치 엔진 개선 및 공통 모듈화 작업 1단계~4단계 완료 상태로 표시 갱신 |

---

### ⚙️ 46) 개발자 모드 코리아컵 즉시 결과 출력 기능 및 시즌 복구 고도화 (2026-06-03)
*   **개발자 모드 코리아컵 즉시 시뮬레이션 적용 (`js/cup.js`)**:
    *   기존에 컵 대회 경기 진행 시 개발자 모드 활성화 여부와 무관하게 무조건 `setInterval` 타이머 대기 방식으로 중계가 진행되던 구조를 개편했습니다.
    *   `startCupMatchSimulation()`, `runActualCupExtraTime()`, `runActualCupPenaltyShootout()` 함수 전반에 걸쳐 `isDeveloperMode` 검사를 적용하였습니다.
    *   개발자 모드 활성화 상태에서는 대기 시간 없이 전반/후반 정규시간, 연장전, 승부차기 전 과정이 **즉시 동기적으로 완료(Instant Simulation)**되고 중계 스크롤 및 최종 스코어가 화면에 즉시 렌더링되도록 성능을 대폭 끌어올렸습니다.
*   **새로고침 시 K리그 33라운드 시즌 최종 결산 자동 복구 (`js/league.js`)**:
    *   33라운드 최종전을 완료(leagueRound가 34로 설정된 상태)한 뒤 브라우저를 새로고침하면, 다음 시즌 진행으로 이행하기 위한 모달 팝업이 다시 뜨지 않아 게임 진행이 완전히 멈추던 이슈가 있었습니다.
    *   리그 초기화 함수 `initLeague()` 하단부에 `leagueRound > 33` 체크 분기를 결합하여, 유저가 새로고침 후 진입하더라도 500ms 이후 챔피언 결정 및 다음 연도 이행을 안내하는 축하 모달(`checkSeasonChampion()`)이 정상 복구되어 연속 진행이 가능하도록 원천 보완했습니다.
*   **개발자 도구 콘솔 대응 명령어 가이드 제공**:
    *   개발자들을 위한 간편 시즌 초기화 및 33라운드 워프 콘솔 코드 명세를 정립하여 응대 완료했습니다.

---

### ⚙️ 47) 스쿼드 등번호 설정 제한 해제 (30명 -> 90명 확장) (2026-06-03)
*   **배경 및 목적**: 기존 30명(고정 20명, 커스텀 10명)으로 한정되어 있던 등번호 배정 슬롯 범위를 스쿼드 규모 및 수집 성장에 대응하여 90명(고정 20명, 커스텀 70명)으로 확장해 줄 것을 요청하셨습니다.
*   **반영 사항**:
    *   **전역 상태 초기화 확장 (`js/state.js`)**: `squadNumbers` 초기 구성 시 30번까지 생성되던 범위를 1~90번으로 확장했습니다. 기존 세이브(30번까지 저장됨)가 존재하는 유저도 데이터 유실 없이 진입할 수 있도록, 세이브 로드 시 누락된 31~90번 키를 동적으로 생성 및 보완해주는 방어 코드(Dynamic Fill)를 삽입했습니다.
    *   **로그인 유저 클라우드 데이터 동기화 보완 (`js/auth.js`)**: 클라우드(Firestore) 데이터를 동기화하여 불러오는 `syncUserDataOnLogin()` 함수 내에서, 기존 세이브 덱이 존재할 때 누락된 31~90번 슬롯을 채워주지 않고 덮어씌워 30명으로 유지되던 동기화 결함을 수정하여 클라우드 로그인 유저도 정상적으로 90개 슬롯을 활성화하도록 교정했습니다.
    *   **등번호 렌더링 및 로직 루프 수정 (`js/squad.js`)**: `renderSquadNumbersList()`, `openSquadNumberPlayerSelector()`, `selectPlayerForSquadNumber()` 내 30번으로 제한된 루프 조건을 모두 90번으로 확장하여 90번 슬롯까지 UI에서 목록 렌더링, 중복 검사, 선수 배정이 원활하게 이루어지도록 대응했습니다.
    *   **등번호 배정 시 TypeError 에러 수정 (`js/squad.js`)**: 선수 선택 완료 후 호출되는 `selectPlayerForSquadNumber()` 내에서, 배정 대상 등번호 숫자인 `numVal`을 가져오기 전에 `closeDrawer()`가 호출되어 `activeSelectorSquadNumber`가 `null`로 초기화되면서 발생하던 `Uncaught TypeError: Cannot read properties of undefined (reading 'number')` 에러를 값을 먼저 백업하도록 순서를 조정하여 완전히 해결했습니다.
    *   **모달 폐쇄 및 페이지 이탈 시 자동 저장 구축 (`js/squad.js`, `app.js`)**:
        *   등번호 배정 모달을 닫을 때(닫기 버튼, 바깥쪽 오버레이 클릭, 혹은 '설정 완료' 클릭 시) 실행되는 `closeSquadNumberModal()` 함수 내부에 `saveUserProgress()` 호출을 추가하여 실시간으로 데이터베이스 저장이 보장되도록 구현했습니다.
        *   브라우저의 탭을 닫거나 다른 사이트로 이동하는 돌발적인 이탈 상황에서도 최종 등번호와 진행 상황이 백업되도록 `app.js` 내에 `beforeunload` 리스너를 등록하여 최종 클라우드 세이브 저장을 처리했습니다.
    *   **HTML UI 디자인 동기화 (`index.html`)**: 등번호 설정 모달 내 텍스트 설명(21~30번 -> 21~90번) 및 커스텀 등번호 섹션 헤더를 `자유 커스텀 등번호 (21~90)`로 텍스트 명칭을 맞춰 통일성을 높였습니다.

---

### ⚙️ 48) 국가대표 특별(Special) 카드 '이재성', '조규성' 추가 및 스펙 수정 (2026-06-03)
*   **배경 및 목적**: 플레이어 폴더(`player`)에 새로 추가된 이재성과 조규성 실물 이미지를 바탕으로 두 선수를 스페셜 등급(`rarity: "special"`) 카드로 데이터베이스에 등록하고 피드백에 맞춰 클럽 정보 및 능력치를 세부 수정하였습니다.
*   **반영 사항**:
    *   **선수 카드 데이터베이스 신규 생성 및 수정 (`player_data.js`)**:
        *   **이재성 (lee_jae_sung)**: OVR 85, 포지션 CM(표준화된 범위), 소속팀 **KOREA**, 스페셜 등급으로 데이터 모델링. (속도 82, 슈팅 78, 패스 86, 드리블 84, 수비 72, 피지컬 76)
        *   **조규성 (cho_gue_sung)**: OVR 84, 포지션 ST(표준화된 범위), 소속팀 **KOREA**, 스페셜 등급으로 데이터 모델링. (속도 80, **슈팅 86**, **드리블 76**, 패스 72, 수비 42, 피지컬 86으로 스펙 조율)
    *   **카드 가챠/팩 개봉 자동 연계 확인**:
        *   새롭게 구성된 스페셜 카드 2종은 인게임 가챠 처리 시 `Object.keys(CARDS_DATABASE)` 필터링을 통해 팩 개봉 시 스페셜 카드 풀에 자동으로 산입되어 즉시 뽑기 및 기용이 가능하도록 연계되었습니다.

---

### ⚙️ 49) 레벨 80 보상 이재성 스페셜 카드로 확정 설정 (2026-06-03)
*   **배경 및 목적**: 유저의 레벨 80 달성 보상을 새로 추가된 국가대표 스페셜 등급 선수인 **'이재성'** 카드로 지정 요청하셨습니다.
*   **반영 사항**:
    *   **레벨 보상 지급 로직 수정 (`js/auth.js`)**: `checkLevelUpRewards()` 내에서 `level === 80`일 때 무작위 보상이 지급되던 부분을 수정하여, 이재성 스페셜 카드(`lee_jae_sung`)가 100% 확정 지급되도록 변경했습니다. (중복 획득 시 최대 5각성까지 각성 수치 자동 증가)
    *   **레벨 2 진입 예고 팝업 문구 반영 (`js/auth.js`)**: 2레벨 달성 시 노출되는 전체 보상 요약 가이드 문구에 *"레벨 80이 되면 중원의 열정 엔진 '이재성' 특별 카드"* 내용을 추가하여 사전 목표 안내를 최신화했습니다.
    *   **가이드 명세 최신화 (`agent.md`)**: 에이전트 간 공동 작업용 브레인 트랜스퍼 가이드 내 보상 매뉴얼 표를 80레벨 이재성 지급으로 변경 완료했습니다.

---

### ⚙️ 50) 매치 엔진 확률 밸런싱 작업 및 명세 가이드 신설 (2026-06-03)
*   **배경 및 목적**: 원정 경기 시의 난이도 균형을 조율하고(상대 xG 우세 연출), 수비수 및 골키퍼의 스탯이 실점률에 직접 개입하여 카드의 쓰임새를 현실적으로 넓힐 수 있도록 매치 밸런스를 전면 리밸런싱 및 수정 제안 후 반영했습니다.
*   **반영 사항**:
    *   **공통 득점 확률 규칙 개편 (`js/league.js`, `js/friendly.js`, `js/cup.js`)**:
        *   최종 득점 성공률의 상한/하한 범위를 우리팀/상대팀 모두 기존 최대 $90\%$ 등에서 **최하 $10\%$ ~ 최대 $50\%$** 범위로 통일 제한 적용했습니다.
        *   아군의 슈터가 찬스를 맞았을 때, 상대 OVR과 대비하여 마이너스 보정 페널티가 발생하지 않도록 차단(`Math.max(0, playerChanceBonus)`) 조치했습니다.
        *   아군 득점 성공률 계산 시 모든 경기(홈, 원정, 중립)에서 상대팀의 수비 감쇄 요인(`oppDefBonus`) 적용을 제외하여 아군의 뛰어난 공격수 스탯 영향이 온전히 반영되게 조정했습니다.
        *   상대팀 득점 성공률 수식에서 기존 $+0.05$ 고정 보정치를 완전히 삭제했습니다.
    *   **팀 평균 수비 및 골키퍼 보너스 탑재**:
        *   **팀 평균 수비 스탯(DEF) 영향**: 선발 스쿼드 평균 수비가 기준치 70을 초과할 때 `(평균 수비 - 70) * 1%`만큼 상대팀 득점 확률에서 직접 감산합니다.
        *   **골키퍼(GK) 영향**: `(골키퍼 수비 + 5 - 상대팀 매치 OVR) * 1%` 만큼 상대팀 득점 확률에서 직접 감산합니다.
    *   **기본 베이스 조율 및 난이도 타겟팅**:
        *   원정 경기(OVR 84 vs 86) 상황에서 전술 보너스(+2)를 받아 실질 OVR 격차가 $-2$일 때, 우리팀 득점 확률 $30.2\%$, 상대팀 득점 확률 $38.2\%$ 부근이 되어 상대 기대 득점(xG)이 아군보다 약 `0.04 ~ 0.1 골` 정도 높은 가혹하지만 흥미진진한 원정 밸런스를 달성했습니다.
        *   이를 위해 우리팀 득점 베이스를 **$24\%$**로 상향하고, 상대팀 득점 베이스를 **$40\%$**로 재설정했습니다.
    *   **밸런스 전문 명세서 신설 (`match_balance.md`)**:
        *   향후 추가적인 수치 튜닝 요청에 즉시 대응할 수 있도록 튜닝 가이드, 구장별 기대 득점 기준 수식, 시뮬레이션 표가 수록된 매치 밸런싱 바이블을 작성해 루트 디렉터리에 기입 완료했습니다.

---

### ⚙️ 51) 문자중계 출력 시간 15초 연장 및 간격 조정 (2026-06-05)
*   **수정 배경**: 경기 진행 시 문자중계가 너무 빠르게 흘러가 텍스트를 충분히 읽기 번거로웠던 유저 편의성을 개선하기 위해, 총 문자중계 출력 시간을 기존 약 10초에서 **15초**로 연장해달라는 요청을 반영했습니다.
*   **반영 사항**:
    *   **K리그1 리그전 시뮬레이터 타이머 수정 (`js/league.js`)**: 10개의 중계 틱(경기 킥오프 ~ 종료) 간격을 기존 `1100ms`에서 **`1500ms`**로 조정하여 정규시간 중계가 정확히 15초 동안 진행되도록 수정했습니다.
    *   **친선전 시뮬레이터 타이머 수정 (`js/friendly.js`)**: 중계 틱당 실행 속도를 `900ms`에서 **`1500ms`**로 연장하여 친선 경기 역시 동일한 15초의 템포를 갖추도록 수정했습니다.
    *   **코리아컵 시뮬레이터 타이머 수정 (`js/cup.js`)**: 코리아컵 라이브 중계 틱당 간격을 `1000ms`에서 **`1500ms`**로 늘려 동일한 15초의 중계 속도를 맞췄습니다.

---

### ⚙️ 52) 전병관 & 황인범 신규 카드 추가 및 레벨 110 보상 연동 (2026-06-06)
*   **배경 및 목적**: 플레이어 폴더(`player`)에 새로 추가된 전병관, 황인범의 실물 이미지를 바탕으로 두 선수를 데이터베이스에 등록하고 관련 시스템을 업데이트했습니다.
*   **반영 사항**:
    *   **선수 카드 데이터베이스 신규 생성 (`player_data.js` & `선수데이터.csv`)**:
        *   **전병관 (jeon_byung_kwan)**: OVR 78, 포지션 LW, 소속팀 **JEONBUK**, 일반(normal) 등급으로 데이터 모델링. (속도 83, 슈팅 75, 패스 71, 드리블 78, 수비 38, 피지컬 65)
        *   **황인범 (hwang_in_beom)**: OVR 86, 포지션 CM, 소속팀 **KOREA**, 스페셜(special) 등급으로 데이터 모델링. (속도 80, 슈팅 78, 패스 87, 드리블 85, 수비 74, 피지컬 79)
    *   **레벨 보상 지급 로직 수정 및 황인범 연동 (`js/auth.js`)**:
        *   유저 레벨 110 달성 보상으로 황인범 스페셜 카드(`hwang_in_beom`)를 100% 확정 지급하도록 추가 구현했습니다. (중복 획득 시 최대 5각성까지 각성 수치 자동 증가)
        *   2레벨 달성 시 노출되는 전체 보상 요약 가이드 팝업 문구에 *"레벨 110이 되면 대한민국의 핵심 사령탑 '황인범' 특별 카드"* 내용을 추가하였습니다.
    *   **PWA 캐시 무효화 및 HTML 버전 업 (`sw.js` & `index.html`)**:
        *   신규 데이터가 유저 기기 브라우저 캐시에 걸려 보이지 않는 현상을 방지하기 위해 `sw.js`의 캐시 버전을 `fc-star-v104`로 업그레이드하고, `index.html` 내 `player_data.js` 호출 스크립트 파라미터를 `?v=1.3`으로 갱신하였습니다.
    *   **가이드 명세 최신화 (`agent.md`)**:
        *   에이전트 공유 가이드 내 레벨별 보상 매뉴얼 표에 90레벨 이동경 및 110레벨 황인범 지급 내용을 반영하였습니다.

---

### ⚙️ 53) 아챔 라이브 중계 ReferenceError, TypeError 및 상대팀 찬스 공백 버그 수정 (2026-06-07)
*   **버그 개요**: 
    1. 아챔 경기 시뮬레이션 중 공격 상황 시 `isDetailedActive` 미정의 오류 및 `getDetailedTacticCommentary` 반환값 구조 차이로 중계가 정지되었습니다.
    2. 상대팀이 공격권을 얻었을 때, `js/match_algorithm.js`에 정의되지 않은 잘못된 키(`OPPONENT_ATTACK`, `OPPONENT_GOAL`)를 사용하여 중계 문자열이 빈 칸(`""`)으로 출력되고, 선방(`GK_SAVE`) 상황에 대한 렌더링 처리가 누락되었습니다.
*   **조치 내용**:
    *   **변수 정의 및 호출 방식 개선 (`js/acl.js`)**:
        *   `startAclMatchSimulation()` 내에 `isDetailedActive` 변수를 선언하고, `getDetailedTacticCommentary`에 구조 분해 할당을 적용하여 문자열을 정상 추출했습니다.
    *   **상대팀 찬스 키 교정 및 선방 분기 추가 (`js/acl.js`)**:
        *   상대팀 찬스 발생 시 잘못 사용되고 있던 키를 정의된 명세에 맞춰 `OPP_ATTACK` 및 `OPP_GOAL`로 전면 교정했습니다.
        *   골이 터지지 않았을 경우 골키퍼 선방 이벤트(`GK_SAVE`)를 정상 노출하도록 `else` 분기 처리를 다른 모드와 동일하게 적용했습니다.
    *   **클라이언트 캐시 갱신 (`index.html`, `sw.js`)**: 스크립트 쿼리를 `js/acl.js?v=1.3`으로, 서비스 워커의 `CACHE_NAME`을 `fc-star-v130`으로 변경하여 캐시를 무효화했습니다.

---

### ⚙️ 54) 아챔(ACL) 진행 상황 Firebase 클라우드 연동 추가 (2026-06-07)
*   **배경 및 목적**: 신규 추가된 AFC 챔피언스리그(아챔) 데이터(`aclState`)가 기존 `localStorage`에만 머물고 Firebase(Firestore) 클라우드 세이브 항목에는 누락되어 있어, 기기 교체나 세션 만료 시 진행 상황이 유실되는 정합성 문제를 해결하기 위함입니다.
*   **반영 사항**:
    *   **세이브 데이터 적재 추가 (`js/auth.js`)**: `saveUserProgress()` 내의 `progressData` 업로드 스키마에 `aclState` 객체를 추가하여 데이터베이스 전송 시 포함되도록 구성했습니다.
    *   **로그인 복원 동화 적용 (`js/auth.js`)**: `syncUserDataOnLogin()` 함수 내에 `userData.aclState` 복원 분기를 신설하여, 클라우드 데이터를 내려받았을 때 로컬 변수 `aclState`에 주입하고 `localStorage` 갱신 및 `initAcl()`, `initAclTab()` UI 화면 새로고침으로 매끄럽게 연결되도록 처리했습니다.
    *   **캐시 갱신 (`index.html`, `sw.js`)**: 스크립트 호출 버전을 `js/auth.js?v=1.8`로 올리고, 서비스 워커 캐시 식별자를 `fc-star-v131`로 갱신하여 클라이언트 배포를 자동 갱신했습니다.

---

### ⚙️ 55) 아챔 승부차기(PK) ReferenceError 버그 수정 (2026-06-07)
*   **버그 개요**: 아챔 토너먼트 경기 시뮬레이션 중 90분 동점 상황 발생 시, 승부차기 시뮬레이션으로 이행되는 과정에서 존재하지 않는 함수명인 `simulatePenaltyShootout`을 호출하여 `ReferenceError`와 함께 중계가 정지되는 현상이 발생했습니다.
*   **조치 내용**:
    *   **함수 호출 명세 수정 (`js/acl.js`)**: 공통 매치 엔진(`js/match_algorithm.js`)에 정립된 승부차기 모듈인 **`simulatePenaltyShootoutEngine(pkData)`** 호출로 전면 변경하고, 경기팀명 및 OVR 데이터를 올바른 구조로 객체화하여 인수로 전달했습니다.
    *   **PK 득점 성공 여부 파라미터 수정 (`js/acl.js`)**: 반환된 PK 틱별 데이터 판정 시 잘못 참조하고 있던 `ev.isGoal`을 실제 반환 스펙인 **`ev.success`**로 변경하여, 골 성공 시 녹색의 `goal` 효과음 및 텍스트 스타일이 정상 동작하도록 수정했습니다.
    *   **캐시 갱신 (`index.html`, `sw.js`)**: 스크립트 캐시 번호를 `js/acl.js?v=1.4`로 조율하고, 서비스 워커의 `CACHE_NAME`을 `fc-star-v132`로 갱신했습니다.

---

### ⚙️ 56) 아챔(ACL) 개발자 모드(즉시 결과 출력) 기능 구현 (2026-06-07)
*   **배경 및 목적**: 관리자/개발자 모드 활성화 시 리그 및 코리아컵과 동일하게 아챔(AFC 챔피언스리그) 경기 진행 시에도 15초 대기 없이 즉각적으로 결과를 출력하여 빠른 테스트와 경기 진행을 지원하기 위함입니다.
*   **반영 사항**:
    *   **즉시 시뮬레이션 분기 추가 (`js/acl.js`)**: `startAclMatchSimulation()` 함수 내에 `isDeveloperMode` 검사 루프를 설계하여, 개발자 모드 활성화 시 `setInterval` 타이머 없이 전체 정규 시간의 틱을 `forEach`로 일괄 병렬 처리하여 스코어와 텍스트 중계를 즉시 출력하도록 개선했습니다.
    *   **승부차기 즉시 완료 연계 (`js/acl.js`)**: 90분 동점 상황 발생 시 진행되는 연장전/승부차기(`simulateAclOvertimeOrPenalties()`)에도 `isDeveloperMode` 체크를 통과시켜, 승부차기 결과 및 선방 코멘트가 즉시 일괄 렌더링되고 경기가 즉시 종료되도록 연계했습니다.
    *   **캐시 갱신 (`index.html`, `sw.js`)**: 스크립트 캐시 번호를 `js/acl.js?v=1.5`로 조율하고, 서비스 워커의 `CACHE_NAME`을 `fc-star-v133`로 갱신했습니다.

---

### ⚙️ 57) 아챔(ACL) 결승전 즉시 워프 기능 구현 (2026-06-07)
*   **배경 및 목적**: 개발 테스트 편의를 위해 아챔 토너먼트 진행 중 16강, 8강, 4강 단계를 거치지 않고 플레이어팀(전북)을 즉시 결승전 대진(Round 2)으로 승리 진출시키는 워프 기능 요구사항을 반영하기 위함입니다.
*   **반영 사항**:
    *   **결승전 워프 함수 정의 (`js/acl.js`)**: 글로벌 콘솔 전용 헬퍼 함수 `skipToAclFinal()`을 구현했습니다. 본 함수는 현재 라운드(16, 8, 4강)에서 플레이어가 포함된 매치는 무조건 플레이어(전북) 승리로, 타 AI 매치들은 기존 규칙에 따른 무작위 승리 결과로 일괄 계산 및 대진 이동 처리를 반복하여 결승전(Round 2) 대진으로 워프시킵니다.
    *   **캐시 갱신 (`index.html`, `sw.js`)**: 스크립트 캐시 번호를 `js/acl.js?v=1.6`으로 조율하고, 서비스 워커의 `CACHE_NAME`을 `fc-star-v134`로 갱신했습니다.

---

### ⚙️ 58) 명예의 전당 아챔(ACL) 시즌 성적 표기 연동 (2026-06-07)
*   **배경 및 목적**: 유저의 각 시즌 도전 업적을 종합하는 '명예의 전당' 카드에 리그 순위와 코리아컵 성적 외에도 AFC 챔피언스리그(아챔) 최종 도달 성적을 직관적으로 표기되도록 연동하기 위함입니다.
*   **반영 사항**:
    *   **아챔 도달 성적 판별 로직 추가 (`js/league.js`)**: 시즌 최종 정산 시점에 `fc_star_acl_state` 로컬 스토리지를 파싱하여 플레이어팀(전북 현대)이 거둔 최종 성적("우승 🏆", "준우승 🥈", "4강 탈락", "8강 탈락", "16강 탈락", 또는 "진행 중" 등)을 실시간으로 추적·계산하여 `hallOfFame` 객체의 `aclRecord` 필드에 적재하도록 구현했습니다.
    *   **명예의 전당 UI 템플릿 연동 (`js/league.js`)**: `renderHallOfFame()` 함수 내 카드 렌더링 명세에 아챔 성적 항목(`record.aclRecord`)을 동적 추가하여, 명예의 전당 리스트 카드 내부 코리아컵 성적 행 바로 하단에 우아한 녹색 컬러로 노출되도록 스타일링했습니다.
    *   **캐시 갱신 (`index.html`, `sw.js`)**: 스크립트 호출 버전을 `js/league.js?v=1.9`로 조율하고, 서비스 워커의 `CACHE_NAME`을 `fc-star-v135`로 갱신하여 클라이언트에 반영했습니다.

---

### ⚙️ 59) 명예의 전당 클럽 로고 및 트로피 룸 연동 (2026-06-07)
*   **배경 및 목적**: 명예의 전당 페이지 상단에 유저의 팀(전북 현대 모터스) 공식 로고와 역대 3대 대회(K리그1, 코리아컵, AFC 챔피언스리그)의 우승 횟수를 우아하고 직관적으로 표기하는 프리미엄 트로피 룸 헤더를 연동하여 성취감을 높이기 위함입니다.
*   **반영 사항**:
    *   **우승 횟수 실시간 집계 로직 구현 (`js/league.js`)**: 로컬 스토리지 및 Firebase 클라우드 서버에 백업되어 신뢰할 수 있는 `hallOfFame` 데이터를 순회하며, K리그1 우승(1위), 코리아컵 우승("우승" 포함), 아챔 우승("우승" 포함) 횟수를 각각 동적으로 계산합니다.
    *   **프리미엄 Glassmorphism 헤더 및 트로피 룸 렌더링 (`js/league.js`, `index.html`)**: `renderHallOfFame()` 호출 시 전북 현대 로고(`img/mark_jb.svg`)와 함께 3대 대회 트로피를 상징하는 황금빛 왕관(K리그1), 시안색 트로피(코리아컵), 아쿠아 그린 지구(ACL) 배지를 우아하게 표기합니다. 1회 이상 우승 시 은은한 아우라 글로우와 활성화 컬러를 적용하고, 우승 횟수가 없을 때는 비활성화 색상으로 처리하여 동기부여 효과를 줍니다.
    *   **캐시 갱신 (`index.html`, `sw.js`)**: 스크립트 호출 버전을 `js/league.js?v=2.0`으로 조율하고, 서비스 워커의 `CACHE_NAME`을 `fc-star-v136`으로 갱신하여 클라이언트에 즉각 반영했습니다.

---

### ⚙️ 60) 시즌 완료 시 트레블(Treble) 달성 모달 및 특별 보상 기능 구현 (2026-06-07)
*   **배경 및 목적**: K리그1, 코리아컵, AFC 챔피언스리그를 한 시즌에 모두 우승한 역사적인 성취(트레블)를 달성한 경우, 기존의 단일 리그 우승 축하 화면을 넘어서는 특별한 트레블 기념 모달을 노출하고 이에 따른 보너스 FP를 지급하여 성취감을 극대화하기 위함입니다.
*   **반영 사항**:
    *   **트레블 달성 조건 판별 (`js/league.js`)**: 시즌 종료 정산 함수 `checkSeasonChampion()` 내에서 K리그1 우승(`isJeonbukChamp`), 코리아컵 우승(`cupRecordText`에 우승 포함), AFC 챔피언스리그 우승(`aclRecordText`에 우승 포함) 조건을 동시 만족하는지 검사하는 `isTreble` 플래그를 추가했습니다.
    *   **프리미엄 트레블 축하 모달 디자인 적용 (`js/league.js`)**: 트레블 달성 시 3대 대회 트로피 아이콘(왕관, 트로피, 지구본)을 배치하고, 다크 그린 광채 백그라운드 및 골드 네온 보더, 금색-녹색 그라데이션 타이틀을 적용한 전용 트레블 연출 뷰를 렌더링하도록 변경했습니다.
    *   **트레블 보너스 보상 지급 (`js/league.js`)**: 트레블 달성 시 기존 우승 보상 외에 추가로 유저 포인트(`userPoints`)를 +10 FP만큼 증액시키고, 로컬 스토리지에 동기화 및 전용 축하 토스트 팝업을 띄우도록 설정했습니다.
    *   **캐시 갱신 (`index.html`, `sw.js`)**: 스크립트 호출 버전을 `js/league.js?v=2.1`로 조율하고, 서비스 워커의 `CACHE_NAME`을 `fc-star-v137`로 갱신하여 클라이언트에 즉각 반영했습니다.

---

### ⚙️ 61) 아챔(ACL) 매치 엔진 스코어 스왑 오류 수정 및 연장전 찬스 시뮬레이션 연동 (2026-06-07)
*   **배경 및 목적**:
    *   아챔 경기 시 전북 현대가 원정(Away) 팀일 경우, 전북 현대의 득점이 홈 스코어보드에 표시되고 상대팀의 득점이 원정 스코어보드에 표시되어 스코어가 뒤바뀌고 패배로 판정되는 오류를 해결하기 위함입니다.
    *   아챔 무승부 정규시간 종료 후 연장전(AET) 진행 시 시뮬레이션 찬스 로그가 표출되지 않는 현상을 정상화하기 위함입니다.
*   **반영 사항**:
    *   **홈/어웨이 스코어 매칭 방식 수정 (`js/acl.js`)**: `startAclMatchSimulation()` 내 스코어 렌더링 시 전북 현대의 홈/원정 여부(`isHome`)에 맞춰 `aclHomeScore`와 `aclAwayScore`에 각각 올바른 득점 수치가 표시되도록 개선했습니다.
    *   **경기 완료 정합성 확보 (`js/acl.js`)**: `finalizeAclMatch()` 호출 시 `isHome` 상태에 따라 대진표와 정산기에 홈/원정 득점이 스왑되지 않고 그대로 `score1` (Team 1), `score2` (Team 2) 순서로 넘어가도록 수정해 승패 판정 버그를 해결했습니다.
    *   **연장전 찬스 시뮬레이터 적용 (`js/acl.js`)**: `simulateAclOvertimeOrPenalties()` 내에서 기존의 고정된 문자열 처리를 걷어내고, `simulateExtraTimeEngine()`을 호출해 연장 전/후반(91~120분) 동안 실시간 찬스(공격/수비/골/골키퍼 세이브)가 코멘터리에 흐르고 스코어에 정확히 연동되도록 전면 개선했습니다.
    *   **승부차기 득점 및 판정 수정 (`js/acl.js`)**: 연장전 골을 포함한 최종 누적 연장 점수와 함께 `simulatePenaltyShootoutEngine()`의 PK 이벤트 스코어가 정확히 스코어보드에 반영되고 승패 결과에 도달하게 결합했습니다.
    *   **캐시 갱신 (`index.html`, `sw.js`)**: 스크립트 호출 버전을 `js/acl.js?v=1.7`로 조율하고, 서비스 워커의 `CACHE_NAME`을 `fc-star-v138`로 갱신하여 클라이언트에 즉각 반영했습니다.

---

### ⚙️ 62) 아챔(ACL) 매치 엔진 포메이션 불일치 전술 코멘터리 버그 수정 (2026-06-07)
*   **배경 및 목적**: 아챔 경기 시뮬레이션 과정에서 플레이어의 실제 포메이션(예: 5-4-1 등)과 일치하지 않는 세부 전술 중계 코멘트(예: 4-2-3-1 점유 지배 전술 등)가 룰렛에서 잘못 선택되어 출력되는 오류를 방지하기 위함입니다.
*   **반영 사항**:
    *   **포메이션별 전술 옵션 분기 적용 (`js/acl.js`)**: `startAclMatchSimulation()`의 일반 및 개발자 모드 찬스 시뮬레이터에서 4-2-3-1 전술 전용인 5번 옵션이 무조건적으로 후보군에 포함되던 하드코딩 배열(`[0, 1, 2, 5]`)을 제거했습니다. 다른 경기 모드들과 일치하도록 `currentFormation === '4-2-3-1'`일 때만 5번 전술 옵션이 룰렛 후보에 동적으로 추가되도록 수정하였습니다.
    *   **캐시 갱신 (`index.html`, `sw.js`)**: 스크립트 호출 버전을 `js/acl.js?v=1.9`로 조율하고, 서비스 워커의 `CACHE_NAME`을 `fc-star-v140`으로 갱신하여 클라이언트에 즉각 반영했습니다.

---

### ⚙️ 63) 아챔(ACL) 매치 엔진 표준 득점/실점 공식 연동 및 퇴장 돌발 변수 연동 (2026-06-08)
*   **배경 및 목적**: 신규 추가된 아챔 매치 엔진이 기존 구버전의 고정된 득점 성공률(플레이어 0.32, 상대 0.28)을 사용하고 있어 골키퍼, 수비수, 슈터의 기량과 OVR 격차가 반영되지 않으며 다이렉트 퇴장(레드카드) 돌발 변수가 결여된 점을 해결하고, 매치 엔진을 완전히 통합하기 위함입니다.
*   **반영 사항**:
    *   **아챔 경기 시 OVR 격차 연산 및 동적 확률 갱신 (`js/acl.js`)**: OVR 격차 변수 `const diff`와 `const playerAttackProb`를 `let` 변수(`activeDiff`, `activePlayerAttackProb`)로 재설정하고, 돌발 변수 적용 시점에 실시간으로 OVR 변화를 갱신하게 변경했습니다.
    *   **퇴장(레드카드) 돌발 변수 및 전력 보정 연동 (`js/acl.js`)**: K리그와 동일하게 돌발 변수 발생 시 `red_opponent`, `red_player` 이벤트를 정상 포착하여 해당 팀의 OVR을 $\pm 5$ 보정하고 남은 시간 동안의 공격 찬스 확률을 재구축하여 반영하도록 개편했습니다.
    *   **공격 시 찬스 슈터 스탯 비례 득점 확률 계산 (`js/acl.js`)**: 슈팅 시점의 찬스 유형(LW, ST, RW, CM)에 대응하는 주 능력치를 아군의 Awakened 스쿼드 카드 정보에서 실시간 계산하여, 능력치 차이에 따른 보너스 `playerChanceBonus` 및 득점 확률 `scoreProb` 표준 공식을 탑재했습니다.
    *   **상대팀 공격 시 골키퍼/수비 감쇄 반영 (`js/acl.js`)**: 아군 선발 골키퍼 수비 스탯 및 평균 수비력(DEF)을 바탕으로 상대팀 득점 확률 `oppScoreProb`에 실점 감쇄 보너스(`playerDefBonus`, `gkBonus`)를 적용하는 표준 공식을 결합하여 수비 자산의 전략적 가치를 ACL에도 연동했습니다.
    *   **PWA 캐시 및 스크립트 버전 최신화 (`index.html`, `sw.js`)**: 클라이언트 강제 동기화를 위해 스크립트 호출 버전을 `js/acl.js?v=2.0`으로, 서비스 워커의 `CACHE_NAME`을 `fc-star-v142`로 상향했습니다.

---

### ⚙️ 64) 매치 엔진 최종 슛 확률(scoreProb / oppScoreProb) 공통화 리팩토링 (2026-06-08)
* **배경 및 목적**:
  * 4개의 경기 모드(`league.js`, `friendly.js`, `cup.js`, `acl.js`)의 일반 모드 및 개발자 모드 틱 루프에서 중복되던 슛 성공 확률(`scoreProb`) 및 상대팀 득점 확률(`oppScoreProb`)의 계산 로직을 하나로 일치시키고, 향후 밸런스 튜닝 및 전술 보너스 수정이 단일 지점에서 안전하게 이루어지도록 구조를 최적화하기 위함입니다.
* **반영 사항**:
  * **공통 연산 함수 설계 및 이관 (`js/match_algorithm.js`)**: 플레이어 슛 확률을 연산하는 `calculatePlayerScoreProb`와 상대팀 슛 확률을 연산하는 `calculateOpponentScoreProb` 함수를 공통 모듈인 `match_algorithm.js` 최하단에 신설했습니다.
  * **경기 모드 전수 리팩토링 (`js/league.js`, `js/friendly.js`, `js/cup.js`, `js/acl.js`)**: 4개 파일의 일반 및 개발자 시뮬레이션 루프에서 로컬 스코프 계산식(총 8군데)을 모두 제거하고, 공통 함수를 호출하도록 전면 리팩토링을 기동했습니다. 이때, `friendly.js` 틱 루프 내의 고유 경기 OVR 변수인 `oppOvr`을 매개변수로 정확히 전달하도록 보정하여 잠재적인 `ReferenceError`를 예방했습니다.
  * **PWA 캐시 및 스크립트 버전 최신화 (`index.html`, `sw.js`)**: 클라이언트 브라우저의 캐시 갱신을 위해 스크립트 호출 버전을 `js/match_algorithm.js?v=1.6`, `js/league.js?v=2.2`, `js/cup.js?v=2.0`, `js/acl.js?v=2.1`, `js/friendly.js?v=1.7`로 일괄 상향하고, 서비스 워커의 `CACHE_NAME`을 `'fc-star-v143'`으로 갱신하였습니다.

---

### ⚙️ 65) 아챔(ACL) 상대 해외 구단 OVR 동적 생성 규칙 커스터마이징 (2026-06-08)
* **배경 및 목적**: 아챔 토너먼트 진행 시 상대 해외 구단들과의 OVR 격차가 너무 획일적으로 분포되어 전술적 재미가 떨어지는 점을 보완하고, 특정 난이도 구단(보스 구단)을 도입하여 아챔 우승 도전을 더 다이내믹하게 만들기 위함입니다.
* **반영 사항**:
  * **아챔 해외 상대팀 OVR 부여 알고리즘 변경 (`js/acl.js`)**:
    * 서부리그 8개 구단(`al_hilal`, `al_nassr`, `al_ahli`, `al_itihad`, `al_ain`, `al_sadd`, `persepolis`, `pakhtakor`) 중 무작위 1개 팀을 "보스 구단"으로 낙점하여 우리 팀 OVR 대비 **`+3`**을 보너스 OVR로 부여합니다.
    * 그 외의 모든 해외 구단 12개 팀(서부리그 나머지 7팀 + 동부리그 K리그 제외 해외 5팀)은 우리 팀 OVR 대비 **`-2 ~ +1`** 범위 내 난수 OVR을 받도록 공식을 대폭 수정했습니다.
  * **PWA 캐시 및 스크립트 버전 최신화 (`index.html`, `sw.js`)**: 스크립트 호출 버전을 `js/acl.js?v=2.2`로 상향하고, 서비스 워커의 `CACHE_NAME`을 `'fc-star-v144'`로 변경하여 브라우저 강제 갱신을 적용했습니다.

---

### ⚙️ 66) 아챔(ACL) 16강 K리그 구단 간 맞대결 방지 알고리즘 도입 (2026-06-08)
* **배경 및 목적**: K리그에서 함께 진출한 3개 구단(플레이어팀 전북 현대 및 상위 2개 진출팀)이 16강 토너먼트 시작부터 만나 탈락하는 비합리성을 개선하고, K리그 팀 간의 경기는 8강 이후의 상위 라운드에서만 본격적으로 성사될 수 있게 대진 배치를 합리화하기 위함입니다.
* **반영 사항**:
  * **16강 대진 생성부 교차 배치 구현 (`js/acl.js`)**:
    * 동아시아 8개 구단 중 K리그 구단 3개와 해외 동아시아 구단 5개를 각각 분리하여 추출하고 셔플을 기동했습니다.
    * K리그 3개 구단은 각각 서로 다른 경기(0, 1, 2번 매치)에 우선 분산 배치하고, 해외 5개 구단 중 3개 구단을 이들의 매치 상대로 교차 할당했습니다.
    * 남은 2개의 해외 구단은 자기들끼리(3번 매치) 대결하도록 대진을 설계하여 16강 내 K리그 구단 간 격돌을 원천 방어했습니다.
    * 추가적으로 완성된 4개 대진을 통째로 무작위 셔플하여 8강 상/하단 브라켓 배치 분산 및 매칭 다양성을 확보했습니다.
  * **PWA 캐시 및 스크립트 버전 최신화 (`index.html`, `sw.js`)**: 스크립트 호출 버전을 `js/acl.js?v=2.3`으로 상향하고, 서비스 워커의 `CACHE_NAME`을 `'fc-star-v145'`로 변경하여 브라우저 강제 갱신을 적용했습니다.

---

### ⚙️ 67) 퀴즈 4지선다형 개편, Firestore 타임아웃 패치 및 전술 보너스 조정 (2026-06-12)
* **배경 및 목적**: 당일 단어 학습의 몰입도 증진을 위한 4지선다 모드 도입, 웹/로컬 기기의 네트워크 지연 시 로그인 거부 버그 완벽 해결, 그리고 경기 시뮬레이터 밸런스 안정을 도모하기 위함입니다.
* **반영 사항**:
    * **단어 퀴즈 당일 세트 4지선다형 객관식 모드 도입 (`quiz.js`, `index.html`, `css/quiz.css`)**:
        * 당일 날짜(예: `"260612"`)와 일치하는 예약 단어 세트 로드 시, 주관식 입력 폼을 감추고 2x2 네온 테마 객관식 버튼으로 자동 변환해 렌더링하도록 퀴즈 흐름을 개편했습니다. (스케줄 미매치 시 주관식으로 안전 폴백)
        * 정답 선택 시 네온 그린(Sparks 연출), 오답 선택 시 네온 레드(Shake 애니메이션 및 1초 쿨다운 재입력 방지)의 풍부한 피드백 효과를 스타일링했습니다.
    * **Firestore 10초 타임아웃 로그인 에러 패치 (`db.js`, `js/auth.js`)**:
        * Firestore 초기화 시 `enablePersistence({ synchronizeTabs: true })` 옵션을 추가해, 네트워크 응답이 10초를 초과하여 기기가 일시 오프라인 판정이 나더라도 로컬 캐시 대조를 통해 로그인이 안전하게 진행되도록 조치했습니다.
        * `login()` 및 `register()` 실행 시 즉시 `enableNetwork()`를 트리거하여 이전 세션 유실로 발생한 오프라인 락(Lock) 상태를 즉각 해제하고 클라우드 서버와 웹소켓 실시간 재연결을 강제 시도하게 개선했습니다.
    * **매치 시뮬레이터 전술적합 보너스 비율 수정 (`js/match_algorithm.js`, `agent.md`)**:
        * 포메이션 세부 전술 조건 만족 시 가산되던 전술적합 보너스(PAC, PAS, DEF, DRI) 비율을 게임 밸런스 균형을 위해 기존 1.0%에서 **0.5%**로 하향 수정했습니다.
    * **PWA 캐시 및 스크립트 버전 최신화 (`index.html`, `sw.js`)**:
        * 스크립트 캐시 갱신을 위해 버전을 `js/match_algorithm.js?v=1.7`, `js/update_data.js?v=1.5`, `quiz.js?v=1.1`, `quiz_data.js?v=1.3`, `db.js?v=1.9`로 일괄 상향하고, 서비스 워커의 `CACHE_NAME`을 `'fc-star-v181'`로 판올림했습니다.

---

### ⚙️ 68) Firebase 유저 덱 연동 밸런스 검증 스킬 구축 및 분석 보고서 작성 (2026-06-12)
* **배경 및 목적**:
  * 실제 운영 환경의 유저(`tomy0304`) 스쿼드 및 덱 정보를 바탕으로, 경기 OVR 격차가 나는 상대와 대결할 때 포메이션 전술과 능력치 보너스가 매치 시뮬레이션 결과에 주는 영향을 검증하여 밸런스 상태를 파악하기 위함입니다.
* **반영 사항**:
  * **전술 및 xG 밸런스 체크 보고서 작성 (`balance_check_tomy0304.md`)**:
    * Firestore에서 `tomy0304` 유저의 선발 스쿼드와 5각성 덱 정보를 실시간 파싱하고, 5-4-1 포메이션 세부 전술 및 적합성 보너스를 도출했습니다.
    * OVR이 2 높은 상대팀(OVR 92)을 가정하여 10만 회의 매치 시뮬레이션을 실행한 결과, 수비 보너스(평균 DEF 77, GK 조현우 90) 및 속도 보너스(이승우 95)로 인해 OVR이 더 낮은 전북 현대가 이론 xG(0.916 vs 0.885) 및 시뮬레이션 승률(36.10% vs 34.31%)에서 우위를 점하는 밸런스 특이사항을 파악해 문서화했습니다.
  * **매치 밸런스 검증 전용 커스텀 스킬 구축 (`skills/xg-balance-check/`)**:
    * 파이썬 스크립t `check_squad_balance.py`를 제작하여 커스텀 유저 ID, 상대 OVR 격차, 시뮬레이션 횟수를 지정해 실시간으로 밸런스를 측정하고 xG를 출력하는 범용 스킬을 탑재했습니다.
    * 에이전트 핵심 가이드 `agent.md`에 해당 스킬 구동 명령어를 매크로로 등록하여 향후 밸런스 튜닝 요구에 즉시 시뮬레이션으로 피드백할 수 있게 연동했습니다.

---

### ⚙️ 69) Firestore 다중 기기 세이브 데이터 덮어쓰기 방지 시스템 (방안 A) 구축 (2026-06-16)
* **배경 및 목적**:
  * 여러 기기(PC A, PC B)에서 동일한 계정으로 로그인되어 있을 때, 구버전의 데이터를 가진 기기가 백그라운드 세이브(`beforeunload` 등)를 수행하여 클라우드의 신규 세이브 데이터를 무단으로 덮어쓰는(De-sync) 현상을 영구적으로 방지하기 위함입니다.
* **반영 사항**:
  * **전역 타임스탬프 상태 도입 (`js/state.js`)**:
    * 최종 클라우드 동기화 완료 시점을 기록할 `lastSyncedUpdatedAt` 전역 변수를 도입하고, `localStorage` (`fc_star_last_synced_updated_at`) 캐시 연동을 설계했습니다.
  * **동기화 및 저장 세이프가드 적용 (`js/auth.js`)**:
    * `syncUserDataOnLogin()` 복원 시점에 클라우드의 최신 `updatedAt` 날짜 값을 `lastSyncedUpdatedAt`에 보관 및 로컬 캐싱하도록 수정했습니다.
    * `saveUserProgress()` 호출 시 이 보관된 타임스탬프를 페이로드에 함께 실어 전송하게 설계했습니다.
  * **클라우드 덮어쓰기 감지 차단 엔진 탑재 (`db.js`)**:
    * `dbService.saveProgress()`가 실행되기 직전, 원격 Firestore의 현재 `updatedAt` 타임스탬프를 즉시 가져와 로컬 세션의 최종 동기화 시간보다 최신인지 대조합니다.
    * 만약 다른 기기에서 더 최근에 수정한 내역이 감지되면 저장을 즉각 취소(Abort)하고, 브라우저 화면 하단에 *"⚠️ 다른 기기에서 저장된 최신 데이터가 발견되어 덮어쓰기가 방지되었습니다..."* 라는 네온 주황색 Toast 알림을 출력하여 새로고침을 유도하게 고도화했습니다.
    * 성공적으로 저장이 완료된 경우, 클라우드 세이브 시간과 동일하게 로컬 `lastSyncedUpdatedAt`을 갱신하여 연속 저장 시 충돌이 없도록 연계 완료했습니다.

---

### 🔄 70) 상대팀 최대 OVR 92 제한 & 양현준 스페셜 카드 출시 및 PWA 최신화 (2026-06-18)
* **상대팀 최대 OVR 92 제한 적용**:
    * 게임 내 모든 모드(K리그1, 코리아컵, AFC 챔피언스리그, 친선전)에서 플레이어가 아닌 상대팀(또는 AI 봇, 타 유저)의 OVR이 과도하게 높게 스케일링되어 밸런스가 붕괴되는 것을 방지하기 위해 최대 92로 캡(Cap)을 씌웠습니다.
    * `js/league.js` (시즌 리셋 및 2시즌 이후 다이내믹 OVR 계산), `js/cup.js` (대진표/참가팀 OVR 연동), `js/acl.js` (해외팀 및 보스팀 OVR 스케일링), `js/friendly.js` (가상 봇 OVR 생성 및 타 유저 전적 동기화), `js/match_algorithm.js` (최종 매치 OVR 통합 계산) 등의 핵심 로직 파일에 `Math.min(..., 92)` 안전장치를 전면 탑재했습니다.
* **양현준 스페셜 카드 출시**:
    * `player_data.js`의 `CARDS_DATABASE`에 양현준(`yang_hyun_jun`) 스페셜 카드를 추가하였습니다.
    * OVR 85, RW 포지션, 스페셜 등급(`rarity: "special"`), 대한민국 국가대표 테마(Red & Navy)를 적용하고, 요청에 따라 슈팅(sho) 스탯을 **82**로 상향 정밀 조정했습니다.
    * 이미지 파일 포맷인 `.webp`와 온전히 매핑하여 `player/양현준.webp` 경로를 정상 연동했습니다.
* **PWA 캐시 및 스크립트 버전 최신화 (`index.html`, `sw.js`)**:
    * 새로 적용된 로직과 선수 카드가 유저 기기에 캐싱 문제 없이 즉시 적용될 수 있도록 서비스 워커의 `CACHE_NAME`을 `'fc-star-v185'`로 갱신했습니다.
    * `index.html` 내의 스크립트 로드 쿼리 스트링 버전을 `player_data.js?v=1.19`, `js/card.js?v=1.4`, `js/match_algorithm.js?v=1.9`, `js/league.js?v=2.4`, `js/cup.js?v=2.1`, `js/acl.js?v=2.4`, `js/friendly.js?v=1.8`로 판올림하였습니다.

---

### ⚙️ 71) 리그 우승 화면 내 영입 버튼 노출 오류 해결 (2026-06-19)
* **배경 및 목적**:
  * 유저가 리그 최종 우승 또는 시즌 종료 화면을 마주할 때, 이전 카드 팩 개봉 시 노출되었던 '내 구단으로 영입하기' 버튼(`btnCollect`)이 팝업 화면 레이아웃 하단에 오염되어 노출되던 고질적인 UI 버그를 해결하기 위함입니다.
* **반영 사항**:
  * **리그 챔피언 결과창 내 영입 버튼 명시적 숨김 (`js/league.js`)**:
    * 리그 시즌 종료 최종 결과 모달(`revealModal`)이 활성화될 때, `btnCollect` 요소를 강제로 `display = 'none'` 처리하도록 예외 코드를 적용했습니다.
  * **카드 수령 및 모달 종결부 영입 버튼 자동 숨김 (`js/pack.js`)**:
    * 팩 오프닝이 완전히 끝나고 영입을 클릭하여 모달을 닫는 `closeRevealModal()` 공통 모듈 내부에 영입 버튼 숨김 처리를 정식 삽입하여 레이아웃 누수를 차단했습니다.
  * **PWA 캐시 및 스크립트 버전 최신화 (`index.html`, `sw.js`)**:
    * 스크립트 캐시 무효화를 위해 버전을 `js/pack.js?v=1.4`, `js/league.js?v=2.5`로 변경하고, `sw.js` 캐시 버전을 `'fc-star-v186'`으로 상향하였습니다.

---

### ⚙️ 72) 조위제 선수 능력치 상향 조정 (2026-06-19)
* **배경 및 목적**:
  * 조위제 선수의 기본 속도 및 수비 능력치를 사용자의 요청에 맞추어 조정하고, 이에 따른 카드 전반 OVR을 최적화하기 위함입니다.
* **반영 사항**:
  * **조위제 능력치 데이터 수정 (`player_data.js`, `선수데이터.csv`)**:
    * 조위제(`cho_wi_je`) 선수의 속도(pac) 스탯을 72에서 **80**으로, 수비(def) 스탯을 76에서 **80**으로 상향 조정했습니다.
    * 스탯 상향에 따라 OVR rating을 75에서 **77**로 현실감 있게 조정했습니다.
  * **PWA 캐시 및 스크립트 버전 최신화 (`index.html`, `sw.js`)**:
    * 변경된 데이터베이스가 캐시 우회되어 즉각 브라우저에 배포되도록 `index.html` 내 스크립트 로드 쿼리 버전을 `player_data.js?v=1.20`으로 올리고, `sw.js` 내 PWA 캐시명을 `'fc-star-v187'`로 판올림했습니다.

---

### ⚙️ 73) 김문환, 양민혁, 이명재 스페셜 카드 추가 (2026-06-19)
* **배경 및 목적**:
  * 대한민국 국가대표팀 및 K리그 소속의 주요 선수 3인(김문환, 양민혁, 이명재)을 스페셜 등급의 선수 카드로 데이터베이스에 공식 등록하기 위함입니다.
* **반영 사항**:
  * **신규 선수 카드 추가 (`player_data.js`, `선수데이터.csv`)**:
    * **김문환 (`kim_moon_hwan`)**: 포지션 RB, OVR 83, 속도(pac) 85, 수비(def) 81 스탯 설계 및 국대 테마 적용. 이미지 경로 `player2/김문환.webp`로 지정.
    * **양민혁 (`yang_min_hyuk`)**: 포지션 RW, OVR 84, 속도(pac) 88, 드리블(dri) 84 스탯 설계 및 국대 테마 적용. 이미지 경로 `player2/양민혁.png`로 지정.
    * **이명재 (`lee_myung_jae`)**: 포지션 LB, OVR 83, 속도(pac) 82, 패스(pas) 81, 수비(def) 82 스탯 설계 및 국대 테마 적용. 이미지 경로 `player2/이명재.webp`로 지정.
  * **PWA 캐시 및 스크립트 버전 최신화 (`index.html`, `sw.js`)**:
    * 데이터 변경이 클라이언트에 정상 무효화 처리되도록 `index.html` 내 `player_data.js?v=1.22` 버전 쿼리를 적용하고, `sw.js`의 캐시네임을 `'fc-star-v189'`로 상향하였습니다.

---

### ⚙️ 74) 로그인 세션 복원 및 클라우드 동기화 세이프가드 구축 (2026-06-22)
* **배경 및 목적**:
  * 다른 PC나 기기에서 로그인 시, 클라우드의 최신 데이터를 완벽히 가져오기 전에 로컬에 남아있던 오래된 캐시 데이터가 세이브 함수에 의해 Firestore로 오인 업로드되어 서버 데이터를 덮어쓰는(De-sync) 문제를 해결하고, 네트워크가 불안정할 때의 로그인 통제 정책을 정교화하기 위함입니다.
* **반영 사항**:
  * **클라우드 데이터 동기화 플래그 도입 (`js/state.js`, `js/auth.js`)**:
    * 전역 플래그 `isCloudDataSynced`를 도입하여 로그인 후 클라우드 데이터가 클라이언트에 완벽히 정착하기 전까지는 어떠한 경우에도 자동 저장(`saveUserProgress()`)이 실행되지 않도록 차단 엔진을 설계했습니다.
    * `syncUserDataOnLogin()` 성공 시 플래그를 `true`로 승인하고, 로그아웃 시 `false`로 리셋하는 유기적인 상태 머신을 완성했습니다.
  * **오프라인 진입 완전 차단 및 온라인 강제화 (`app.js`)**:
    * 자동 세션 복원(자동 로그인) 시도 중 인터넷 불안정으로 인해 `network_error` 등의 오류가 감지되면 즉각 오프라인 상태 진입을 차단합니다.
    * 로컬스토리지를 안전하게 정리하고 즉시 강제 로그인 모달(`openAuthModal(true)`)을 띄워 사용자에게 서버 연결 및 재인증을 요구함으로써 오래된 로컬 데이터의 서버 유출 위험을 100% 원천 봉쇄했습니다.
  * **PWA 캐시 및 스크립트 버전 최신화 (`index.html`, `sw.js`, `js/update_data.js`)**:
    * 업데이트 로그 모달 및 변경 코드가 브라우저 캐시 지연 없이 강제 로드되도록 `sw.js` 캐시 버전을 `'fc-star-v193'`으로 판올림했습니다.
    * `index.html` 내의 각 스크립트 로드 버전을 `js/state.js?v=1.1`, `js/auth.js?v=1.9`, `app.js?v=1.6`, `js/update_data.js?v=1.6`으로 일제히 상향하였습니다.

---

### ⚙️ 75) 신규 선수(호날두, 변준수) 추가, 스탯 수정, CSV 인코딩 개선 및 엔진 버그 수정 (2026-06-21)
* **배경 및 목적**:
  * 게임 다양성 강화를 위해 신규 국내외 선수 데이터를 보강하고, 기존 카드의 능력치 밸런스를 조정하며, 엑셀 뷰어 호환성 및 매치 엔진의 통계 불일치 오류를 전면 개선하기 위함입니다.
* **반영 사항**:
  * **신규 선수 카드 추가 (`player_data.js`, `선수데이터.csv`)**:
    * **크리스티아누 호날두 (`cristiano_ronaldo`)**: LW 포지션, OVR 90, 속도 90, 슈팅 89, 패스 82, 드리블 88, 수비 35, 피지컬 78 스탯 설계 및 레전드 테마 적용. 이미지 경로 `player2/호날두.png`.
    * **변준수 (`byeon_jun_su`)**: CB 포지션, OVR 84, 속도 78, 슈팅 45, 패스 72, 드리블 70, 수비 85, 피지컬 84 스탯 설계 및 스페셜 국대 테마 적용. 이미지 경로 `player2/변준수.png`.
  * **선수 카드 정보 수정 및 밸런스 조정 (`player_data.js`, `선수데이터.csv`)**:
    * **김태환**: 카드 설명 잘림 버그 수정 및 풀 텍스트 연동.
    * **강상윤**: OVR 81 상향, 희귀도 `special` 변경, 패스 83, 드리블 85, 수비 75를 비롯한 전 스탯 +5 보상 조정.
    * **맹성웅**: 수비(def) 능력치 75에서 **80**으로 상향 조정.
    * **조위제**: OVR 83 상향, 희귀도 `special` 변경, 속도 83, 슈팅 50, 패스 79, 드리블 75, 수비 83, 피지컬 79 스탯 전면 수정.
  * **매치 엔진 텍스트-기록지 통계 동기화 오류 해결 (`js/match_algorithm.js`)**:
    * 4-3-3(타겟맨), 5-4-1(역습), 4-2-3-1(점유율) 등의 포메이션에서 중계 로그 텍스트와 경기 종료 후 기록(득점자, 도움자)이 불일치하던 결함을 `lastTacticGoalData` 전역 변수 동기화를 통해 완벽 수정했습니다.
  * **엑셀 호환성 강화를 위한 CSV 인코딩 개선 (`선수데이터.csv`)**:
    * 윈도우 엑셀에서 파일 오픈 시 한글이 깨지는 결함을 방지하기 위해 첫머리에 BOM(Byte Order Mark) 식별 바이트를 적용하여 **UTF-8 with BOM** 형식으로 파일 인코딩을 최적화했습니다.
  * **PWA 캐시 및 스크립트 버전 최신화 (`index.html`, `sw.js`)**:
    * 변경된 데이터베이스가 즉시 반영되도록 `index.html` 내 스크립트 로드 버전을 `player_data.js?v=1.30`으로 상향하고, `sw.js` 캐시 버전을 `'fc-star-v195'`로 상향하였습니다.

---

### ⚙️ 76) 신규 월드클래스/스페셜 해외파 선수 카드 추가 (2026-06-23)
* **배경 및 목적**:
  * 세계적인 기량을 선보이는 해외파 축구선수 3인(홀란드, 미토마, 엔도 와타루)의 카드를 추가하여 선수 라인업과 덱 조합의 재미를 확대하기 위함입니다.
* **반영 사항**:
  * **신규 선수 카드 추가 (`player_data.js`, `선수데이터.csv`)**:
    * **엘링 홀란드 (`erling_haaland`)**: ST 포지션, OVR 91, 속도 92, 슈팅 93, 패스 72, 드리블 82, 수비 40, 피지컬 90 스탯 설계 및 월드클래스 테마 적용. 이미지 경로 `player2/홀란드.webp`.
    * **미토마 (`kaoru_mitoma`)**: LW 포지션, OVR 85, 속도 88, 슈팅 78, 패스 80, 드리블 90, 수비 42, 피지컬 68 스탯 설계 및 스페셜 테마 적용. 이미지 경로 `player2/미토마.png`.
    * **엔도 와타루 (`wataru_endo`)**: CM 포지션, OVR 85, 속도 73, 슈팅 68, 패스 80, 드리블 76, 수비 86, 피지컬 84 스탯 설계 및 스페셜 테마 적용. 이미지 경로 `player2/엔도와타루.png`.
  * **PWA 캐시 및 스크립트 버전 최신화 (`index.html`, `sw.js`)**:
    * 데이터 변경이 클라이언트에 즉시 갱신되도록 `index.html` 내 스크립트 로드 버전을 `player_data.js?v=1.31`로 올리고, `sw.js`의 캐시네임을 `'fc-star-v196'`으로 상향하였습니다.

---

### ⚙️ 77) 260626 단어 퀴즈 스케줄러 그룹 추가 (2026-06-26)
* **배경 및 목적**:
  - 교재 1단원(Lesson 1)에 해당하는 신규 단어 22개를 영단어 퀴즈 시스템의 6월 26일 예약 스케줄에 맞춰 수록하고 PWA 캐시를 최신화하기 위함입니다.
* **반영 사항**:
  - **신규 단어 추가 및 예약 등록 (`quiz_data.js`)**:
    - `QUIZ_WORDS_BY_DATE` 객체에 `"260626"` 키를 새로 생성하여 방과 후 일상, 계획표, 공부 관련 신규 22개 단어를 등록했습니다.
    - `QUIZ_WORDS` 전역 통합 백업 풀 하단에 동일 단어 22개를 동기화 이식했습니다.
  - **가이드 문서 업데이트 (`quiz_vocabulary_schedule.md`)**:
    - 스케줄러 및 백업 풀 목록에 `260626` 추가분 및 학습 주제에 대한 가이드를 덧붙였으며, 총 수록 단어 수를 424단어로 상향 기재했습니다.
  - **PWA 캐시 및 스크립트 버전 최신화 (`index.html`, `sw.js`)**:
    - 스크립트 캐시 무효화를 위해 `index.html` 내 `quiz_data.js` 로드 버전을 `v=1.4`로 올렸습니다.
    - 모바일 오프라인 캐시 갱신을 강제하기 위해 `sw.js` 내 PWA 캐시명을 `'fc-star-v211'`로 상향하였습니다.

---

### ⚙️ 78) 260630 단어 퀴즈 스케줄러 그룹 추가 (2026-06-26)
* **배경 및 목적**:
  - 교재 2단원(Lesson 2)에 해당하는 신규 단어 22개를 영단어 퀴즈 시스템의 6월 30일 예약 스케줄에 맞춰 수록하고 PWA 캐시를 최신화하기 위함입니다.
* **반영 사항**:
  - **신규 단어 추가 및 예약 등록 (`quiz_data.js`)**:
    - `QUIZ_WORDS_BY_DATE` 객체에 `"260630"` 키를 새로 생성하여 숙제, 특정 시각 표현, 수학/과학 관련 신규 22개 단어를 등록했습니다.
    - `QUIZ_WORDS` 전역 통합 백업 풀 하단에 동일 단어 22개를 동기화 이식했습니다.
  - **가이드 문서 업데이트 (`quiz_vocabulary_schedule.md`)**:
    - 스케줄러 및 백업 풀 목록에 `260630` 추가분 및 학습 주제에 대한 가이드를 덧붙였으며, 총 수록 단어 수를 446단어로 상향 기재했습니다.
  - **PWA 캐시 및 스크립트 버전 최신화 (`index.html`, `sw.js`)**:
    - 스크립트 캐시 무효화를 위해 `index.html` 내 `quiz_data.js` 로드 버전을 `v=1.5`로 올렸습니다.
    - 모바일 오프라인 캐시 갱신을 강제하기 위해 `sw.js` 내 PWA 캐시명을 `'fc-star-v212'`로 상향하였습니다.

---

### ⚙️ 79) 260704 ~ 260721 영단어 퀴즈 스케줄러 일괄 추가 및 PWA 배포 (2026-06-26)
* **배경 및 목적**:
  - 교재 3~8단원(Lesson 3~8)에 해당하는 신규 단어들(총 6개 세트, 132개 단어)을 영단어 퀴즈 시스템의 7월 스케줄에 맞춰 일괄 추가하고 최종 PWA 배포를 단행하기 위함입니다.
* **반영 사항**:
  - **신규 단어 추가 및 예약 등록 (`quiz_data.js`)**:
    - `QUIZ_WORDS_BY_DATE` 객체에 `"260704"`, `"260707"`, `"260711"`, `"260714"`, `"260718"`, `"260721"` 키를 각각 생성하여 각 22단어씩(총 132단어) 신규 예약 단어를 등록했습니다.
    - `QUIZ_WORDS` 전역 통합 백업 풀 하단에도 해당 132개 단어를 동기화하여 이식했습니다.
  - **가이드 문서 업데이트 (`quiz_vocabulary_schedule.md`)**:
    - 스케줄러 각 예약 그룹들의 상세 가동 범위 날짜들을 설정했습니다.
    - 유저 요건을 자동 판독하기 위한 이미지 기반 업데이트 지침을 명기하고, 총 단어 수를 **578단어**로 갱신했습니다.
  - **PWA 캐시 및 스크립트 버전 최종 배포 (`index.html`, `sw.js`)**:
    - 누적 변경사항을 유저 브라우저에 배포하기 위해 `index.html` 내 `quiz_data.js` 로드 버전을 `v=1.6`으로 올렸습니다.
    - 서비스 워커 캐시 갱신을 강제하기 위해 `sw.js` 내 PWA 캐시명을 `'fc-star-v213'`으로 최종 상향하였습니다.

---

### ⚙️ 80) 신규 스페셜 카드 추가(미나미노, 이토 준야, 조유민) 및 기존 선수 능력치 수정 (2026-06-27)
* **배경 및 목적**:
  - 해외 리그 및 국가대표팀에서 맹활약하는 선수들을 추가하고, 유저 피드백에 맞추어 기존 선수들의 스탯 및 등급 밸런스를 조정하기 위함입니다.
* **반영 사항**:
  - **신규 선수 카드 추가 (`player_data.js`, `선수데이터.csv`)**:
    - **미나미노 (`takumi_minamino`)**: CM 포지션, OVR 85, 속도 83, 슈팅 83, 패스 88, 드리블 89, 수비 45, 피지컬 72 스탯 설계 및 스페셜 등급 적용. 이미지 경로 `player2/미나미노.png`.
    - **이토 준야 (`junya_ito`)**: RW 포지션, OVR 85, 속도 91, 슈팅 78, 패스 83, 드리블 85, 수비 40, 피지컬 70 스탯 설계 및 스페셜 등급 적용. 이미지 경로 `player2/이토준야.png`.
    - **조유민 (`cho_yu_min`)**: CB 포지션, OVR 83, 속도 78, 슈팅 48, 패스 70, 드리블 68, 수비 84, 피지컬 82 스탯 설계 및 스페셜 등급 적용. 이미지 경로 `player2/조유민.png`.
  - **선수 카드 정보 수정 및 밸런스 조정 (`player_data.js`, `선수데이터.csv`)**:
    - **김승규**: OVR 87 상향, 슈팅 84, 수비 89, 피지컬 85 상향 조정.
    - **콤파뇨**: OVR 85 상향, 희귀도 `special` 등급 변경 및 세부 스탯(PAC 77, SHO 88, PAS 71, DRI 77, DEF 42, PHY 90) 전면 상향 조정.
    - **이동경**: 수비(DEF) 스탯 70으로 상향 조정.
    - **엔도 와타루**: `선수데이터.csv` 내 포지션 오류 정정 (CB ➔ CM).
  - **PWA 캐시 및 스크립트 버전 최신화 (`index.html`, `sw.js`)**:
    - 변경된 데이터베이스가 캐시 우회되어 로드되도록 `index.html` 내 스크립트 로드 버전을 `player_data.js?v=1.36`으로 올리고, `sw.js`의 캐시네임을 `'fc-star-v218'`로 상향하였습니다.

---

### ⚙️ 81) 신규 스페셜 카드 구자철, 나상호 출시 및 CSV 누락 복구 (2026-07-12)
* **배경 및 목적**:
  - 국가대표팀 전력 강화를 위해 구자철, 나상호 선수의 스페셜 등급 카드를 신규 수록하고, CSV와 JS 파일 간 싱크가 어긋났던 데이터를 바로잡기 위함입니다.
* **반영 사항**:
  - **신규 선수 카드 추가 (`player_data.js`, `선수데이터.csv`)**:
    - **구자철 (`koo_ja_cheol`)**: CM 포지션, OVR 88, 속도 80, 슈팅 85, 패스 89, 드리블 86, 수비 78, 피지컬 84 스탯 설계 및 스페셜 국대 테마 적용. 이미지 경로 `player2/구자철.png`.
    - **나상호 (`na_sang_ho`)**: LW 포지션, OVR 88, 속도 91, 슈팅 86, 패스 83, 드리블 88, 수비 48, 피지컬 78 스탯 설계 및 스페셜 국대 테마 적용. 이미지 경로 `player2/나상호.png`.
  - **데이터베이스 싱크 보정 (`선수데이터.csv`)**:
    - 기존에 `player_data.js`에는 등록되었으나 `선수데이터.csv`에는 누락되어 있던 네이마르 및 루카 모드리치 선수의 CSV 행 데이터를 복구하여 데이터베이스 일치화를 마쳤습니다.
  - **PWA 캐시 및 스크립트 버전 최신화 (`index.html`, `sw.js`)**:
    - 변경 데이터가 강제 로드되도록 `index.html` 내 스크립트 로드 버전을 `player_data.js?v=1.38`로 올리고, `sw.js`의 캐시네임을 `'fc-star-v220'`으로 상향하였습니다.

---

### ⚙️ 82) 신규 전설 카드 추가 (음바페, 라민 야말, 후벵 디아스) (2026-07-17)
* **배경 및 목적**:
  - 월드클래스 스쿼드 구성을 위해 파괴력 넘치는 공격 자원(음바페, 라민 야말)과 철벽 수비 자원(후벵 디아스)을 전설 등급으로 신규 수록하기 위함입니다.
* **반영 사항**:
  - **신규 선수 카드 추가 (`player_data.js`, `선수데이터.csv`)**:
    - **음바페 (`mbappe`)**: ST 포지션, OVR 91, 속도 97, 슈팅 90, 패스 80, 드리블 92, 수비 36, 피지컬 78 스탯 설계 및 전설 테마 적용. 이미지 경로 `player2/음바페.png`.
    - **라민 야말 (`lamine_yamal`)**: RW 포지션, OVR 89, 속도 89, 슈팅 83, 패스 86, 드리블 91, 수비 35, 피지컬 68 스탯 설계 및 전설 테마 적용. 이미지 경로 `player2/라민야말.png`.
    - **후벵 디아스 (`ruben_dias`)**: CB 포지션, OVR 90, 속도 72, 슈팅 40, 패스 73, 드리블 69, 수비 91, 피지컬 89 스탯 설계 및 전설 테마 적용. 이미지 경로 `player2/후뱅디아스.webp`.
  - **PWA 캐시 및 스크립트 버전 최신화 (`index.html`, `sw.js`, `js/update_data.js`)**:
    - 업데이트 로드가 정상 완료되도록 `index.html` 내 `player_data.js` 로드 버전을 `v=1.39`로, `update_data.js` 로드 버전을 `v=2.50`으로 올렸습니다.
    - 모바일 서비스 워커 캐시 갱신을 위해 `sw.js` 캐시명을 `'fc-star-v242'`로 올렸습니다.

---

### ⚙️ 83) 신규 전설 카드 추가 (노이어) (2026-07-19)
* **배경 및 목적**:
  - 골키퍼 스쿼드 전력 강화를 위해 현대적인 골키퍼의 상징인 마누엘 노이어 선수를 전설 등급(OVR 91)으로 신규 추가하기 위함입니다.
* **반영 사항**:
  - **신규 선수 카드 추가 (`player_data.js`, `선수데이터.csv`)**:
    - **노이어 (`neuer`)**: GK 포지션, OVR 91, 속도 88, 슈팅 89, 패스 91, 드리블 92, 수비 90, 피지컬 87 스탯 설계 및 전설 테마 적용. 이미지 경로 `player2/노이어.webp`.
  - **PWA 캐시 및 스크립트 버전 최신화 (`index.html`, `sw.js`, `js/update_data.js`)**:
    - 변경 데이터가 즉각 반영되도록 `index.html` 내 `player_data.js` 로드 버전을 `v=1.40`으로, `update_data.js` 로드 버전을 `v=2.51`로 올렸습니다.
    - 모바일 서비스 워커 캐시 갱신을 위해 `sw.js` 캐시명을 `'fc-star-v251'`로 올렸습니다.

---

### 🛠️ 84) 260802 ~ 260825 영단어 퀴즈 스케줄러 그룹 8종 대규모 추가 및 PWA 최종 배포 (2026-08-02)
* **배경 및 목적**:
  - 교재 Lesson 1~8 단원 전반에 해당하는 신규 영단어 총 176개(8개 예약 세트)를 영단어 퀴즈 시스템의 8월 일자별 스케줄에 맞춰 대규모 추가하고 최종 PWA 배포를 단행하기 위함입니다.
* **반영 사항**:
  - **신규 단어 추가 및 예약 등록 (`quiz_data.js`)**:
    - `QUIZ_WORDS_BY_DATE` 객체에 `"260802"`, `"260804"`, `"260806"`, `"260811"`, `"260813"`, `"260818"`, `"260820"`, `"260825"` 8개 날짜 키를 새로 생성하여 각 22단어씩 총 176개 신규 예약 단어를 등록했습니다.
    - `QUIZ_WORDS` 전역 통합 백업 풀 하단에도 해당 176개 단어를 순차 동기화 및 이식했습니다.
  - **가이드 문서 업데이트 (`quiz_vocabulary_schedule.md`)**:
    - 스케줄러 각 예약 그룹별 가동 일정 및 학습 주제를 명시하고, 총 수록 단어 수를 578단어에서 **754단어**로 갱신했습니다.
  - **PWA 캐시 및 스크립트 버전 최종 배포 (`index.html`, `sw.js`)**:
    - `index.html` 내 `quiz_data.js` 스크립트 로드 버전을 `v=1.8`로 상향했습니다.
    - 서비스 워커 모바일 오프라인 캐시 갱신을 강제하기 위해 `sw.js` 내 PWA 캐시명을 `'fc-star-v253'`으로 상향했습니다.

---

### ⚙️ 85) 신규 특수 카드 추가 (손흥민_W, 나상호_L, 황인범_L) (2026-08-04)
* **배경 및 목적**:
  - 기존 국가대표 핵심 자원인 손흥민, 나상호, 황인범 선수의 기량 상향(기존 능력치 +2)을 반영한 월드클래스 및 전설 등급 버전을 식별자(`_W`, `_L`)로 구분하여 신규 수록하기 위함입니다.
* **반영 사항**:
  - **신규 선수 카드 추가 (`player_data.js`, `선수데이터.csv`)**:
    - **손흥민 (`son_heung_min_W`)**: LW 포지션, OVR 91 (기존 89 +2), 속도 93, 슈팅 91, 패스 86, 드리블 89, 수비 44, 피지컬 74 스탯 설계 및 월드클래스 테마 적용. 이미지 `player/손흥민.png`.
    - **나상호 (`na_sang_ho_L`)**: LW 포지션, OVR 90 (기존 88 +2), 속도 93, 슈팅 88, 패스 85, 드리블 90, 수비 50, 피지컬 80 스탯 설계 및 전설 테마 적용. 이미지 `player2/나상호.png`.
    - **황인범 (`hwang_in_beom_L`)**: CM 포지션, OVR 88 (기존 86 +2), 속도 82, 슈팅 80, 패스 92, 드리블 91, 수비 77, 피지컬 81 스탯 설계 및 전설 테마 적용. 이미지 `player/황인범.webp`.
  - **PWA 캐시 및 스크립트 버전 최신화 (`index.html`, `sw.js`, `js/update_data.js`)**:
    - 변경 데이터가 적용되도록 `index.html` 내 `player_data.js` 로드 버전을 `v=1.42`로, `update_data.js` 로드 버전을 `v=2.52`로 올렸습니다.
    - 서비스 워커 PWA 캐시 버전을 `'fc-star-v255'`로 올렸습니다.

---

### ⚙️ 86) 신규 스페셜 카드 추가 (세메뇨, 다나카 아오) (2026-08-06)
* **배경 및 목적**:
  - 프리미어리그 및 해외 무대에서 뛰어난 활약을 펼치는 안투안 세메뇨와 다나카 아오 선수를 스페셜 등급(Special) 카드로 신규 추가하기 위함입니다.
* **반영 사항**:
  - **신규 스페셜 선수 카드 추가 (`player_data.js`, `선수데이터.csv`)**:
    - **다나카 아오 (`ao_tanaka`)**: CM 포지션, OVR 89, 속도 83, 슈팅 84, 패스 88, 드리블 87, 수비 83, 피지컬 85 스탯 설계 및 리즈 유나이티드 스페셜 테마 적용. 이미지 `player2/다나카 아오.png`.
    - **세메뇨 (`semenyo`)**: RW 포지션, OVR 87, 속도 91, 슈팅 86, 패스 80, 드리블 87, 수비 47, 피지컬 86 스탯 설계 및 본머스 고유 스페셜 테마 적용. 이미지 `player2/세메뇨.webp`.
  - **PWA 캐시 및 스크립트 버전 최신화 (`index.html`, `sw.js`, `js/update_data.js`)**:
    - 변경 데이터가 즉각 반영되도록 `index.html` 내 `player_data.js` 로드 버전을 `v=1.43`으로, `update_data.js` 로드 버전을 `v=2.61`로 올렸습니다.
    - 서비스 워커 PWA 캐시 버전을 `'fc-star-v261'`로 올렸습니다.

---

### ⚙️ 87) 신규 전설 카드 추가 (돈나룸마) (2026-08-17)
* **배경 및 목적**:
  - 월드클래스 골키퍼 포지션 전력 강화를 위해 파리 생제르맹과 이탈리아의 수문장 지안루이지 돈나룸마 선수를 전설 등급(OVR 92)으로 신규 수록하기 위함입니다.
* **반영 사항**:
  - **신규 전설 선수 카드 추가 (`player_data.js`, `선수데이터.csv`)**:
    - **돈나룸마 (`donnarumma`)**: GK 포지션, OVR 92, 속도 90, 슈팅 90, 패스 92, 드리블 93, 수비 91, 피지컬 89 스탯 설계 및 전설 테마 적용. 이미지 `player2/돈나룸마.png`.
  - **PWA 캐시 및 스크립트 버전 최신화 (`index.html`, `sw.js`, `js/update_data.js`)**:
    - 변경 데이터가 즉각 반영되도록 `index.html` 내 `player_data.js` 로드 버전을 `v=1.44`로, `update_data.js` 로드 버전을 `v=2.62`로 올렸습니다.
    - 서비스 워커 PWA 캐시 버전을 `'fc-star-v262'`로 올렸습니다.

---

### ⚙️ 88) 신규 전설 카드 추가 (반다이크) (2026-08-17)
* **배경 및 목적**:
  - 월드클래스 센터백 포지션 전력 강화를 위해 리버풀과 네덜란드의 철벽 수비수 버질 반다이크 선수를 전설 등급(OVR 90)으로 신규 수록하기 위함입니다.
* **반영 사항**:
  - **신규 전설 선수 카드 추가 (`player_data.js`, `선수데이터.csv`)**:
    - **반다이크 (`van_dijk`)**: CB 포지션, OVR 90, 속도 78, 슈팅 60, 패스 74, 드리블 72, 수비 92, 피지컬 88 스탯 설계 및 전설 테마 적용. 이미지 `player2/반다이크.webp`.
  - **PWA 캐시 및 스크립트 버전 최신화 (`index.html`, `sw.js`, `js/update_data.js`)**:
    - 변경 데이터가 즉각 반영되도록 `index.html` 내 `player_data.js` 로드 버전을 `v=1.45`로, `update_data.js` 로드 버전을 `v=2.63`로 올렸습니다.
    - 서비스 워커 PWA 캐시 버전을 `'fc-star-v263'`로 올렸습니다.

---

### ⚙️ 89) 신규 전설 카드 추가 (로드리) (2026-08-17)
* **배경 및 목적**:
  - 2024 발롱도르 수상자이자 맨체스터 시티와 스페인의 핵심 미드필더인 로드리 선수를 전설 등급(OVR 91)으로 신규 수록하기 위함입니다.
* **반영 사항**:
  - **신규 전설 선수 카드 추가 (`player_data.js`, `선수데이터.csv`)**:
    - **로드리 (`rodri`)**: CM 포지션, OVR 91, 속도 72, 슈팅 84, 패스 89, 드리블 85, 수비 90, 피지컬 89 스탯 설계 및 전설 테마 적용. 이미지 `player2/로드리.webp`.
  - **PWA 캐시 및 스크립트 버전 최신화 (`index.html`, `sw.js`, `js/update_data.js`)**:
    - 변경 데이터가 즉각 반영되도록 `index.html` 내 `player_data.js` 로드 버전을 `v=1.47`로, `squad.js` 버전을 `v=2.6`으로, `update_data.js` 로드 버전을 `v=2.65`로 올렸습니다.
    - 서비스 워커 PWA 캐시 버전을 `'fc-star-v266'`으로 올렸습니다.

---

### ⚙️ 90) 신규 전설 카드 추가 (포든) (2026-08-17)
* **배경 및 목적**:
  - 맨체스터 시티와 잉글랜드의 황금기를 이끄는 최고의 테크니션이자 EPL 올해의 선수 필 포든 선수를 전설 등급(OVR 90)으로 신규 수록하기 위함입니다.
* **반영 사항**:
  - **신규 전설 선수 카드 추가 (`player_data.js`, `선수데이터.csv`)**:
    - **포든 (`foden`)**: RW 포지션, OVR 90, 속도 87, 슈팅 88, 패스 89, 드리블 91, 수비 58, 피지컬 68 스탯 설계 및 전설 테마 적용. 이미지 `player2/포든.webp`.
  - **PWA 캐시 및 스크립트 버전 최신화 (`index.html`, `sw.js`, `js/update_data.js`)**:
    - 변경 데이터가 즉각 반영되도록 `index.html` 내 `player_data.js` 로드 버전을 `v=1.48`로, `update_data.js` 로드 버전을 `v=2.66`으로 올렸습니다.
    - 서비스 워커 PWA 캐시 버전을 `'fc-star-v267'`로 올렸습니다.

---

### ⚙️ 91) 선수 카드 보관함(Storage) 세이브 및 클라우드 동기화 버그 수정 (2026-08-22)
* **배경 및 목적**:
  - 카드를 보관함으로 이동시킨 후 게임을 재접속(새로고침 또는 재로그인)했을 때, 보관함에 보관했던 카드가 보관함에 남아있지 않고 다시 덱(내 컬렉션)으로 돌아오는 현상을 완벽히 해결하기 위함입니다.
* **원인 분석**:
  - `js/auth.js`의 `saveUserProgress()` 함수에서 Firestore 업로드용 미니멀 덱 데이터(`minimalDeck`)를 생성할 때 `isStored` 속성이 누락되어 서버에 저장되지 않았습니다.
  - 이로 인해 게임 재실행 시 Firestore에서 유저 데이터를 동기화(`syncUserDataOnLogin()`)할 때 `isStored: true`가 유실된 덱 정보로 로컬 스토리지(`localStorage`)까지 덮어써지는 문제가 발생했습니다.
* **반영 사항**:
  - **`js/auth.js` 세이브 및 로그인 복원 로직 보강**:
    - `saveUserProgress()`의 `minimalDeck` 필드에 `isStored: playerDeck[key].isStored === true`를 포함하여 Firestore 원격 DB에 보관 상태가 영구 기록되도록 수정.
    - `syncUserDataOnLogin()`의 하이드레이션 루프에서 `playerDeck[key].isStored = playerDeck[key].isStored === true;`를 명시하여 로그인 시 온전하게 복원되도록 처리.
  - **`js/state.js` 초기 로드 하이드레이션 동기화**:
    - `localStorage`로부터 덱을 처음 읽어들여 하이드레이션할 때 `isStored` 상태가 안전하게 유지되도록 보강.
  - **`js/squad.js` 등번호 배정 드로어 필터링 개선**:
    - 등번호 관리 드로어(`renderSquadNumberDrawer`)에서 보관함에 들어간 카드는 후보 목록에서 제외되도록 `!playerDeck[k].isStored` 필터를 추가.
  - **PWA 캐시 및 스크립트 버전 최신화 (`index.html`, `sw.js`, `js/update_data.js`)**:
    - `index.html` 내 `state.js` 버전을 `v=2.5`, `squad.js` 버전을 `v=2.8`, `auth.js` 버전을 `v=2.46`, `update_data.js` 로드 버전을 `v=2.67`로 올렸습니다.
    - 서비스 워커 PWA 캐시 버전을 `'fc-star-v268'`로 올렸습니다.

---

### ⚙️ 92) 친선경기(Friendly Match) 활성 리그 팀명 및 엠블럼 동적 연동 (2026-08-22)
* **배경 및 목적**:
  - 프리미어리그(EPL 모드 - 리버풀 FC)를 선택하여 플레이 중일 때에도 친선경기 탭 진입 시 팀명이 '전북'으로 고정 표기되고 전북 현대 엠블럼이 노출되던 현상을 수정하기 위함입니다.
* **반영 사항**:
  - **`js/match_algorithm.js`**:
    - 현재 부임 중인 활성 리그에 맞춰 홈팀 엠블럼 이미지를 반환하는 `getActiveUserEmblem()` 헬퍼 함수를 신설 (`kleague1` ➔ `img/mark_jb.svg`, `epl` ➔ `img/mark_liverpool.png`).
    - `getMatchEventCommentary()` 내 친선경기 전력 분석 및 경기 종료 승리/패배 코멘터리에서 하드코딩된 '나의 구단' 대신 `${getActiveUserTeamName()}`을 연동하여 리버풀/전북 팀명이 생생하게 출력되도록 개선.
  - **`js/friendly.js`**:
    - `updateFriendlyMatchPreview()`: 프리뷰 보드 홈팀 이름(`friendlyHomeTeamName`)을 `나의 구단 (리버풀)` 또는 `나의 구단 (전북)`으로 동적 설정하고, 홈팀 엠블럼(`friendlyHomeEmblem`) 이미지 또한 현재 활성 리그의 공식 로고로 변경.
    - 전술 상성 분석 카드(`friendlyOpponentCompatibilityText`)에서도 하드코딩된 '전북 현대' 대신 `${userTeamName}`이 표시되도록 개선.
    - `renderFriendlyTable()`: 주간 순위표에서 유저 행의 구단명을 `나의 구단 (${userShortName})`으로 동적 표기.
    - `triggerFriendlySeasonClose()`: 주간 정산 로직 파싱 시 `리버풀` 및 `league-row-jeonbuk` 클래스까지 포괄적으로 감지하도록 조건식 보강.
  - **`js/league.js`**:
    - `transferToLeague()`: 감독 이적 시 `updateFriendlyMatchPreview()` 및 `renderFriendlyTable()`을 즉시 트리거하여 새로고침 없이도 친선경기 화면이 변경된 리그의 팀명과 로고로 즉각 갱신되도록 연동.
  - **PWA 캐시 및 스크립트 버전 최신화 (`index.html`, `sw.js`, `js/update_data.js`)**:
    - `index.html` 내 `match_algorithm.js` 버전을 `v=2.4`, `league.js` 버전을 `v=3.0`, `friendly.js` 버전을 `v=2.2`, `update_data.js` 로드 버전을 `v=2.68`로 올렸습니다.
    - 서비스 워커 PWA 캐시 버전을 `'fc-star-v269'`로 올렸습니다.

---

### ⚙️ 93) 프리미어리그 모드 'EFL 카라바오컵(Carabao Cup)' 토너먼트 정식 구현 (2026-08-22)
* **배경 및 목적**:
  - 프리미어리그(EPL 모드 - 리버풀 FC) 플레이 시에도 리그 경기 외에 흥미진진한 토너먼트 리그컵(카라바오컵)을 즐길 수 있도록 16개 프리미어리그 구단이 참가하는 독립 토너먼트 시스템을 구축합니다.
* **반영 사항**:
  - **`other_teams_data_epl.js`**:
    - 리버풀 FC를 비롯한 프리미어리그 16개 구단(맨시티, 아스날, 첼시, 토트넘, 맨유, 뉴캐슬, 아스톤 빌라, 브라이튼, 웨스트햄, 본머스, 풀럼, 팰리스, 브렌트포드, 노팅엄, 울버햄튼)의 `CUP_TEAMS_PRESET_EPL` 프리셋 신설.
  - **`js/cup.js`**:
    - `getActiveCupTournamentName()`, `getActiveCupUserTeamId()`, `getActiveCupUserTeamName()`, `getActiveCupTeamsPreset()`, `getActiveCupPlayersPreset()`, `getCupStorageKey()` 등 활성 리그 동적 헬퍼 구축.
    - `initCup()`, `resetCupStateData()`, `saveCupState()`: 리그별 독립 스토리지 키(`fc_star_cup_state_kleague1`, `fc_star_cup_state_epl`) 분리 및 레거시 데이터 호환 보장.
    - `updateCupScoreboard()`, `renderCupBracket()`, `getCupTeamEmblemHtml()`: 프리미어리그 16개 팀의 공식 엠블럼 및 팀명, 전술 상성 분석 완벽 연동. 결승전 장소로 웸블리 스타디움 표기.
    - 경기 시뮬레이션 및 연장/승부차기: 프리미어리그 스타 선수들(살라, 홀란, 사카, 손흥민 등)의 실시간 득점/도움 누적 및 라이브 해설 출력.
    - 우승 모달 및 리셋: 카라바오컵 전용 우승 축하 팝업과 5 FP 리셋 기능 연동.
  - **`app.js`**:
    - `updateMatchSubTabsUI()`: EPL 모드 진입 시 `카라바오컵` 활성화 및 뱃지 제거.
    - `switchMatchSubTab()`: EPL 모드에서 리그컵 탭 진입 허용.
  - **`js/league.js`**:
    - `transferToLeague()`: 감독 이적 시 `initCup()` 및 `initCupTab()`을 즉시 호출하여 리그 변경 즉시 해당 리그의 컵 토너먼트가 로드되도록 연동.
    - `recordSeasonProgressToFame()` 및 `renderHallOfFameSub()`: 명예의 전당에서 카라바오컵 우승 트로피 뱃지 및 성적(`카라바오컵 성적`)이 완벽히 기록/렌더링되도록 구현.
    - `simulateBatchMatches()`: EPL 38라운드 최종전 직전 카라바오컵 완료 상태 체크 추가.
  - **`js/auth.js`**:
    - 로컬 스토리지 및 Firebase 클라우드 동기화 페이로드에 `cupStateEpl` 및 `cupStateKLeague`를 모두 추가하여 멀티 디바이스 간 독립 토너먼트 데이터 영구 보존.
  - **PWA 캐시 및 스크립트 버전 최신화 (`index.html`, `sw.js`, `js/update_data.js`)**:
    - `index.html` 내 `other_teams_data_epl.js` 버전을 `v=1.1`, `league.js` 버전을 `v=3.1`, `cup.js` 버전을 `v=2.6`, `app.js` 버전을 `v=3.0`, `auth.js` 버전을 `v=2.47`, `update_data.js` 버전을 `v=2.69`로 갱신.
---

### ⚙️ 94) 리그 순위표 전적(승무패/승점) 보존 및 마이그레이션 안전화 긴급 핫픽스 (2026-08-22, v2.7.1)
* **문제 현상 및 원인 분석**:
  - 리그컵(카라바오컵/코리아컵) 매치 진행 및 종료 후 리그 탭으로 돌아왔을 때, 또는 클라우드 동기화 과정에서 리그 순위표(각 팀의 경기수, 승무패, 득실차, 승점)가 모두 '0'으로 초기화되는 현상이 발생함.
  - **원인 1**: `other_teams_data_epl.js`에서 `EPL_TEAMS_PRESET`에 사우샘프턴(`southampton`)이 누락되어 19개 구단만 등록되어 있었으나, 픽스처 `LIVERPOOL_FIXTURES_EPL`에는 20개 구단 38라운드 일정이 수록되어 있어 구단 목록 불일치가 발생함.
  - **원인 2**: `checkAndMigrateLeagueTeams()`가 구단 목록의 불일치를 감지했을 때 기존에 진행 중이던 전적(`p, w, d, l, gf, ga, gd, pts`)을 고려하지 않고 `teamsPreset`의 초기값(0)으로 일괄 덮어씌워 버리던 취약성 존재.
  - **원인 3**: `js/cup.js` 시뮬레이션 중 `playerMatch.team1.id === 'jeonbuk'` 하드코딩으로 인해 EPL 모드에서 홈/원정 및 엠블럼 판정이 왜곡되던 문제.
* **반영 사항**:
  - **`other_teams_data_epl.js`**:
    - `EPL_TEAMS_PRESET`에 사우샘프턴(`southampton`, OVR 80)을 정식 추가하여 20개 구단 체제 완성.
  - **`js/league.js`**:
    - `checkAndMigrateLeagueTeams()` 전면 개편: 팀 목록 검증 및 마이그레이션 시 기존 `leagueTeams`에 저장된 전적 데이터(`p, w, d, l, gf, ga, gd, pts, rating`)를 맵 형태로 안전하게 보관한 뒤, 새 프리셋 팀들에 기존 전적을 유지하여 병합하도록 수정. 이제 컵 대회 진행이나 클라우드 동기화 중에도 리그 전적이 영구 보존됨.
  - **`js/cup.js`**:
    - `startCupMatchSimulation()` 내 `isHome` 판정을 `playerMatch.team1.id === playerTeamId`로 수정하여 멀티 리그 지원 강화.
  - **PWA 캐시 및 스크립트 버전 최신화 (`index.html`, `sw.js`, `js/update_data.js`)**:
    - `index.html` 내 `league.js` 버전을 `v=3.2`, `cup.js` 버전을 `v=2.7`, `other_teams_data_epl.js` 버전을 `v=1.2`, `update_data.js` 버전을 `v=2.70`으로 갱신.
    - 서비스 워커 PWA 캐시 버전을 `'fc-star-v271'`로 갱신.

---

### 🏆 95) 프리미어리그 모드 'UEFA 챔피언스리그(UCL)' 정식 출시 및 멀티 리그 토너먼트 시스템 완성 (2026-08-23, v2.8.0)
* **개발 배경 및 목표**:
  - 프리미어리그(리버풀 FC) 모드에서 대륙 최상위 클럽 대항전인 'UEFA 챔피언스리그(UCL)' 16강 토너먼트 시스템을 구축.
  - 바이에른 뮌헨에 **김민재**, 아틀레티코 마드리드에 **이강인** 선수를 포함한 유럽 12대 명문 구단 및 스타 플레이어 프리셋 완비.
  - K리그(AFC 챔피언스리그)와 EPL(UEFA 챔피언스리그) 간의 완전한 데이터 격리 및 리그 순위표 안전 보존, 클라우드 영구 동기화, 명예의 전당 빅이어 트로피 연동 달성.
* **주요 반영 사항**:
  - **유럽 12대 명문 구단 및 스타 선수 데이터베이스 구축 (`other_teams_data_epl.js`, `other_teams_data.js`)**:
    - `UCL_TEAMS_PRESET_EPL`: 레알 마드리드, 바이에른 뮌헨, 바르셀로나, 파리 생제르맹(PSG), 인터 밀란, 바이엘 레버쿠젠, 아틀레티코 마드리드, 도르트문트, 유벤투스, AC 밀란, 스포르팅 CP, 벤피카 12개 구단 등록.
    - `UCL_PLAYERS_PRESET_EPL`: 바이에른 뮌헨(**김민재**, 케인, 무시알라), 아틀레티코 마드리드(**이강인**, 그리즈만, 알바레스), 레알 마드리드(음바페, 비니시우스, 벨링엄), 바르셀로나(야말, 레반도프스키), PSG(뎀벨레, 바르콜라), 인터 밀란(라우타로, 튀랑), 레버쿠젠(비르츠) 등 공식 스탯 등록.
    - `TEAM_FORMATIONS_PRESET`에 UCL 12개 구단 공식 포메이션 매핑 완료.
  - **멀티 리그 토너먼트 엔진 구축 (`js/acl.js`)**:
    - `getActiveAclTournamentName()`, `getActiveAclUserTeamId()`, `getActiveAclTeamsPreset()`, `getAclStorageKey()` 헬퍼 함수 탑재.
    - `resetAclStateData()`: EPL 모드 시 EPL 상위 3팀 선발(리버풀 제외) + 리버풀 + 유럽 12개 구단 = 16강 4개 구역 균등 분산 대진표 자동 생성.
    - `updateAclScoreboard()`, `renderAclBracket()`, `renderAclStats()`: 유럽 명문 구단 엠블럼, 팀명, 선수 득점/도움 순위표 동적 렌더링.
    - `startAclMatchSimulation()`, `finalizeAclMatch()`: 홈/원정 동적 판정 및 유럽 스타 선수 라이브 해설 출력.
    - UCL 전용 우승 모달(빅이어 및 20 FP 지급) 및 5 FP 대회 리셋 기능 탑재.
  - **서브 탭 UI 및 라우팅 연동 (`app.js`)**:
    - `updateMatchSubTabsUI()`: EPL 모드 진입 시 `챔스` 버튼 활성화 및 개발중 뱃지 제거.
    - `switchMatchSubTab()`: EPL 모드에서 챔스 탭 진입 허용.
  - **리그 연동 및 명예의 전당 트로피 룸 연동 (`js/league.js`)**:
    - `transferToLeague()`: 감독 이적 시 `initAcl()` 및 `initAclTab()` 자동 호출.
    - `startMatchSimulation()`: EPL 38라운드 최종전 직전 카라바오컵 및 UEFA 챔피언스리그 완료 검증 연동.
    - `recordSeasonProgressToFame()`: 시즌 정산 시 `aclRecordText` 브라켓 기반 정밀 산출.
    - `renderHallOfFameSub()`: EPL 모드 트로피 룸에 'UEFA 챔피언스리그 (빅이어)' 트로피 배지 추가 및 성적 카드에 `챔스 성적` 표시.
  - **클라우드 세이브 및 로드 분리 (`js/auth.js`)**:
    - `aclStateEpl`(`fc_star_acl_state_epl`)과 `aclStateKLeague`(`fc_star_acl_state_kleague1`) 필드 분리 저장 및 복원 연동.
  - **PWA 캐시 및 릴리즈 노트 최신화 (`sw.js`, `js/update_data.js`)**:
    - PWA 캐시 버전을 `'fc-star-v280'`으로 갱신하고 `js/update_data.js`에 `v2.8.0` 정식 릴리즈 노트 등록.

---

### 🛡️ 96) 챔피언스리그/컵대회 진행 후 리그 순위표 0 초기화 버그 원천 해결 및 리그별 전적 격리 시스템 구축 (2026-08-23, v2.8.1)
* **문제 증상 및 원인 분석**:
  - **문제 증상**: 챔피언스리그(UCL/ACL) 또는 리그컵(카라바오컵/코리아컵) 경기를 진행하고 완료한 뒤 리그 탭으로 돌아왔을 때, 리그 순위표의 모든 팀 경기수/승무패/득실차/승점이 모두 '0'으로 초기화되는 현상이 발생함.
  - **근본 원인**:
    1. 기존 시스템에서 `leagueTeams`, `leagueRound`, `leaguePlayerStats`가 리그별로 분리되지 않고 단일 로컬 스토리지 키(`fc_star_league_teams`) 및 단일 클라우드 필드로 저장되고 있었음.
    2. 챔스/컵 경기 완료 시 `saveUserProgress()`가 호출되어 동기화되는 과정이나 `checkAndMigrateLeagueTeams()`가 실행될 때, `leagueTeams`와 현재 리그 프리셋(`teamsPreset`) 간의 불일치가 감지되면 기존 전적이 온전히 매핑되지 못하고 초기값(0)으로 덮어써져 버리던 구조적 취약점 존재.
* **반영 사항**:
  - **`js/league.js`**:
    - `checkAndMigrateLeagueTeams()` 전면 고도화:
      - 리그 불일치 감지 시 이전 리그의 데이터를 상대 리그 전용 스토리지(`fc_star_league_teams_${otherLeagueId}`)에 안전하게 자동 백업.
      - 현재 리그 전용 스토리지에 보관된 이전 전적을 찾아 복원 후보로 지정하여 새 프리셋에 기존 전적(`p, w, d, l, gf, ga, gd, pts, rating`)을 100% 온전하게 주입.
    - `initLeague()`, `resetLeagueSeasonState()`, `startMatchSimulation()`, `startLeagueAutoSimulation()`:
      - `fc_star_league_teams_${config.id}`, `fc_star_league_round_${config.id}`, `fc_star_league_stats_${config.id}` 전용 키 동시 저장/로드 체계 구축.
  - **`js/auth.js`**:
    - `saveAllToLocalStorage()` & `saveUserProgress()`:
      - 로컬 스토리지에 현재 리그 전용 키 및 레거시 키를 동시 저장.
      - 클라우드 전송 데이터(`progressData`)에 `leagueTeamsEpl`, `leagueTeamsKLeague`, `leagueRoundEpl`, `leagueRoundKLeague`, `leaguePlayerStatsEpl`, `leaguePlayerStatsKLeague` 필드를 분리 추가하여 독립 전송.
    - `syncUserDataOnLogin()`:
      - 클라우드에서 수신한 `leagueTeamsEpl`과 `leagueTeamsKLeague`를 각각의 리그 전용 로컬 키에 즉시 안전 저장.
      - 현재 활성 리그에 맞는 전적과 라운드를 정확히 선별 로드하여 초기화 방지.
  - **캐시 및 스크립트 버전 최신화 (`index.html`, `sw.js`)**:
    - `index.html` 내 `league.js` 버전을 `v=3.4`, `acl.js` 버전을 `v=2.9`, `auth.js` 버전을 `v=2.48`로 갱신.
    - `sw.js` 캐시 버전을 `'fc-star-v281'`로 갱신.

---

### 🎨 97) UEFA 챔피언스리그(UCL) 유럽 12대 명문 구단 공식 엠블럼 다운로드 및 팀 데이터 연동 완료 (2026-08-24, v2.8.2)
* **개발 배경 및 목표**:
  - 프리미어리그 모드 챔피언스리그(UCL)에 출전하는 유럽 12대 명문 구단(아틀레티코 마드리드, 레알 마드리드, 바이에른 뮌헨, 바르셀로나 등)의 공식 고화질 투명 엠블럼 이미지를 확보하고, 게임 내 대진표, 매치 프리뷰, 스코어보드 전반에 완벽히 출력되도록 연동.
* **주요 반영 사항**:
  - **UCL 12개 구단 공식 엠블럼 다운로드 (`img/`)**:
    - `mark_real_madrid.png` (레알 마드리드)
    - `mark_bayern.png` (바이에른 뮌헨)
    - `mark_barcelona.png` (FC 바르셀로나)
    - `mark_psg.png` (파리 생제르맹)
    - `mark_inter.png` (인테르)
    - `mark_leverkusen.png` (바이어 레버쿠젠)
    - `mark_atletico.png` (아틀레티코 마드리드)
    - `mark_dortmund.png` (보루시아 도르트문트)
    - `mark_juventus.png` (유벤투스)
    - `mark_acmilan.png` (AC 밀란)
    - `mark_sporting.png` (스포르팅 CP)
    - `mark_benfica.png` (SL 벤피카)
  - **팀 데이터 엠블럼 경로 매핑 고도화 (`other_teams_data_epl.js`, `js/league.js`)**:
    - `UCL_TEAMS_PRESET_EPL` 각 구단 `emblem` 속성에 다운로드된 고화질 이미지 경로 바인딩.
     - getTeamEmblemPath()에 J1리그 및 FA컵 16개 구단 엠블럼 매핑 및 img/ 폴더 내 고화질 투명 PNG 엠블럼 16종(mark_tokyo.png, mark_kobe.png 등 200x200 RGBA) 정규화 제작 배치 완료.
  - **캐시 및 스크립트 버전 최신화 (`index.html`, `sw.js`)**:
    - `index.html` 내 `other_teams_data_epl.js?v=1.3`, `league.js?v=3.5` 갱신.
    - `sw.js` 서비스 워커 캐시 버전 `'fc-star-v282'`로 갱신.

---

### ⚡ 98) 친선경기 포메이션 전술 완성 보너스(+2 OVR) 미반영 버그 원천 해결 (2026-08-24, v2.8.3)
* **문제 증상 및 원인 분석**:
  - **문제 증상**: 포메이션 전술 완성 조건(핵심 선수 + 팀 요구 스탯)을 달성하여 +2 전술 보너스가 활성화되어 있음에도, 친선경기 탭의 매치 프리뷰 및 실제 매치 시뮬레이션 계산 시 전술 완성 보너스(+2)가 누락되어 순수 OVR로만 계산 및 출력되던 문제.
  - **근본 원인**:
    1. `js/match_algorithm.js` 내 `calculateFinalMatchOvrs()`에서 `if (!isFriendlyMode)` 조건문으로 인해 친선경기(`isFriendlyMode = true`) 시 `formTactic.formationBonus` 가산이 의도치 않게 제외되어 있었음.
    2. `js/friendly.js` 내 `updateFriendlyMatchPreview()`에서 홈 구단 OVR에 `getPlayerPureOvr()`만 직접 바인딩하여 프리뷰 스코어보드에 전술 보너스가 더해지지 않은 수치가 노출되었음.
* **반영 사항**:
  - **`js/match_algorithm.js`**:
    - `calculateFinalMatchOvrs()`: 친선경기를 포함한 모든 모드(리그/컵/친선/챔스)에서 플레이어의 포메이션 전술 완성 보너스(`formTactic.formationBonus`)가 일관되게 적용되도록 수정.
  - **`js/friendly.js`**:
    - `updateFriendlyMatchPreview()`: 친선경기 프리뷰 스코어보드의 홈 구단 OVR에 포메이션 전술 보너스(`formationBonus`)가 합산된 최종 OVR(`userTotalOvr`)이 정상 반영되도록 수정.
    - `generateVirtualFriendlyOpponents()`: 가상 AI 상대팀 OVR 밸런스 산출 시에도 플레이어의 전술 완성 보너스가 포함된 최종 OVR을 기준으로 +-2 범위 오프셋이 적용되도록 고도화.
  - **캐시 및 스크립트 버전 최신화 (`index.html`, `sw.js`)**:
    - `index.html` 내 `match_algorithm.js?v=2.5`, `friendly.js?v=2.3` 갱신.
    - `sw.js` 서비스 워커 캐시 버전 `'fc-star-v283'`으로 갱신.

---

### 🛡️ 99) 친선경기 일일 3회 제한 미진행 시 '대결 완료(3회)' 오인식 버그 해결 및 날짜 리셋 정밀화 (2026-08-24, v2.8.4)
* **문제 증상 및 원인 분석**:
  - **문제 증상**: 당일 친선경기를 한 번도 진행하지 않았음에도 '오늘의 대결 3회 / 대결 종료'로 인식되어 친선경기 개시 버튼이 비활성화되는 현상 발생.
  - **근본 원인**:
    1. `js/friendly.js` 내 `updateFriendlyMatchPreview()`에서 상대 구단 리스트가 아직 로드되지 않았거나 비어있는 시점(`friendlyOpponentsList.length === 0`)에 무조건 `friendlyCurrentOpponentIndex >= 3 || friendlyOpponentsList.length === 0` 완료 분기로 진입하여 잔여 횟수를 '3'으로 덮어쓰고 대결 종료로 처리하던 심각한 조건문 버그 존재.
    2. 로컬 날짜 검증 시 `toLocaleDateString('ko-KR')` 포맷이 브라우저/OS 환경에 따라 달라져 날짜 불일치 검증에 오류가 생기거나, 로그인(`syncUserDataOnLogin`) 시 클라우드에서 이전 날짜의 3회 진행 상태가 복원되었을 때 즉시 일일 리셋 검사를 거치지 않고 남아있던 현상.
    3. `index.html` 기본 템플릿의 `friendlyTodayCountVal` 텍스트가 '3'으로 하드코딩되어 초기 로딩 시 혼선 유발.
* **반영 사항**:
  - **`js/friendly.js`**:
    - `ensureFriendlyOpponentsList()` 도입: 프리뷰 및 매치 렌더링 시 상대 리스트가 비어있으면 즉시 가상 상대 3팀을 자동 생성하여 보장하도록 개선.
    - `updateFriendlyMatchPreview()`: 대결 완료 분기를 오직 당일 3경기를 모두 마친 경우(`friendlyCurrentOpponentIndex >= 3`)에만 진입하도록 조건문 정상화.
    - `getFriendlyTodayDateString()`: `YYYY-MM-DD` 표준 날짜 형식을 도입하여 OS/브라우저 환경에 구애받지 않고 자정 날짜 변경 시 100% 신뢰성 있는 0회 자동 리셋 보장.
  - **`js/auth.js`**:
    - `syncUserDataOnLogin()`: 클라우드에서 친선경기 전적 데이터를 복원한 직후 `initFriendlyMatchState()`를 즉시 실행하여, 복원된 데이터가 어제/이전 날짜 기록일 경우 즉시 당일 0회로 자동 초기화되도록 동기화 보강.
  - **`index.html` & `sw.js`**:
    - `index.html` 내 `friendlyTodayCountVal` 초기값을 `0`으로 수정.
    - `friendly.js?v=2.4`, `auth.js?v=2.49` 갱신 및 서비스 워커 캐시 버전 `'fc-star-v284'`로 업데이트.

---

### 📈 100) 상대팀(AI 및 타 구단) 최대 OVR 상한선 95로 상향 조정 (2026-08-26, v2.8.5)
* **개발 배경 및 목표**:
  - 플레이어의 카드 수집 및 각성 강화 성장에 맞춰, 시즌 재시작 및 각종 매치 모드(리그, 컵, 챔스, 친선전)에서 상대팀 OVR 스케일링 최대 한계값(Cap)을 기존 92에서 95로 상향 조정하여 상위권 매치 밸런스를 고도화.
* **주요 반영 사항**:
  - **`js/match_algorithm.js`**:
    - `getPlayerTop20Ovr()`: 플레이어 상위 카드 평균 OVR의 상한선 리턴값을 `Math.min(avg, 92)`에서 `Math.min(avg, 95)`로 상향.
    - 이에 따라 `js/league.js`(시즌 재시작 OVR 스케일링), `js/cup.js`(컵대회 상대 OVR), `js/acl.js`(UCL/ACL 명문 구단 OVR) 전반의 상한선이 95 기준으로 자동 연동.
  - **`js/friendly.js`**:
    - `generateVirtualFriendlyOpponents()`: 가상 AI 상대팀 OVR 최대 상한값을 92에서 95로 수정.
    - `getOpponentTotalOvr()` & `processAndRenderStandings()`: 친선경기 상대 구단 OVR 캡을 92에서 95로 수정.
  - **캐시 및 스크립트 버전 최신화 (`index.html`, `sw.js`)**:
    - `index.html` 내 `match_algorithm.js?v=2.6`, `friendly.js?v=2.5` 갱신.
    - `sw.js` 서비스 워커 캐시 버전 `'fc-star-v285'`로 갱신.

---

### 🌟 101) 쿠보(Takefusa Kubo) 전설 카드 데이터 신규 생성 (2026-08-28, v2.8.6)
* **개발 배경 및 내용**:
  - 라리가 레알 소시에다드의 핵심 공격형 미드필더이자 일본 축구의 천재 플레이메이커 **쿠보(Takefusa Kubo)** 선수를 전설 등급 카드로 신규 추가.
* **선수 카드 세부 스펙**:
  - **ID**: `takefusa_kubo`
  - **이름**: 쿠보 (Takefusa Kubo)
  - **등급 (Rarity)**: 전설 (`legend`)
  - **오버롤 (OVR / Rating)**: `90`
  - **포지션**: `CAM` (공격형 미드필더)
  - **소속 클럽**: `REAL SOCIEDAD`
  - **국적**: `Japan` (🇯🇵 일본 / 국기 URL 연동)
  - **이미지**: `player2/쿠보.webp`
  - **테마**: 전설 등급 골드/블랙 테마 (Primary: `#000000`, Secondary: `#c39e5c`, Glow: `#ffd700`)
  - **세부 능력치**:
    - 속도 (PAC): `89`
    - 슈팅 (SHO): `85`
    - 패스 (PAS): `89`
    - 드리블 (DRI): `93`
    - 수비 (DEF): `48`
    - 피지컬 (PHY): `68`
* **주요 반영 사항**:
  - **`player_data.js`**: `CARDS_DATABASE`에 `takefusa_kubo` 전설 카드 데이터 등록 완료.
  - **`선수데이터.csv`**: `convert_js_to_csv.py` 변환 스크립트를 통해 총 89명의 선수 데이터로 CSV 자동 갱신 완료.

---

### 🌟 102) 이재성(Lee Jae-sung) 전설 카드 데이터 신규 생성 (2026-08-28, v2.8.7)
* **개발 배경 및 내용**:
  - 대한민국 축구 국가대표팀의 핵심이자 분데스리가에서 맹활약하는 중원의 엔진 **이재성(Lee Jae-sung)** 선수를 전설 등급(OVR 87) 카드로 신규 추가.
* **선수 카드 세부 스펙**:
  - **ID**: `lee_jae_sung_L`
  - **이름**: 이재성 (Lee Jae-sung)
  - **등급 (Rarity)**: 전설 (`legend`)
  - **오버롤 (OVR / Rating)**: `87`
  - **포지션**: `CM` (중앙 미드필더)
  - **소속 클럽**: `KOREA`
  - **국적**: `South Korea` (🇰🇷 대한민국 / 국기 URL 연동)
  - **이미지**: `player/이재성.png`
  - **테마**: 전설 등급 골드/블랙 테마 (Primary: `#000000`, Secondary: `#c39e5c`, Glow: `#ffd700`)
  - **세부 능력치**:
    - 속도 (PAC): `84`
    - 슈팅 (SHO): `82`
    - 패스 (PAS): `89`
    - 드리블 (DRI): `87`
    - 수비 (DEF): `76`
    - 피지컬 (PHY): `80`
* **주요 반영 사항**:
  - **`player_data.js`**: `CARDS_DATABASE`에 `lee_jae_sung_L` 전설 카드 데이터 등록 완료.
  - **`선수데이터.csv`**: `convert_js_to_csv.py` 변환 스크립트를 통해 총 90명의 선수 데이터로 CSV 자동 갱신 완료.

---

### 🛠️ 103) 260830 ~ 260922 영단어 퀴즈 스케줄러 그룹 8종 대규모 추가 및 일정 조정 배포 (2026-08-30)
* **배경 및 목적**:
  - 교재 Lesson 1~8 단원 전반에 해당하는 신규 영단어 총 176개(8개 예약 세트: 260830, 260901, 260905, 260908, 260912, 260915, 260919, 260922)를 영단어 퀴즈 시스템의 8~9월 일자별 스케줄(3, 10, 17일 $\rightarrow$ 5, 12, 19일로 조정)에 맞춰 대규모 추가하고 최종 PWA 배포를 단행하기 위함입니다.
* **반영 사항**:
  - **신규 단어 추가 및 예약 등록 (`quiz_data.js`)**:
    - `QUIZ_WORDS_BY_DATE` 객체에 `"260830"`, `"260901"`, `"260905"`, `"260908"`, `"260912"`, `"260915"`, `"260919"`, `"260922"` 8개 날짜 키를 새로 생성하여 각 22단어씩 총 176개 신규 예약 단어를 등록했습니다.
    - `QUIZ_WORDS` 전역 통합 백업 풀 하단에도 해당 176개 단어를 순차 동기화 및 이식했습니다.
  - **가이드 문서 업데이트 (`quiz_vocabulary_schedule.md`)**:
    - 스케줄러 각 예약 그룹별 가동 일정 및 학습 주제를 명시하고, 총 수록 단어 수를 754단어에서 **930단어**로 갱신했습니다.
  - **PWA 캐시 및 스크립트 버전 최종 배포 (`index.html`, `sw.js`)**:
    - `index.html` 내 `quiz_data.js` 스크립트 로드 버전을 `v=2.0`으로 상향했습니다.
    - 서비스 워커 모바일 오프라인 캐시 갱신을 강제하기 위해 `sw.js` 내 PWA 캐시명을 `'fc-star-v288'`로 상향했습니다.

---

### 🧠 104) 영단어 퀴즈 출제 규칙 개편 (목·금 과거 단어 객관식 복습 데이 도입) (2026-08-30)
* **배경 및 목적**:
  - 학습자의 장기 기억 정착과 복습 편의성을 강화하기 위해 매주 목요일과 금요일을 '복습 데이'로 지정하여 과거 학습 단어를 집중 훈련하고, 복습일에는 항상 4지선다 객관식으로 출제하도록 규칙을 개편하기 위함입니다.
* **반영 사항**:
  - **요일별 복습 알고리즘 구현 (`quiz.js`)**:
    - `isReviewDay()` 및 `getPastWordPool()` 함수를 구현하여 목요일(4)·금요일(5)에는 오늘 날짜 이전의 누적 과거 단어 풀에서 5문제를 무작위 추출하여 출제하도록 분기 처리.
    - `renderQuizCurrent()` 내 객관식 판별식을 `isReviewDay() || isTodayQuizSchedule()`로 개선하여 목/금 복습일에는 항상 100% 4지선다형 객관식으로 전환되도록 설정 (일반 요일의 유지 기간은 기존대로 주관식 유지).
    - `generateQuizChoices()` 함수에서 정답과 중복되지 않는 오답 3개를 안전하게 수급하도록 개선.
    - `getActiveQuizSetName()`에 복습일 명칭(`"과거 단어 복습 (목·금)"`) 지원.
  - **스케줄러 가이드 문서 갱신 (`quiz_vocabulary_schedule.md`)**:
    - 지능형 날짜 매칭 및 요일별 복습 시스템 동작 원리를 명문화.
  - **PWA 캐시 및 스크립트 버전 배포 (`index.html`, `sw.js`)**:
    - `index.html` 내 `quiz.js` 로드 버전을 `v=1.2`로 상향.
    - 서비스 워커 `CACHE_NAME`을 `'fc-star-v289'`로 상향.

---

### 🌟 105) 쿠보(Takefusa Kubo) 전설 카드 오버롤 상향 (OVR 90 $\rightarrow$ 91) (2026-08-30)
* **개발 배경 및 내용**:
  - 라리가에서 지속적으로 뛰어난 활약을 펼치는 **쿠보(Takefusa Kubo)** 선수의 전설 등급 카드 오버롤을 90에서 **91**로 상향 조정하고 세부 스탯을 밸런스에 맞게 강화.
* **선수 카드 세부 스펙 갱신**:
  - **ID**: `takefusa_kubo`
  - **이름**: 쿠보 (Takefusa Kubo)
  - **등급 (Rarity)**: 전설 (`legend`)
  - **오버롤 (OVR / Rating)**: `90` $\rightarrow$ **`91`**
  - **포지션**: `CAM`
  - **소속 클럽**: `REAL SOCIEDAD`
  - **국적**: `Japan` (🇯🇵 일본)
  - **이미지**: `player2/쿠보.webp`
  - **세부 능력치**:
    - 속도 (PAC): `89` $\rightarrow$ **`90`**
    - 슈팅 (SHO): `85` $\rightarrow$ **`86`**
    - 패스 (PAS): `89` $\rightarrow$ **`90`**
    - 드리블 (DRI): `93` $\rightarrow$ **`94`**
    - 수비 (DEF): `48`
    - 피지컬 (PHY): `68` $\rightarrow$ **`69`**
* **주요 반영 사항**:
  - **`player_data.js`**: `takefusa_kubo` 카드 데이터 rating 91 및 stats 갱신.
  - **`선수데이터.csv`**: 쿠보 데이터 동기화 갱신.
  - **`index.html` & `sw.js`**: `player_data.js?v=1.50`, `CACHE_NAME = 'fc-star-v290'` 배포.

---

### ⚙️ 106) Firestore 클라우드 로그인 및 동기화 캐시 Fallback 안정화 긴급 패치 (2026-08-31)
* **문제점 및 원인 분석**:
  - 모바일(LTE/5G) 또는 일시적 네트워크 통신 지연/오프라인 환경에서 사용자가 로그인 시도시 `Failed to get document from server. (However, this document does exist in the local cache. Run again without setting source to "server" to retrieve the cached document.)` 에러 팝업이 발생하며 로그인이 중단되는 현상 발생.
  - 원인: Firestore `enablePersistence`가 활성화된 상태에서 `docRef.get({ source: 'server' })`를 강제 호출하면, 서버 응답이 지연되거나 일시 단절될 때 로컬 캐시가 있음에도 불구하고 SDK에서 예외를 던지기 때문.
* **해결 및 개선 작업**:
  - **안전 조회 헬퍼(`_safeGetDoc`) 신설 및 적용 (`db.js`)**:
    - 1차적으로 `{ source: 'server' }`를 통해 최신 원격 서버 문서를 조회를 시도.
    - 서버 통신 오류 또는 타임아웃 발생 시, 로컬 캐시를 포함하는 기본 `get()`으로 자동 Fallback 전환하여 로컬에 저장된 계정 정보로 원활하게 로그인이 완료되도록 설계.
  - **`login`, `register`, `saveProgress`, `getUserData` 전면 보호**:
    - 모든 Firestore 문서 조회 로직에 `_safeGetDoc`을 일괄 적용하고 `enableNetwork()` 호출 시 발생하는 예외도 안전하게 방어.
---

### 🏆 107) 친선모드 ➡️ 10단계 스테이지 '도전모드(Challenge Mode)' 전면 개편 및 슈퍼 6각성 메시 지급 시스템 구축 (2026-09-01, v2.9.0)
* **개발 배경 및 기획 의도**:
  - 기존 친선경기 릴레이 매칭 모드를 단계별 스테이지 클리어형 PVE 모드인 **'도전모드 (Challenge Mode)'**로 전면 개편.
  - 10개 스테이지(1시즌 = 10경기)로 구성되어 유럽/세계 명문 구단들과 점진적 난이도로 격돌.
  - 하루 1경기 무료 도전 가능하며, 패배/무승부 시 당일 1회에 한해 5 FP를 소모하여 즉시 재도전할 수 있는 기회 부여.
  - 10개 스테이지를 모두 승리(전승 우승)하여 시즌을 제패했을 때 최상위 등급인 **'⚡ 슈퍼(Super) 등급' 기본 ★6각성 특별 선수 카드**를 즉시 보상 지급.
* **10개 스테이지 명문 구단 라인업 (OVR 90 ~ 98)**:
  1. **Stage 1**: 🏴󠁧󠁢󠁳󠁣󠁴󠁿 셀틱 FC (OVR 90, 후루하시 ST, 4-3-3)
  2. **Stage 2**: 🇳🇱 아약스 (OVR 91, 베르하위스 RW, 4-3-3)
  3. **Stage 3**: 🇵🇹 SL 벤피카 (OVR 92, 디 마리아 RW, 4-2-3-1)
  4. **Stage 4**: 🇮🇹 AS 로마 (OVR 93, 디발라 CF, 3-4-2-1)
  5. **Stage 5**: 🇪🇸 아틀레티코 마드리드 (OVR 94, 그리즈만 ST, 5-3-2)
  6. **Stage 6**: 🏴󠁧󠁢󠁥󠁮󠁧󠁿 아스날 FC (OVR 95, 사카 RW, 4-3-3)
  7. **Stage 7**: 🇩🇪 바이에른 뮌헨 (OVR 96, 해리 케인 ST, 4-2-3-1)
  8. **Stage 8**: 🏴󠁧󠁢󠁥󠁮󠁧󠁿 맨체스터 시티 (OVR 97, 엘링 홀란 ST, 4-3-3)
  9. **Stage 9**: 🇫🇷 파리 생제르맹 (OVR 97, 뎀벨레 RW, 4-3-3)
  10. **Stage 10 (FINAL BOSS)**: 🇪🇸 레알 마드리드 (OVR 98, 킬리안 음바페 ST, 4-3-3)
* **시즌 1 우승 보상: 슈퍼 리오넬 메시 (★6각성) 카드 지급**:
  - **ID**: `super_messi` (슈퍼 리오넬 메시)
  - **등급 (Rarity)**: 슈퍼 (`super`)
  - **기본 스펙**: OVR `94` (기존 메시보다 +1), 슈팅 `93` (기존 메시보다 +2), 속도 86, 패스 92, 드리블 94, 수비 40, 피지컬 70
  - **이미지**: `player2/슈퍼 메시.png`
  - **★6각성 기본 탑재**: 덱 지급 시 `awakening: 6`, `awakeLevel: 6`으로 적용되어 실질 OVR `100`으로 맹활약
* **슈퍼 카드 블링블링 & 오로라 홀로그램 애니메이션 탑재**:
  - `rarity === 'super'` 또는 `.fut-card.is-super`에 전용 오로라 홀로그램 쉬머(`@keyframes superCardSparkle`), 무지개 회전 링(`@keyframes superHoloRotate`), 별빛 글리터 파티클 레이어(`.card-super-sparkle-layer`) 구축.
* **주요 반영 파일**:
  - **`player_data.js`**: `super_messi` 슈퍼 등급 카드 데이터 신규 등록.
  - **`js/state.js`**: `challengeSeason`, `challengeStage`, `challengeDailyFreeUsed`, `challengeDailyRetryUsed`, `challengeHistory` 상태 관리 및 로컬 저장 로직 추가.
  - **`js/auth.js`**: Firestore `saveUserProgress`, `syncUserDataOnLogin`, `clearLocalGameData`에 도전모드 상태 완벽 동기화.
  - **`js/friendly.js`**: 10단계 스테이지 도전모드 엔진, 프리뷰 렌더링, 일일 1회 무료/5P 재도전 진행, 10R 우승 시 6각성 슈퍼 메시 덱 지급 및 축하 모달 시스템 구축.
---

### 🛡️ 108) 클라우드 동기화 불일치 시 사용자 선택 모달(UI 비교 및 동기화 조율) 시스템 구축 (2026-09-01, v2.9.1)
* **개발 배경 및 목적**:
  - 로컬 장치의 저장 시각(`localLastUpdated`)과 클라우드 서버 저장 시각(`cloudLastUpdated`)이 불일치할 때, 시스템이 임의로 2초 뒤 자동 업로드하거나 덮어쓰지 않고 **사용자가 직접 [로컬 데이터 유지(클라우드 덮어쓰기)] vs [클라우드 데이터 불러오기]를 선택**할 수 있도록 안전 조율 시스템 구축.
* **주요 구현 내용**:
  1. **실시간 데이터 비교 모달 UI 개선 (`index.html` #syncConflictModal)**:
     - 현재 기기(로컬)의 **포인트 & 보유 카드 수** vs 클라우드(서버)의 **포인트 & 보유 카드 수**를 나란히 비교 카드로 표시.
     - 사용자가 양측 데이터 상태를 직관적으로 확인하고 안전한 선택을 내릴 수 있도록 지원.
  2. **클라우드 자동 업로드 전면 차단 (`isCloudDataSynced = false`)**:
     - 불일치 감지 시 사용자가 모달에서 선택을 완료하기 전까지 모든 클라우드 자동 저장을 차단하여 데이터 오염 및 덮어쓰기 원천 방지.
  3. **사용자 선택 액션 연동 (`js/auth.js`)**:
     - **[클라우드 불러오기]**: 서버의 최신 데이터를 현재 기기에 동기화하고 안전하게 화면 새로고침.
     - **[로컬로 덮어쓰기]**: 현재 기기의 로컬 데이터를 기준으로 Firestore 클라우드 백업을 강제 실행하여 클라우드 최신화.
* **주요 반영 파일**:
---

### ⚽ 109) 도전모드(Challenge Mode) 무승부 시 승부차기(PK) 풀 루틴 연동 (2026-09-01, v2.9.2)
* **개발 배경 및 내용**:
  - 토너먼트 컵대회/챔스와 동일하게, 도전모드에서도 정규 90분 무승부 시 무승부 종료 대신 **피 말리는 승부차기(Penalty Shootout, PK)**가 진행되도록 전면 개편.
* **주요 세부 동작**:
  1. **공통 승부차기 엔진(`simulatePenaltyShootoutEngine`) 연동**:
     - 정규 5명의 키커 슛 및 서든데스 연출을 1초 간격으로 생동감 있게 중계.
     - 전광판 상단 타임 `PK` 표시 및 스코어보드에 `0 (4) - 0 (3)` 형태로 실시간 PK 스코어 갱신.
     - 골 성공 시 골 환호 사운드(`goal`) 자동 격발.
  2. **최종 승/패 판정 및 보상 처리**:
     - **승부차기 승리 시**: 다음 스테이지로 진출 (`challengeStage++`, 10스테이지 전승 시 슈퍼 메시 지급).
     - **승부차기 패배 시**: 현재 스테이지 유지 및 당일 1회 5P 재도전 기회 부여.
* **주요 반영 파일**:
---

### ⚡ 110) 슈퍼(SUPER) 등급 카드 일반 뽑기 풀 제외 및 전용 보상 한정화 (2026-09-01, v2.9.3)
* **개발 배경 및 내용**:
  - `super_messi(S메시)` 등 **슈퍼(SUPER) 등급** 카드가 일반 카드 팩 뽑기에서 등장하지 않도록 추첨 풀에서 원천 제외.
  - 슈퍼 등급 카드는 **도전모드 시즌 우승 등 특별 이벤트/업적 보상 전용**으로만 획득 가능하도록 설정하여 희소성과 가치를 극대화.
* **주요 변경 사항**:
  - **`js/pack.js`**: `openPack` 함수 내 기본 추첨 풀(`keys`) 및 5각성 만렙 폴백 풀에서 `rarity !== 'super'` 조건을 필터링하여 카드 팩 개봉 시 절대 등장하지 않도록 전면 차단 (`pack.js?v=2.5`).
  - **`index.html`**: 스크립트 버전 갱신.
---

### 🚀 111) CM 포지션 대포알 중거리슛 득점 판정 및 전 대회 매칭엔진 동기화 (2026-09-01, v2.9.4)
* **개발 배경 및 내용**:
  - 기존 공격 전개(ST, LW, RW 돌파) 외에 **미드필더(CM/LCM/RCM)의 중거리 슈팅 득점 루트**를 매칭엔진에 정식 추가.
  - 전체 찬스 발생 시 **10%의 독립 확률**로 CM 중거리 슈팅 루트(`selectedOption = 3`)가 발동하며, CM 카드의 슈팅(`sho`) 스탯에 비례해 득점 성공률 산출.
* **주요 세부 동작**:
  1. **생생한 중계 텍스트 및 사운드 (`match_algorithm.js`)**:
     - *“아크 정면에서 흘러나온 세컨볼을 포착한 미드필더 [CM]! 수비수가 달라붙기 전 한 박자 빠른 강력한 논스톱 대포알 중거리 슈팅을 때립니다!”*
     - *“골!!! [CM]의 환상적인 대포알 중거리포가 골문 상단 구석을 완벽하게 꿰뚫습니다! 골키퍼가 꼼짝도 못 한 엄청난 원더골!! 🚀⚽”*
  2. **득점자 및 어시스트 자동 판정 (`determineScorerAndAssister`)**:
     - `scorer = CM`, 어시스트는 전방 공격수(ST, LW, RW)의 컷백/패스 또는 단독 세컨볼 논스톱 슈팅으로 동적 판정.
  3. **전 대회 시뮬레이터 일괄 동기화**:
     - **정규 리그 (`js/league.js`)**
     - **코리아컵 & 카라바오컵 (`js/cup.js`)**
     - **AFC 챔피언스리그 & UEFA 챔피언스리그 (`js/acl.js`)**
     - **10스테이지 도전모드 (`js/friendly.js`)**
     - **1대1 실시간 친선전 (`js/realtime.js`)**
* **버전 및 배포**:
  - 스크립트 버전 최신화 및 서비스 워커 `CACHE_NAME = 'fc-star-v302'` 갱신 배포.

---

### 🛡️ 112) 도전모드(Challenge Mode) 패배 시에만 5 FP 추가 재도전 허용 및 승리 시 당일 도전 즉시 완료 처리 (2026-09-01, v2.9.5)
* **개발 배경 및 목적**:
  - 도전모드에서 경기 승리 시 당일 도전이 즉시 완료되어 다음 스테이지 진출 상태로 내일까지 대기해야 함에도 불구하고, 승리 후에도 5 FP 재도전 버튼이 활성화되어 당일 연속 진출이 가능하던 버그를 해결.
  - 하루 1회 무료 도전에서 **패배했을 때만** 당일 1회에 한해 5 FP를 소모하여 재도전할 수 있도록 규칙을 명확히 제한함.
* **주요 변경 사항**:
  1. **승리 시 당일 도전 즉시 완료 (`js/friendly.js`)**:
     - `finalizeChallengeResult` 내 `isWinner === true` 분기에서 `challengeDailyFreeUsed = true` 및 `challengeDailyRetryUsed = true`를 동시 설정.
     - 승리 시 재도전 기회가 소멸되어 버튼이 즉시 `오늘의 도전 완료 (내일 다음 경기 가능)`(disabled) 상태로 전환.
  2. **패배 시에만 재도전 기회 부여 (`js/friendly.js`)**:
     - 무료 도전(`!isRetry`)에서 패배 시 `challengeDailyRetryUsed = false`를 유지하여 `5P 소모하고 재도전하기` 버튼이 정상 활성화.
     - 5P 재도전 실행 시(`isRetry === true`) 승패와 무관하게 당일 모든 기회 소진(`challengeDailyRetryUsed = true`).
  3. **검증 및 Toast 안내 메시지 고도화**:
     - 이미 승리하였거나 재도전을 소진한 상태에서 재도전 시도시 정확한 사유 Toast 안내 제공.
* **버전 및 배포**:
  - `index.html` 내 `friendly.js?v=3.4` 갱신.
  - `sw.js` PWA 서비스 워커 캐시 버전 `'fc-star-v305'` 상향 배포.

---

### 📈 113) 도전모드 시즌 종료 시 다음 시즌 10R 보스 OVR(우승 시점 OVR +1) 및 상대팀 OVR 순차 스케일링 시스템 구축 (2026-09-01, v2.9.6)
* **개발 배경 및 기획 의도**:
  - 도전모드 시즌을 제패했을 때, 다음 시즌의 난이도가 플레이어의 성장 수준에 비례하여 도전적인 목표를 제시할 수 있도록 동적 OVR 스케일링 엔진을 구축.
  - 10스테이지 전승 우승 시점의 플레이어 팀 최종 OVR에 +1점을 가산하여 다음 시즌의 10R 최종 보스팀 OVR(`challengeBossOvr`)로 설정.
  - 나머지 1~9스테이지 상대 구단들은 `(보스 OVR) - 5`부터 시작하여 10R 보스 OVR까지 순차적으로 등차 배치되도록 설계.
* **주요 수학적 OVR 스케일링 공식**:
  - **10R 최종 보스 OVR**: $OVR_{10} = \text{lastPlayerOvr} + 1$ (예: 10R 플레이어 OVR 95 $\rightarrow$ 다음 시즌 보스 OVR 96)
  - **1R 시작 상대 OVR**: $OVR_1 = OVR_{10} - 5$ (예: 96 - 5 = 91)
  - **스테이지별 OVR ($stage = 1 \dots 10$)**:
    $$OVR(stage) = OVR_1 + \left\lfloor \frac{(stage - 1) \times 5}{9} \right\rfloor$$
    *(예: 보스 96 기준 $\rightarrow$ 1R: 91, 2R: 91, 3R: 92, 4R: 92, 5R: 93, 6R: 93, 7R: 94, 8R: 94, 9R: 95, 10R: 96)*
* **주요 반영 파일**:
  1. **`js/state.js`**: `challengeBossOvr` 상태 변수 신설 및 `loadChallengeState`/`saveChallengeState`에 로컬 저장 연동.
  2. **`js/auth.js`**: Firestore 클라우드 백업(`saveUserProgress`), 로그인 복원(`syncUserDataOnLogin`), 로그아웃 초기화(`clearLocalGameData`)에 `challengeBossOvr` 동기화.
  3. **`js/friendly.js`**:
     - `getChallengeStageRating(stage)` 함수 신설 및 `getCurrentChallengeOpponent`, `renderChallengeRoadmap`에 동적 OVR 반영.
     - 10R 우승 시 `triggerChallengeSeasonVictory(challengeSeason, playerOvr)`를 통해 다음 시즌 `challengeBossOvr` 자동 갱신 및 저장.
     - 시즌 우승 모달(`showChallengeVictoryModal`)에 다음 시즌 10R 보스 OVR 및 1R 시작 OVR 안내 박스 추가.
* **버전 및 배포**:
  - `index.html` 내 `state.js?v=2.6`, `friendly.js?v=3.5`, `auth.js?v=2.61` 갱신.
  - `sw.js` 서비스 워커 캐시 버전 `'fc-star-v306'` 배포.

---

### 🌟 114) 브라질의 황제 '호나우두' 전설(Legend) 카드 신규 출시 (2026-09-04, OVR 92)
* **개발 배경 및 선수 개요**:
  - 축구 역사상 가장 파괴적인 스트라이커이자 '일 페노메노(El Fenómeno)'로 불린 영원한 황제 호나우두(Ronaldo Luís Nazário de Lima) 전설 카드 정식 출시.
  - 2002년 한일 월드컵 브라질 우승 및 득점왕 당시의 위상을 담은 전용 이미지(`player2/호나우두.png`) 탑재.
* **카드 제원 및 스탯 설계**:
  - **ID / 이름**: `ronaldo_nazario` / `호나우두`
  - **오버롤(OVR) / 포지션**: 92 / `ST` (스트라이커)
  - **국적 / 클럽**: 브라질 (`Brazil`, `https://flagcdn.com/w40/br.png`) / `BRAZIL`
  - **등급 및 테마**: `legend` (블랙 & 골드 프리미엄 레전드 테마)
  - **세부 능력치**:
    - 속도(`PAC`): **95** (폭발적인 스프린트 및 순간 가속도)
    - 슈팅(`SHO`): **94** (골키퍼마저 무력화하는 무결점 양발 마무리)
    - 패스(`PAS`): **81** (전방 연계 및 침투 킬패스)
    - 드리블(`DRI`): **93** (시그니처 헛다리 짚기 페인팅과 경이로운 탈압박)
    - 수비(`DEF`): **38** (공격수 기본 전방 압박 수치)
    - 피지컬(`PHY`): **84** (수비수를 튕겨내는 탄탄한 신체 밸런스와 폭발적인 힘)
* **시스템 연동 및 동기화**:
  - `player_data.js`: `CARDS_DATABASE`에 `ronaldo_nazario` 신규 등록.
  - `선수데이터.csv`: `convert_js_to_csv.py` 스크립트를 통해 총 92명 선수 데이터 시트에 엑셀 호환(UTF-8-SIG)으로 자동 동기화.
  - `js/pack.js`: `rarity === 'legend'` 자동 필터링 풀에 편입되어 카드 팩 뽑기에서 1% 독립 확률로 즉시 획득 가능.
  - `index.html`: `player_data.js?v=1.52` 스크립트 캐시 버스팅 적용.
  - `sw.js`: PWA 서비스 워커 캐시 버전 `'fc-star-v307'` 배포.

---

### 🛡️ 115) 엔도 와타루 선수 카드 오버롤(OVR) 90 상향 및 능력치 밸런스 조정 (2026-09-05, v2.9.7)
* **개발 배경 및 조정 내용**:
  - 리버풀의 핵심 수비형 미드필더/센터백 엔도 와타루의 기량을 반영하여 오버롤을 기존 85에서 **90**으로 상향 조정.
  - OVR 90 급 위상에 맞추어 6대 핵심 세부 능력치(PAC, SHO, PAS, DRI, DEF, PHY)를 일괄 균형 상향 조정.
* **카드 제원 및 조정된 스탯**:
  - **선수 ID / 이름**: `wataru_endo` / `엔도 와타루`
  - **오버롤(OVR) / 포지션**: **90** (▲5) / `CB`
  - **세부 능력치**:
    - 속도(`PAC`): **78** (▲5)
    - 슈팅(`SHO`): **73** (▲5)
    - 패스(`PAS`): **85** (▲5)
    - 드리블(`DRI`): **81** (▲5)
    - 수비(`DEF`): **91** (▲5)
    - 피지컬(`PHY`): **89** (▲5)
* **시스템 반영 및 배포**:
  - `player_data.js`: `wataru_endo`의 rating 및 stats 수치 갱신.
  - `선수데이터.csv`: 엔도 와타루 행 데이터 100% 동기화.
  - `index.html`: `player_data.js?v=1.53` 캐시 버스팅 적용.
  - `sw.js`: PWA 서비스 워커 캐시 버전 `'fc-star-v308'` 갱신 배포.

---

### 💥 116) 엘링 홀란드(Erling Haaland) 피지컬(PHY) 스탯 +3 상향 (2026-09-05, v2.9.8)
* **개발 배경 및 조정 내용**:
  - 맨체스터 시티의 폭격기 엘링 홀란드의 압도적인 몸싸움 및 제공권 장악력을 반영하여 피지컬(`PHY`) 스탯을 기존 90에서 **93**으로 +3 상향 조정.
* **카드 제원 및 조정된 스탯**:
  - **선수 ID / 이름**: `erling_haaland` / `홀란드`
  - **오버롤(OVR) / 포지션**: 91 / `ST`
  - **피지컬 (`PHY`)**: `90` ➔ **`93`** (▲3)
* **시스템 반영 및 배포**:
  - `player_data.js`: `erling_haaland`의 `stats.phy` 93으로 수정.
  - `선수데이터.csv`: 홀란드 행 피지컬 수치 동기화.
  - `index.html`: `player_data.js?v=1.54` 캐시 버스팅 적용.
  - `sw.js`: PWA 서비스 워커 캐시 버전 `'fc-star-v309'` 갱신 배포.

---

### 🛡️ 117) 도전모드(Challenge Mode) 스테이지 진도 리셋 버그 해결 및 실시간 클라우드 즉시 동기화 고도화 (2026-09-05, v2.9.9)
* **문제점 및 원인 분석**:
  - `TOMY0304` 등 특정 계정에서 도전모드 경기 승리 후 새로고침이나 재접속 시 스테이지가 다시 1단계로 리셋되던 문제 발생.
  - **원인 1**: 도전모드 승리 시 포인트/카드가 바뀌지 않아 `saveUserProgress`의 60초 디바운스 대기(`setTimeout`)가 걸려 클라우드 업로드가 지연되고, 지연 중에 브라우저 종료/새로고침 시 Firestore에 저장되지 않음.
  - **원인 2**: 로그인 시 `syncUserDataOnLogin`에서 Firestore의 `challengeStage`가 1이거나 비어있을 때 로컬에 기저장된 진도(2, 3...)를 무조건 1로 덮어쓰던 결함.
  - **원인 3**: `saveAllToLocalStorage` 내 도전모드 로컬스토리지 저장 로직 누락.
  - **원인 4**: 유저 ID 대소문자(TOMY0304 vs tomy0304) 불일치로 로컬스토리지 키가 분리되던 문제.
* **주요 해결 및 수정 사항**:
  1. **`js/auth.js` `saveUserProgress(forceImmediate = true)` 도입**:
     - `forceImmediate` 매개변수를 지원하여 도전모드 경기 종료, 재도전, 시즌 우승 시 디바운스 없이 Firestore에 즉각 동기화 백업.
     - `saveAllToLocalStorage`에 도전모드 전체 필드(`fc_star_challenge_...`) 로컬스토리지 저장 연동.
     - `syncUserDataOnLogin`에서 로컬 진도와 클라우드 진도를 비교하여 더 앞선 스테이지(`Math.max(localStage, cloudStage)`)를 안전하게 보존하고 즉시 클라우드에 갱신.
     - `currentUser` 소문자 표준화 (`id.trim().toLowerCase()`).
  2. **`js/state.js`**:
     - `loadChallengeState` / `saveChallengeState`에서 `myId` 소문자 정규화 및 기존 대문자 키 fallback 로드 지원.
  3. **`js/friendly.js`**:
     - 경기 종료(`finalizeChallengeResult`), 재도전(`startChallengeMatchSimulation`), 시즌 우승(`triggerChallengeSeasonVictory`) 시 `saveUserProgress(true)` 호출로 즉시 동기화 보장.
* **버전 및 배포**:
  - `index.html`: `js/state.js?v=2.7`, `js/friendly.js?v=3.6`, `js/auth.js?v=2.62` 갱신.
  - `sw.js`: 서비스 워커 캐시 버전 `'fc-star-v310'` 배포.

---

### 🎲 118) 도전모드 시즌 2 상대팀 6~10위 랜덤 셔플, 보상 물음표(?) 처리 및 10R 보스전 잠금 시스템 구축 (2026-09-05, v3.0.0)
* **개발 배경 및 기획 내용**:
  - 시즌 2 진입 시 게임의 신선함을 높이기 위해 **6~10위 명문 구단(아스날, 뮌헨, 맨시티, PSG, 레알 마드리드)의 대진 순서를 무작위로 셔플**하는 동적 스테이지 생성 알고리즘 도입 (10R 최종 보스도 셔플에 따라 가변 배정).
  - 시즌 2 우승 보상 카드는 아직 미설정 상태이므로, 우측 로드맵 쇼케이스에서 **신비로운 물음표(`?`) 미공개 카드로 연출** 처리.
  - 보상 카드 및 시즌 2 보스전 완성을 위한 업데이트 준비 기간 동안 **시즌 2 마지막 10R 최종 보스전 진행을 잠금(Lock) 처리**하고, 도전 클릭 시 친절한 업데이트 준비 중 모달 팝업을 표시하도록 구현.
* **주요 변경 사항**:
  1. **6~10위 구단 랜덤 셔플 알고리즘 (`js/friendly.js`, `js/state.js`)**:
     - `generateChallengeSeasonTeams(season)`: 1~5R 구단은 유지하고 6~10R 구단 5개를 Fisher-Yates 방식으로 셔플하여 시즌 상태(`challengeSeasonTeams`)로 로컬 및 클라우드 영구 저장.
     - `getChallengeStageTeams()`: 현재 시즌에 배정된 10개 구단 라인업을 안전하게 반환.
  2. **시즌 2 우승 보상 쇼케이스 물음표 연출 (`js/friendly.js`)**:
     - `challengeSeason >= 2`일 때 펄스 글로우 애니메이션이 적용된 `?` 배지 및 `??? (시즌 2 특별 보상)` 텍스트 표시.
  3. **시즌 2 10R 최종 보스전 잠금 및 안내 팝업 (`js/friendly.js`)**:
     - `isChallengeBossLocked()`: 시즌 2 이상 10R 도달 시 검사.
     - 버튼을 `🔒 시즌 2 최종 보스전 (업데이트 준비 중)`으로 전환하고, 클릭 시 `showChallengeBossLockedModal()` 팝업 안내를 띄워 9R까지의 성적 보존 및 차기 업데이트 대기를 안내.
  4. **클라우드 및 로컬 동기화 (`js/auth.js`)**:
     - `saveAllToLocalStorage`, `saveUserProgress`, `syncUserDataOnLogin`, `clearLocalGameData`에 `challengeSeasonTeams` 필드 완전 연동.
* **버전 및 배포**:
  - `index.html`: `state.js?v=2.8`, `friendly.js?v=3.7`, `auth.js?v=2.63` 갱신.
  - `sw.js`: 서비스 워커 캐시 버전 `'fc-star-v311'` 배포.

---

### ⚡ 119) 신규 슈퍼(SUPER) 등급 'S음바페' 선수 카드 신설 (2026-09-07)
* **개발 배경 및 기획 내용**:
  - 오버롤 94의 최상위 스펙과 극한의 스피드 및 파괴적인 골 결정력을 겸비한 신규 슈퍼(SUPER) 등급 선수 카드 'S음바페'(`super_mbappe`) 제작 및 전용 리소스 등록.
* **주요 변경 사항**:
  1. **선수 카드 데이터베이스 신규 등록 (`player_data.js`)**:
     - ID: `super_mbappe`
     - 이름: `S음바페`, 포지션: `ST`, 레이팅: **`OVR 94`**, 클럽: `REAL MADRID`, 국적: `France`
     - 등급: **`super`** (슈퍼 등급 전용 오로라 홀로그램 및 블링블링 이펙트 자동 적용)
     - **스피드 & 슈팅 특화 세부 능력치**:
       - **PAC: 99** (세계 최고 수준의 폭발적 주력 및 가속도)
       - **SHO: 95** (골문 구석을 찌르는 가공할 슈팅 결정력)
       - PAS: 82, DRI: 93, DEF: 39, PHY: 81
     - 전용 테마: Primary `#14002e`, Secondary `#ff007f`, Glow `#00f2fe`
  2. **이미지 리소스 구축 (`player2/슈퍼 음바페.png`)**:
     - `player2/음바페.png` 기반 고화질 포트레이트 연동.
  3. **데이터베이스 동기화 (`선수데이터.csv`, `선수데이터2.csv`)**:
     - 엑셀 및 스프레드시트 호환 CSV 데이터베이스에 `super_mbappe` 행 완전 동기화.
  4. **PWA 캐시 및 브라우저 즉시 갱신 (`index.html`, `sw.js`)**:
     - `index.html`: `player_data.js?v=1.55` 갱신.
     - `sw.js`: 서비스 워커 캐시 버전 `'fc-star-v316'` 판올림.

---

### 🛡️ 120) 도전모드 진행상황 공통 로컬 스토리지 일원화 및 진도 리셋 버그 근본 해결 (2026-09-09, v3.2.0)
* **문제 배경 및 원인 분석**:
  - 기존 도전모드는 포인트(`fc_star_user_points`)나 카드 덱(`fc_star_player_deck`)과 달리 ID별 분기 키(`fc_star_challenge_stage_${id}`)로 관리되어 브라우저 로딩 시점(`currentUser = null`)에 즉시 읽지 못하고 기본값(1)으로 대기하는 구조적 한계가 존재함.
  - 로그인 시 로컬 타임스탬프와 클라우드 타임스탬프 불일치로 **[데이터 동기화 선택] 모달**이 뜰 때, 복원 로직이 중단된 상태에서 사용자가 **[로컬로 덮어쓰기]**를 누르면 메모리에 기본값으로 남아있던 `시즌 1 스테이지 1`이 Firestore에 업로드되어 기존 상위 진도가 초기화되던 버그 발생.
* **주요 해결 사항**:
  1. **도전모드 저장소 공통 영역 일원화 (`js/state.js`)**:
     - 포인트, 카드 덱과 100% 동일하게 `fc_star_challenge_season`, `fc_star_challenge_stage`, `fc_star_challenge_season_teams` 등 공통 로컬스토리지 키를 1순위로 채택.
     - 브라우저 로딩 즉시 `loadChallengeState()`를 호출하여 로그인 여부와 관계없이 저장된 시즌/스테이지를 1초의 지연도 없이 즉시 메모리에 활성화.
     - 기존 ID별 키(`_${id}`)와의 양방향 호환 마이그레이션 적용.
  2. **동기화 충돌 모달 전/후 서버 진도 하락 방지 안전 가드(Safety Guard) 구축 (`js/auth.js`)**:
     - `syncUserDataOnLogin`: 충돌 모달 표출 여부와 관계없이 서버에 더 높은 도전모드 진도가 감지되면 즉시 로컬/메모리에 선반영 확보.
     - `btnSyncOverwriteCloud` ([로컬로 덮어쓰기]): 로컬 진도가 기본값(1)이고 서버에 더 높은 진도가 있는 경우, 서버의 상위 진도(`challengeSeason`, `challengeStage`, `challengeSeasonTeams`)를 보호 유지(Math.max)하여 절대로 1로 강등되지 않도록 차단.
     - `saveUserProgress`: 공통 스토리지 키와 메모리 변수를 이중 참조하여 데이터 무결성 보장.
     - `clearLocalGameData`: 계정 전환/로그아웃 시 공통 키도 정리 목록에 포함하여 계정 간 간섭 차단.
  3. **서버 데이터 원복 및 스테이지 3 반영**:
     - `tomy0304` 계정의 Firestore 도전모드 데이터를 어제 백업 기준에서 **시즌 2, 스테이지 3**(상대팀: SL 벤피카 OVR 92, 10개 편성팀 및 전적 2승)으로 갱신 완료.
* **버전 및 배포**:
  - `js/update_data.js`: `v3.2.0` (도전모드 공통 스토리지 일원화 및 동기화 리셋 근본 패치), `v3.1.0`(S음바페), `v3.0.0`(시즌2 셔플) 정식 릴리즈 노트 등록.
  - `index.html`: `js/state.js?v=2.9`, `js/auth.js?v=2.67`, `app.js?v=3.2`, `js/update_data.js?v=2.75` 갱신.
  - `sw.js`: 서비스 워커 캐시 버전 `'fc-star-v319'` 배포 (saveUserProgress 변경 감지 변수 ReferenceError 긴급 수정).

---

### ⚡ 121) 도전모드 시즌 2 우승 보상 슈퍼카드 선택 시스템 구축 및 10R 최종 보스전 정식 오픈 (2026-09-10, v3.3.0)
* **개발 배경 및 기획 내용**:
  - 시즌 2 도전모드에서 10스테이지 전승 우승을 달성했을 때, 플레이어가 원하는 슈퍼(SUPER) 등급 카드를 직접 비교하고 선택하여 ★6각성으로 영입할 수 있는 **'슈퍼카드 선택 영입 시스템'** 구축.
  - 향후 신규 슈퍼 카드가 데이터베이스에 계속 추가되더라도 별도의 UI 코드 수정 없이 자동으로 전체 슈퍼카드가 선택지에 동적 배치되도록 확장형 아키텍처 설계.
  - 시즌 2 우승 보상 마련에 따라, 업데이트 준비 중으로 잠겨있던 **시즌 2 10R 최종 보스전 잠금(`isChallengeBossLocked`)을 정식 해제**하여 플레이어가 10R 보스전에 출전할 수 있도록 개방.
  - 사용자의 요청에 따라 우측 로드맵 쇼케이스는 신비로운 미공개(`?` 물음표) 연출을 그대로 유지.
* **주요 변경 사항**:
  1. **시즌 2 10R 최종 보스전 잠금 해제 (`js/friendly.js`)**:
     - `isChallengeBossLocked()`: 조건을 `challengeSeason >= 3 && challengeStage === 10`으로 조정하여, 시즌 2 플레이어가 정상적으로 10R에 출전하여 최종 챔피언에 도전할 수 있도록 개방.
  2. **전체 슈퍼카드 동적 수집 엔진 (`js/friendly.js`)**:
     - `getAllSuperCards()`: `CARDS_DATABASE`에서 `rarity === 'super'`인 모든 카드를 실시간 필터링하여 반환. 현재 `super_messi`(S메시), `super_mbappe`(S음바페)가 자동 반영되며, 추후 등록될 슈퍼 카드도 자동으로 연동.
  3. **슈퍼카드 선택 모달 인터페이스 구축 (`js/friendly.js`)**:
     - `showChallengeSuperCardSelectModal(season, lastMatchPlayerOvr)`:
       - 반응형 그리드로 전체 슈퍼카드를 나란히 배치.
       - 각 카드별 실질 6각성 OVR(100) 및 세부 6대 스탯(PAC, SHO, PAS, DRI, DEF, PHY) +6 강화치 반영 표시.
       - 플레이어 덱(`playerDeck`) 보유 여부(`보유 중 (★X각성)` / `신규 영입`) 실시간 뱃지 표시. 미보유 카드를 기본 선택값으로 스마트 추천.
       - 카드 클릭 시 골드 네온 테두리, 오로라 글로우 펄스 및 선택 완료 뱃지 전환.
       - 하단에 동적 영입 버튼 `[ ⚡ {선수명} 영입 확정하기 (★6각성) ]` 제공.
  4. **영입 확정 및 안전 저장 파이프라인 (`executeChallengeSuperCardReward`)**:
     - 선택한 슈퍼 카드를 덱에 ★6각성(`awakening: 6`, `awakeLevel: 6`)으로 지급.
     - `localStorage.setItem('fc_star_player_deck')`, `renderDeck()`, `updateTotalCardCount()` 갱신.
     - 다음 시즌 10R 보스 OVR 스케일링 계산 및 시즌/스테이지 갱신 (`challengeSeason += 1`, `challengeStage = 1`).
     - `saveChallengeState()` 및 `saveUserProgress(true)` 호출로 Firestore 클라우드 즉시 영구 백업.
     - 영입된 선수의 이름과 스탯이 정확히 반영된 최종 우승 세레머니 모달(`showChallengeVictoryModal`)로 자연스럽게 연결.
* **버전 및 배포**:
  - `js/update_data.js`: `v3.3.0` 정식 릴리즈 노트 등록.
  - `index.html`: `js/friendly.js?v=3.8`, `js/update_data.js?v=2.76` 갱신.
  - `sw.js`: 서비스 워커 캐시 버전 `'fc-star-v320'` 배포.

---

### ⚡ 122) 신규 슈퍼(SUPER) 등급 'S기성용' 선수 카드 신설 및 동적 연동 (2026-09-10)
* **개발 배경 및 기획 내용**:
  - 오버롤 94의 최상위 스펙과 컴퓨터 같은 초정밀 롱패스(PAS 95), 강력한 중거리 슈팅(SHO 89) 및 완성형 피지컬을 겸비한 신규 슈퍼(SUPER) 등급 선수 카드 **'S기성용'(`super_ki_sung_yueng`)** 신설 및 전용 리소스 등록.
* **주요 변경 사항**:
  1. **선수 카드 데이터베이스 신규 등록 (`player_data.js`)**:
     - ID: `super_ki_sung_yueng`
     - 이름: `S기성용`, 포지션: `CM`, 레이팅: **`OVR 94`**, 클럽: `KOREA`, 국적: `South Korea`
     - 등급: **`super`** (일반 팩 뽑기에서 자동 제외 및 오로라 네온 쉬머/홀로그램 전용 연출 적용)
     - **6대 세부 능력치**:
       - **PAC: 80**
       - **SHO: 89** (대포알 중거리 슈팅력)
       - **PAS: 95** (대지를 가르는 초정밀 택배 롱패스 및 세트피스)
       - **DRI: 90** (유려한 탈압박과 볼 키핑)
       - **DEF: 84** (안정적인 중원 수비 조율 및 인터셉트)
       - **PHY: 87** (탄탄한 피지컬 경합력)
     - 이미지: `player2/슈퍼 기성용.webp`
     - 전용 테마: Primary `#14002e`, Secondary `#ff007f`, Glow `#00f2fe`
  2. **도전모드 시즌 2 우승 보상 슈퍼카드 선택지 자동 편입 (`js/friendly.js`)**:
     - 앞서 구현된 동적 슈퍼카드 수집 엔진(`getAllSuperCards`)에 의해 별도의 코드 수정 없이 도전모드 시즌 2 우승 모달에 S메시, S음바페와 함께 나란히 자동 배치.
  3. **데이터베이스 동기화 (`선수데이터.csv`, `선수데이터2.csv`)**:
     - 스프레드시트 호환 CSV 데이터베이스에 `super_ki_sung_yueng` 행 완전 동기화.
  4. **PWA 캐시 및 브라우저 즉시 갱신 (`index.html`, `sw.js`, `js/update_data.js`)**:
     - `index.html`: `player_data.js?v=1.56`, `js/update_data.js?v=2.77` 갱신.
     - `sw.js`: 서비스 워커 캐시 버전 `'fc-star-v321'` 판올림.

---

### 🌟 123) 감보아(Gamboa) 스페셜(Special) 등급 승격 및 OVR 85 (DEF 88) 상향 조정 (2026-09-10)
* **개발 배경 및 기획 내용**:
  - 전북 현대의 포르투갈 출신 핵심 중앙 미드필더 감보아(`gamboa`) 선수를 일반(normal) 등급에서 **스페셜(special)** 등급으로 승격하고, 수비력(DEF 88)을 강화하여 레이팅을 **`OVR 85`**로 상향 조정.
* **주요 변경 사항**:
  1. **선수 카드 데이터베이스 갱신 (`player_data.js`)**:
     - ID: `gamboa`
     - 이름: `감보아`, 포지션: `CM`, 레이팅: **`OVR 85`** (기존 78에서 +7 상향)
     - 등급: **`special`** (스페셜 등급 전용 홀로그램 배지 및 테두리 연출 적용)
     - 전용 테마: Primary `#005a3c`, Secondary `#ffd700`, Glow `#00ff87`
     - **6대 세부 능력치 전면 재설정**:
       - **PAC: 78** (기존 72 ➔ +6)
       - **SHO: 71** (기존 65 ➔ +6)
       - **PAS: 85** (기존 75 ➔ +10, 날카로운 킬패스와 빌드업 조율)
       - **DRI: 84** (기존 74 ➔ +10, 안정적인 탈압박과 볼 간수)
       - **DEF: 88** (기존 78 ➔ +10, 강력한 중원 1차 저지선 및 커팅력)
       - **PHY: 80**
  2. **데이터베이스 동기화 (`선수데이터.csv`, `선수데이터2.csv`)**:
     - 스프레드시트 호환 CSV 데이터베이스에 `gamboa` 행 완전 동기화.
  3. **PWA 캐시 및 브라우저 즉시 갱신 (`index.html`, `sw.js`)**:
     - `index.html`: `player_data.js?v=1.58` 갱신.
     - `sw.js`: 서비스 워커 캐시 버전 `'fc-star-v323'` 판올림.

---

### 🛡️ 124) 김민재(Kim Min-jae) 오버롤(OVR 88) 및 속도(PAC 87) 상향 조정 (2026-09-10)
* **개발 배경 및 기획 내용**:
  - 대한민국 및 바이에른 뮌헨의 월드클래스 센터백 김민재(`kim_min_jae`) 선수의 폭발적인 주력과 완벽한 수비 커버력을 반영하여 속도(PAC) 능력치를 87로 상향하고 종합 레이팅을 **`OVR 88`**로 상향 조정.
* **주요 변경 사항**:
  1. **선수 카드 데이터베이스 갱신 (`player_data.js`)**:
     - ID: `kim_min_jae`
     - **OVR (레이팅)**: 기존 87 ➔ **`88`** (+1 상향)
     - **PAC (속도)**: 기존 85 ➔ **`87`** (+2 상향)
     - 기타 세부 스탯: SHO 57, PAS 80, DRI 72, DEF 88, PHY 87 유지
  2. **데이터베이스 동기화 (`선수데이터.csv`, `선수데이터2.csv`)**:
     - 스프레드시트 호환 CSV 데이터베이스에 `kim_min_jae` OVR 88 및 PAC 87 행 완전 동기화.
  3. **PWA 캐시 및 브라우저 즉시 갱신 (`index.html`, `sw.js`)**:
     - `index.html`: `player_data.js?v=1.60` 갱신.
     - `sw.js`: 서비스 워커 캐시 버전 `'fc-star-v325'` 판올림.

---

### 🌟 125) 카가와 신지(Shinji Kagawa) 전설(Legend) 등급 OVR 90 신규 선수 카드 추가 (2026-09-12)
* **개발 배경 및 기획 내용**:
  - 분데스리가 2연패와 맨체스터 유나이티드 우승을 이끈 아시아 축구 역사상 최고의 공격형 미드필더 카가와 신지(`shinji_kagawa`) 선수를 전설(legend) 등급, 종합 레이팅 **`OVR 90`** 카드로 신규 추가.
* **주요 변경 사항**:
  1. **선수 카드 데이터베이스 갱신 (`player_data.js`)**:
     - ID: `shinji_kagawa`
     - 이름: `카가와 신지`, 포지션: `CM`, 레이팅: **`OVR 90`**
     - 등급: **`legend`** (전설 등급 전용 골드 홀로그램 및 1% 독립 확률 가챠 풀 편입)
     - 국적: `Japan` (`https://flagcdn.com/w40/jp.png`), 클럽: `DORTMUND`
     - 이미지: `player2/카가와 신지.png`
     - 전용 테마: Primary `#000000`, Secondary `#c39e5c`, Glow `#ffd700`
     - **6대 세부 능력치**:
       - **PAC: 85** (민첩한 기동력과 순발력)
       - **SHO: 86** (날카로운 박스 침투 및 슈팅 결정력)
       - **PAS: 91** (창의적인 킬패스와 원터치 연계)
       - **DRI: 92** (유려한 탈압박과 환상적인 볼 컨트롤)
       - **DEF: 74** (안정적인 전방 압박 및 중원 가담)
       - **PHY: 70**
  2. **데이터베이스 동기화 (`선수데이터.csv`)**:
     - 스프레드시트 호환 CSV 데이터베이스에 `shinji_kagawa` 행 완전 동기화.
  3. **PWA 캐시 및 브라우저 즉시 갱신 (`index.html`, `sw.js`)**:
     - `index.html`: `player_data.js?v=1.62` 갱신.
     - `sw.js`: 서비스 워커 캐시 버전 `'fc-star-v327'` 판올림.

---

### 🌟 126) 박주호(Park Joo-ho) 전설(Legend) 등급 레프트백(LB) OVR 89 신규 선수 카드 추가 (2026-09-12)
* **개발 배경 및 기획 내용**:
  - 유럽 명문 FC 바젤, 마인츠, 보루시아 도르트문트와 대한민국 축구 국가대표팀을 빛낸 최고의 레프트백이자 멀티플레이어 박주호(`park_joo_ho`) 선수를 전설(legend) 등급, 종합 레이팅 **`OVR 89`**, 포지션 **`LB`** 카드로 신규 추가.
* **주요 변경 사항**:
  1. **선수 카드 데이터베이스 갱신 (`player_data.js`)**:
     - ID: `park_joo_ho`
     - 이름: `박주호`, 포지션: **`LB`** (레프트백), 레이팅: **`OVR 89`**
     - 등급: **`legend`** (전설 등급 전용 골드 홀로그램 및 1% 독립 확률 가챠 풀 편입)
     - 국적: `South Korea` (`https://flagcdn.com/w40/kr.png`), 클럽: `DORTMUND`
     - 이미지: `player2/박주호.png`
     - 전용 테마: Primary `#000000`, Secondary `#c39e5c`, Glow `#ffd700`
     - **6대 세부 능력치**:
       - **PAC: 86** (안정적이고 빠른 기동력과 오버래핑 주력)
       - **SHO: 70** (정확한 슈팅 지원)
       - **PAS: 87** (정교한 왼발 킥, 날카로운 크로스 및 빌드업 패스)
       - **DRI: 85** (유려한 볼 키핑과 안정적인 탈압박)
       - **DEF: 88** (지능적인 수비 위치 선정, 빈틈없는 대인 마크 및 인터셉트)
       - **PHY: 84** (지치지 않는 왕성한 활동량과 체력)
  2. **데이터베이스 동기화 (`선수데이터.csv`)**:
     - 스프레드시트 호환 CSV 데이터베이스에 `park_joo_ho` 행 완전 동기화.
  3. **PWA 캐시 및 브라우저 즉시 갱신 (`index.html`, `sw.js`)**:
     - `index.html`: `player_data.js?v=1.63` 갱신.
     - `sw.js`: 서비스 워커 캐시 버전 `'fc-star-v328'` 판올림.

---

### 📖 127) 영어 단어 퀴즈 상시 4지선다형 객관식 출제 모드 전환 (2026-09-12)
* **개발 배경 및 기획 내용**:
  - 단어 퀴즈 진행 시 요일 및 스케줄 상태와 무관하게 학습자가 직관적이고 쾌적하게 문제를 풀 수 있도록 **모든 단어 퀴즈를 항상 4지선다형 객관식 모드로 출제**하도록 변경.
* **주요 변경 사항**:
  1. **퀴즈 렌더링 엔진 로직 수정 (`quiz.js`)**:
     - `renderQuizCurrent()` 내부 모드 스위칭 조건(`isMultipleChoice`)을 상시 `true`로 설정.
     - 모든 회차에서 4지선다형 객관식 보기 생성기(`generateQuizChoices`)가 호출되도록 통일.
  2. **에이전트 마스터 가이드 동기화 (`.agents/agent.md`)**:
     - 단어 퀴즈 핵심 로직 항목에 "상시 4지선다형 객관식 출제" 규칙 갱신.
  3. **PWA 캐시 및 브라우저 즉시 갱신 (`index.html`, `sw.js`)**:
     - `index.html`: `quiz.js?v=1.3` 갱신.
     - `sw.js`: 서비스 워커 캐시 버전 `'fc-star-v329'` 판올림.

---

### 🎁 128) 레벨 10 상승 보상 체계 개편: 일괄 전설 카드 1장 지급 (올보유 시 10 FP) (2026-09-12)
* **개발 배경 및 기획 내용**:
  - 기존 레벨별 고정 선수 지급 및 150레벨 이후 5 FP 지급 체계를 전면 개편하여, 레벨 10이 오를 때마다(`level % 10 === 0`) 미보유 **전설(Legend) 카드 중 1장**을 일괄 지급하고, 모든 전설 카드를 보유 중인 경우 **10 FP(포인트)**를 지급하도록 통일.
* **주요 변경 사항**:
  1. **레벨업 보상 엔진 전면 개편 (`js/auth.js`)**:
     - `checkLevelUpRewards(level)` 로직을 개선하여 `CARDS_DATABASE` 내 전설 등급(`rarity === 'legend'`) 카드를 자동 필터링.
     - 미보유 전설 카드 목록(`unownedLegends`) 중 무작위 1장을 선별하여 덱에 지급.
     - 모든 전설 카드를 보유 중일 경우(`unownedLegends.length === 0`) **10 FP** 보너스 즉시 지급.
     - 레벨 2 목표 달성 안내 팝업 문구 및 10단위 축하 모달 텍스트 일괄 갱신.
  2. **UI 및 안내 모달 텍스트 최신화 (`index.html`)**:
     - 레벨 보상 안내 모달 문구를 "레벨 10마다 전설 카드 1장(모두 보유 시 10 FP)이 제공됩니다."로 갱신.
     - `js/auth.js?v=2.68` 스크립트 버전 상향.
  3. **에이전트 마스터 가이드 동기화 (`.agents/agent.md`)**:
     - 레벨업 보상 체계 규칙 갱신.
  4. **PWA 캐시 및 브라우저 즉시 갱신 (`sw.js`)**:
     - 서비스 워커 캐시 버전 `'fc-star-v330'` 판올림.

---

### 🗑️ 129) 이승우(Lee Seung-woo) 노말(Normal) 등급 카드 삭제 (2026-09-12)
* **개발 배경 및 기획 내용**:
  - 카드 풀 정리 및 스페셜 등급(`lee_seung_woo_kr`) 일원화를 위해 기존 이승우 일반 노말 등급(`lee_seung_woo`, OVR 82) 카드를 데이터베이스에서 삭제.
* **주요 변경 사항**:
  1. **선수 카드 데이터베이스 갱신 (`player_data.js`)**:
     - `CARDS_DATABASE`에서 `lee_seung_woo` 노말 카드 객체 삭제 (국가대표 스페셜 등급 `lee_seung_woo_kr`은 유지).
  2. **데이터베이스 동기화 (`선수데이터.csv`)**:
     - 스프레드시트 호환 CSV 데이터베이스에서 `lee_seung_woo` 행 완전 제거 동기화.
  3. **PWA 캐시 및 브라우저 즉시 갱신 (`index.html`, `sw.js`)**:
     - `index.html`: `player_data.js?v=1.64` 갱신.
     - `sw.js`: 서비스 워커 캐시 버전 `'fc-star-v331'` 판올림.

---

### 🌟 130) 이승우(Lee Seung-woo) 포지션 CAM 변경 및 능력치 OVR 88 대폭 상향 (2026-09-12)
* **개발 배경 및 기획 내용**:
  - 대한민국 국가대표 이승우(`lee_seung_woo_kr`) 선수의 플레이메이킹과 득점력을 극대화하기 위해 포지션을 **`CAM` (공격형 미드필더)**으로 전환하고, 레이팅을 **`OVR 88`**로 대폭 상향 조정.
* **주요 변경 사항**:
  1. **선수 카드 데이터베이스 갱신 (`player_data.js`)**:
     - ID: `lee_seung_woo_kr`
     - 이름: `이승우`, 포지션: **`CAM`** (기존 LW에서 변경), 레이팅: **`OVR 88`** (기존 86에서 +2 상향)
     - **6대 세부 능력치 전면 재설정**:
       - **PAC: 90**
       - **SHO: 90** (기존 84 ➔ +6, 날카로운 결정력과 중거리 슈팅)
       - **PAS: 88** (기존 83 ➔ +5, 정교한 킬패스와 찬스 메이킹)
       - **DRI: 90** (기존 88 ➔ +2, 유려한 탈압박과 환상적인 볼 컨트롤)
       - **DEF: 60** (기존 40 ➔ +20, 적극적인 전방 압박 능력 보강)
       - **PHY: 68**
  2. **데이터베이스 동기화 (`선수데이터.csv`)**:
     - 스프레드시트 호환 CSV 데이터베이스에 `lee_seung_woo_kr` CAM/OVR 88 행 완전 동기화.
  3. **PWA 캐시 및 브라우저 즉시 갱신 (`index.html`, `sw.js`)**:
     - `index.html`: `player_data.js?v=1.65` 갱신.
     - `sw.js`: 서비스 워커 캐시 버전 `'fc-star-v332'` 판올림.

---

### 🌟 131) 이강인(Lee Kang-in) 포지션 CAM 변경 및 능력치 OVR 89 상향 / 슈팅 90, 수비 68 세부 조정 (2026-09-12)
* **개발 배경 및 기획 내용**:
  - 파리 생제르맹(PSG)과 국가대표팀의 핵심 플레이메이커 이강인(`lee_kang_in`) 선수의 포지션을 **`CAM` (공격형 미드필더)**으로 변경하고, 월드클래스 폼과 강력한 킥력/활동량을 반영하여 레이팅 **`OVR 89`**, **`SHO: 90`**, **`DEF: 68`**로 상향 조정.
* **주요 변경 사항**:
  1. **선수 카드 데이터베이스 갱신 (`player_data.js`)**:
     - ID: `lee_kang_in`
     - 이름: `이강인`, 포지션: **`CAM`** (기존 RW에서 변경), 레이팅: **`OVR 89`** (기존 86에서 +3 상향)
     - **6대 세부 능력치 확정**:
       - **PAC: 85** (기존 83 ➔ +2)
       - **SHO: 90** (기존 82 ➔ +8, 강력하고 정교한 왼발 슈팅)
       - **PAS: 92** (기존 89 ➔ +3, 정교한 킬패스와 택배 크로스)
       - **DRI: 92** (기존 89 ➔ +3, 완벽한 탈압박과 환상적인 볼 컨트롤)
       - **DEF: 68** (기존 45 ➔ +23, 적극적인 전방 압박 및 볼 탈환)
       - **PHY: 71** (기존 68 ➔ +3)
  2. **데이터베이스 동기화 (`선수데이터.csv`)**:
     - 스프레드시트 호환 CSV 데이터베이스에 `lee_kang_in` CAM/OVR 89 (SHO 90, DEF 68) 행 완전 동기화.
  3. **PWA 캐시 및 브라우저 즉시 갱신 (`index.html`, `sw.js`)**:
     - `index.html`: `player_data.js?v=1.67` 갱신.
     - `sw.js`: 서비스 워커 캐시 버전 `'fc-star-v334'` 판올림.

---

### ⚡ 132) 이승우(Lee Seung-woo) 속도(PAC) 능력치 87 세부 조정 (2026-09-12)
* **개발 배경 및 기획 내용**:
  - 대한민국 국가대표 공격형 미드필더 이승우(`lee_seung_woo_kr`, OVR 88) 선수의 속도(페이스) 스탯을 **`PAC: 87`**로 밸런스 조정.
* **주요 변경 사항**:
  1. **선수 카드 데이터베이스 갱신 (`player_data.js`)**:
     - ID: `lee_seung_woo_kr`
     - **PAC: 87** (기존 90 ➔ 87 조정)
     - 최종 스탯: `PAC: 87 / SHO: 90 / PAS: 88 / DRI: 90 / DEF: 60 / PHY: 68`
  2. **데이터베이스 동기화 (`선수데이터.csv`)**:
     - 스프레드시트 호환 CSV 데이터베이스에 `lee_seung_woo_kr` PAC 87 행 완전 동기화.
  3. **PWA 캐시 및 브라우저 즉시 갱신 (`index.html`, `sw.js`)**:
     - `index.html`: `player_data.js?v=1.68` 갱신.
     - `sw.js`: 서비스 워커 캐시 버전 `'fc-star-v335'` 판올림.

---

### 🔥 133) 도전모드(Challenge Mode) 당일 유료 재도전(5 FP) 시 찬스 확률 +5% 보너스 부여 (2026-09-12)
* **개발 배경 및 기획 내용**:
  - 도전모드에서 5 FP를 소모하여 진행하는 당일 1회 유료 재도전(`isRetry === true`) 시, 플레이어의 재도전 성공률을 높이고 도전의 재미를 강화하기 위해 **아군 공격 찬스 확률(`playerAttackProb`)에 `+5% (+0.05)` 보너스**를 부여.
* **주요 변경 사항**:
  1. **도전모드 시뮬레이션 엔진 갱신 (`js/friendly.js`)**:
     - `startChallengeMatchSimulation(isRetry)` 내 공격 찬스 확률 산출 공식에 `retryBonus = isRetry ? 0.05 : 0` 추가 반영.
     - 경기 시작 전 전술 분석 코멘터리에 유료 재도전 투지 보너스(`[유료 재도전 투지 보너스] 찬스 확률 +5% 추가 보너스`) 실시간 안내 문구 출력.
     - 5 FP 재도전 버튼 라벨(`5P 소모하고 재도전 (찬스 +5%🔥 / 현재: N FP)`) 및 실행 Toast 안내 문구 직관화.
  2. **PWA 캐시 및 브라우저 즉시 갱신 (`index.html`, `sw.js`)**:
     - `index.html`: `js/friendly.js?v=3.9` 갱신.
     - `sw.js`: 서비스 워커 캐시 버전 `'fc-star-v336'` 판올림.

---

### 🇯🇵 134) 신규 리그(J1리그) 도입 기획 및 플러그인 방식 아키텍처 설계/백업 (2026-09-12)
* **개발 배경 및 기획 내용**:
  - K리그1 및 프리미어리그(EPL)에 이어 신규 리그인 **J1리그(일본 프로축구)** 도입을 위한 전체 코드베이스 전수 조사 및 안전한 아키텍처 설계 수립.
  - 과거 EPL 추가 시 발생했던 기존 데이터 혼선 및 덮어쓰기 문제의 원인 3곳(`league.js` 2개 리그 한정 백업 로직, `auth.js` 세이브/로드 시 리그 ID 강제 리셋 등)을 분석하고, 완전한 독립형 플러그인 방식(Option A) 채택.
* **주요 기획 및 설계 내용**:
  1. **플레이어 기본 구단 및 라인업 확정**:
     - 유저 소속 기본 팀: **FC 도쿄 (`tokyo`)** (기본 OVR 70) / 엠블럼: `img/mark_tokyo.png`
     - 12개 참여 구단: FC 도쿄, 비셀 고베, 산프레체 히로시마, 마치다 젤비아, 가시마 앤틀러스, 감바 오사카, 요코하마 FM, 우라와 레즈, 세레소 오사카, 도쿄 베르디, 가와사키 프론탈레, 나고야 그램퍼스.
  2. **데이터 완전 격리 체계 수립**:
     - `other_teams_data_jleague.js` 독립 파일 생성 (33라운드 대진표, FA컵 16팀, 득점 시뮬레이션 선수 프리셋 등).
     - 모든 리그/컵/ACL 진행 상태를 `_jleague` 고유 suffix 키로 분리하여 기존 K리그 및 EPL 데이터와의 100% 비간섭 보장.
  3. **구현 계획서 백업 파일 생성**:
     - 프로젝트 루트에 상세 설계 및 변경 지점을 망라한 `J리그_추가_구현_계획서.md` 백업 완료.

---

### ⚽ 135) J1리그 정식 도입 및 멀티 리그 엔진/컵/아챔/클라우드 동기화 100% 구현 (2026-09-12)
* **개발 배경 및 기획 내용**:
  - K리그1, 프리미어리그에 이은 3번째 공식 리그 **J1리그 (일본 프로축구)**를 완전한 독립형 플러그인 방식으로 성공적 구현.
  - 플레이어 팀: **FC 도쿄 (`tokyo`)**, OVR 70 스타트.
  - 12개 J1리그 구단 라인업 및 33라운드 홈/원정 대진표, 16개 구단 단판 토너먼트인 **FA 컵**, **AFC 챔피언스리그(ACL)** 연동 및 명예의 전당 트로피 룸 완비.
* **주요 구현 파일 및 세부 사항**:
  1. **독립 프리셋 파일 신규 생성 (`other_teams_data_jleague.js`)**:
     - `J_LEAGUE_TEAMS_PRESET`: FC 도쿄(70), 비셀 고베(81), 히로시마(80), 마치다(79), 가시마(78), 감바 오사카(77), 요코하마 FM(77), 우라와(76), 세레소(75), 도쿄 베르디(74), 가와사키(73), 나고야(72) 등 12개 구단.
     - `CUP_TEAMS_PRESET_JLEAGUE`: FA컵 16팀 (J1 12팀 + 시미즈, 이와타, 치바, 야마가타 4팀).
     - `OTHER_TEAMS_PLAYERS_PRESET_JLEAGUE`: 오사코, 무토, 피에로스, 에릭, 스즈키 유마, 우사미, 안데르손 로페스 등 주요 선수 득점 시뮬레이터 연동.
     - `J_LEAGUE_FIXTURES`: 33라운드 홈/원정 대진표.
     - `J_LEAGUE_TEAM_FORMATIONS`: 구단별 기본 전술 포메이션.
  2. **리그 및 명예의 전당 엔진 갱신 (`js/league.js`)**:
     - `LEAGUE_CONFIGS.jleague` 등록 (`userTeamId: 'tokyo'`, `userTeamName: 'FC 도쿄'`).
     - `checkAndMigrateLeagueTeams()`의 하드코딩 2-way 백업 로직을 `Object.keys(LEAGUE_CONFIGS)` 기반 다중 리그 동적 탐색 백업으로 개선.
     - getTeamEmblemPath()에 J1리그 및 FA컵 16개 구단 엠블럼 매핑 및 img/ 폴더 내 고화질 투명 PNG 엠블럼 16종(mark_tokyo.png, mark_kobe.png 등 200x200 RGBA) 정규화 제작 배치 완료.
     - `openLeagueTransferModal()`에 3-way 리그 상태 스타일 동기화 함수화 적용.
     - 명예의 전당 트로피 룸(J1리그, FA 컵, 아챔) 및 시즌 카드 렌더링 분기 추가.
  3. **컵대회 및 챔피언스리그 엔진 갱신 (`js/cup.js`, `js/acl.js`)**:
     - `js/cup.js`: 활성 리그가 `jleague`일 때 "FA 컵", FC 도쿄, J리그 팀/선수 프리셋 자동 반환.
     - `js/acl.js`: J리그 진행 시에도 자국 리그 상위 2개 팀 선발 및 AFC 챔피언스리그 16강 동아시아 브라켓 자동 매칭.
  4. **클라우드 세이브/로드 및 로컬 격리 갱신 (`js/auth.js`, `js/state.js`)**:
     - `saveAllToLocalStorage()`, `uploadProgress()`, `loadUserProgressFromCloud()`에서 `jleague`를 1급 유효 리그로 완전 수용.
     - `leagueTeamsJLeague`, `leagueRoundJLeague`, `leaguePlayerStatsJLeague`, `cupStateJLeague`, `aclStateJLeague` 등 `_jleague` 고유 키로 100% 데이터 독립 격리.
  5. **UI 모달, 탭바 및 PWA 캐시 갱신 (`index.html`, `sw.js`, `js/update_data.js`)**:
     - 감독 이적 모달에 🇯🇵 J1리그 부임 카드 추가.
     - 명예의 전당 리그 탭 바에 J1리그 탭 추가.
     - `other_teams_data_jleague.js?v=1.0` 스크립트 로드 및 `sw.js` 캐시 버전 `fc-star-v337` 판올림.
     - `js/update_data.js`에 v3.4.0 릴리즈 노트 등록.

---

### 🏆 136) J1리그 시스템 안정화 및 컵/챔스 명칭 통일, UI/포메이션/엠블럼 버그 수정 & 이적 가드 연동 (2026-09-12)
* **대회 명칭 일괄 통일**:
  - 사용자 피드백을 반영하여 전 리그에서 컵대회 명칭을 **"FA컵"**, 챔피언스리그 명칭을 **"챔스"**로 직관적 일괄 통일 (`app.js`, `index.html`, `js/cup.js`, `js/acl.js`, `js/league.js`, `js/achievements.js`).
* **J리그 챔스(ACL) 탭 팀명 및 데이터 동기화 버그 수정**:
  - J리그 진행 시 챔스 탭에서 유저 팀명이 '전북 현대'로 고정 노출되던 스토리지 키 매핑 누락(`fc_star_current_league`) 및 렌더링 헬퍼 동기화 버그 완벽 수정.
* **상대팀 포메이션 기본값(4-4-2) 고정 버그 수정**:
  - 전역 포메이션 설정 객체(`TEAM_FORMATIONS_PRESET`)에 J1리그 12개 구단 및 FA컵 참가 4개 구단 고유 포메이션(`4-2-3-1`, `4-3-3`, `3-4-3`, `4-4-2` 등) 등록 및 `other_teams_data_jleague.js`와의 자동 병합(`Object.assign`) 연동 완료.
* **상단 탑바(Header) 로고 엠블럼 동적 갱신**:
  - `app.js`의 `updateAppLogo()` 함수를 `LEAGUE_CONFIGS[currentLeagueId]` 기반으로 개선하여, J1리그 활성화 시 헤더 탑바에 **FC 도쿄 엠블럼(`img/mark_tokyo.png`)**이 실시간 정상 노출되도록 조치.
* **감독 이적 모달 J리그 부임 임시 차단 가드 연동**:
  - `js/league.js`의 `confirmLeagueTransfer()`, `transferToLeague()`에서 J1리그 이적 시도 시 **`alert("아직 준비중입니다.");`** 팝업을 발생시키고 진입을 안전하게 차단.
  - 감독 이적 모달의 J1리그 버튼을 `준비 중 🔒` 상태로 시각적 안내.
* **개발자 계정(`ooks12`) Firestore 비밀번호 갱신**:
  - `fc_star_users/ooks12` 문서의 비밀번호를 `1206`에서 `1`로 성공적 갱신 완료.
* **PWA 캐시 버전 최종 판올림**:
  - `sw.js` (최신 캐시 버전 **`fc-star-v341`**), `index.html` 스크립트 버전 동기화 완료.

---

### 🛡️ 137) 챔피언스리그(ACL) 해외 참가팀 엠블럼 매핑 및 Fallback 전북 현대 고정 버그 전면 해결 (2026-09-12)
* **버그 원인 분석**:
  - `getTeamEmblemPath(teamId)` 함수에서 미등록 ID에 대해 일괄 `mapping[teamId] || "img/mark_jb.svg"`(전북 현대)를 fallback으로 반환하던 취약성 존재.
  - ACL(아시아 챔피언스리그) 해외 참가 구단 ID(`vissel_kobe`, `yokohama_marinos`, `kawasaki_frontale`, `ulsan_hd`, `jeonbuk_hyundai`, `pohang_steelers`)가 엠블럼 매핑에 누락되어 모든 해외 상대팀이 전북 현대 엠블럼으로 노출되는 현상 발생.
* **조치 사항**:
  1. `getTeamEmblemPath()`에 ACL 일본/한국 구단 별칭 ID 매핑(`vissel_kobe`, `yokohama_marinos`, `kawasaki_frontale` 등)을 추가하고, 미등록 시 전북 현대 강제 반환 대신 빈 문자열(`""`)을 반환하도록 수정.
  2. `js/acl.js`의 `getAclTeamEmblemHtml()`을 개선하여, 엠블럼 이미지가 없는 구단(서아시아 8팀, 태국/중국 등)은 구단 고유 테마 컬러가 적용된 멋진 **방패 뱃지 아이콘(`fa-shield-halved`)**으로 품격 있게 렌더링되도록 수정.
  3. `sw.js` (캐시 버전 **`fc-star-v342`**) 및 `index.html` 스크립트 버전 동기화 완료.

---

### ⚖️ 138) 챔피언스리그(ACL) 연장전 스코어 undefined 및 원정 승부차기 승패 판정 역전 버그 완벽 수정 (2026-09-12)
* **버그 원인 분석**:
  1. **연장전 스코어 undefined 오류**: `simulateExtraTimeEngine()`이 반환하는 프로퍼티명은 `score1`, `score2`이나, `runActualAclExtraTime()`에서 존재하지 않는 `etResult.finalScore1`을 참조하여 스코어가 `undefined : undefined`로 전달됨.
  2. **원정 경기 시 승부차기(PK) 승패 역전 오류**: `playerMatch`의 홈/원정(`team1`/`team2`) 슬롯과 무관하게 `runActualAclPenaltyShootout()`에서 `isHome === false`일 때 플레이어 점수(`pkScore2`)를 `pkScore1` 자리에 대입하여 `finalizeAclMatch()`로 전달함에 따라, 플레이어가 PK를 이겼음에도 반대편 구단(team1)이 승리한 것으로 오판정되어 탈락 처리되던 심각한 버그 발생.
* **조치 사항**:
  1. `runActualAclExtraTime()`에서 `etResult.score1`, `etResult.score2`를 정규 참조하여 실시간 스코어 및 매치 완료 스코어가 정확한 정수(예: `1 : 1`)로 온전히 기록되도록 수정.
  2. `runActualAclPenaltyShootout()`에서 `pkData`를 `playerMatch.team1`/`team2` 순서에 엄격히 맞추고, `finalizeAclMatch()`에 `pkResult.pkScore1`, `pkResult.pkScore2`를 1:1로 정직하게 전달하여 홈/원정 여부와 상관없이 PK 승리팀이 100% 정상 진출하도록 정밀 수정.
  3. `sw.js` (캐시 버전 **`fc-star-v343`**) 및 `index.html` 내 `js/acl.js?v=3.4` 판올림 동기화 완료.

---

### 🏆 139) FA컵(코리아컵/FA Cup) 연장전 및 승부차기 전수 점검 및 팀 데이터 매핑 정규화 (2026-09-12)
* **점검 결과**:
  - `js/cup.js`는 `etResult.score1/score2` 및 `pkResult.pkScore1/pkScore2`를 그대로 인자로 넘겨 정상 판정되고 있었으나, `etData`와 `pkData`에서 삼항 연산자로 팀명을 조건부 주입하던 부분을 `playerMatch.team1`/`team2`에 1:1로 엄격히 맞추도록 표준화 리팩토링 진행.
  - 이를 통해 모든 토너먼트 모드(챔스 및 FA컵)에서 홈/원정 구분 없이 100% 견고하고 일관된 연장전/승부차기 시뮬레이션 동작을 보장.
* **조치 사항**:
  1. `js/cup.js`의 `runActualCupExtraTime()`, `runActualCupPenaltyShootout()` 내 `etData`/`pkData` 정의 표준화.
  2. `sw.js` (캐시 버전 **`fc-star-v344`**) 및 `index.html` 내 `js/cup.js?v=3.1` 판올림 동기화 완료.

140. **업데이트 기록(Release Notes) v3.4.0 임시 비공개 및 최신 버전 v3.3.0 롤백 (2026.09.12 - v345)**
- **작업 개요**:
  - J1리그 시스템이 현재 개발/안정화 및 준비 단계에 있으므로, 인게임 업데이트 기록(Release Notes) 모달에서 `v3.4.0 (J1리그 정식 도입)` 항목을 임시 비공개 처리하고 이전 버전인 `v3.3.0 (S기성용 & 도전모드 우승 슈퍼카드 선택권)`을 최신 업데이트(`latest: true`)로 복원.
- **수정 파일 및 변경 내역**:
  1. `js/update_data.js`: `v3.4.0` 릴리즈 로그 블록 삭제 및 `v3.3.0`을 `latest: true`로 지정.
  2. `index.html`: `js/update_data.js?v=2.78` 쿼리 버전 판올림.
  3. `sw.js` (캐시 버전 **`fc-star-v345`**)로 상향 갱신.

141. **모따(motta) 선수 데이터 상향 및 스페셜 등급 개편 (2026.09.12 - v346)**
- **작업 개요**:
  - 전북 현대 스트라이커 모따(motta) 선수를 일반(normal)에서 스페셜(special, OVR 86) 등급으로 상향 조정.
  - 탁월한 고공 헤딩 능력과 막강한 피지컬(PHY 92), 결정력(SHO 87)을 강조한 신규 선수 소개 문구 적용 및 CSV/데이터베이스 완벽 동기화.
- **수정 파일 및 변경 내역**:
  1. `player_data.js`: 모따(motta) OVR 86, 희귀도 `special`, 스탯(PAC 77, SHO 87, PAS 80, DRI 77, DEF 55, PHY 92) 및 헤딩 특화 소개 문구 반영.
  2. `선수데이터.csv` & `선수데이터2.csv`: 모따 데이터 동기화 업데이트.
  3. `index.html` & `sw.js`: `player_data.js?v=1.69` 및 PWA 캐시 버전 **`fc-star-v346`** 판올림.

142. **포메이션별 스트라이커(ST) 플레이스타일 최적 조합 히든 보너스(+2% 득점 확률) 및 수석코치 전술 힌트 연동 (2026.09.13 - v347)**
- **작업 개요**:
  - 포메이션별 스트라이커 설정에 따른 히든 전술 시너지 보너스를 구축하여, 조건 만족 시 득점 확률에 +2%(+0.02) 가산 적용.
  - 최적 스트라이커 플레이스타일 매칭 룰:
    - **4-3-3**: 타겟맨 (`targetman`)
    - **3-4-3**: 라인브레이커 (`linebreaker`)
    - **5-4-1**: 라인브레이커 (`linebreaker`)
    - **4-2-3-1**: 타겟맨 (`targetman`)
  - 수석코치 ooks의 전술 조언 모달에 각 포메이션별 스트라이커 전술 운용 팁 및 현재 설정의 최적 조합 달성 여부(히든 시너지 뱃지) 실시간 안내 연동.
- **수정 파일 및 변경 내역**:
  1. `js/match_algorithm.js`: 포메이션별 최적 스트라이커 조건 검증 함수 `getStrikerStyleHiddenBonus()` 신설 및 공통 슈팅 득점 확률 계산 함수 `calculatePlayerScoreProb()`에 +2% 보너스 가산 연동.
  2. `js/coach_advisor.js`: `FORMATION_STRIKER_HINTS` 전술 코멘트 사전 구축 및 수석코치 조언 모달 내 "스트라이커 전술 운용 팁" 카드 렌더링 추가.
  3. `index.html` & `sw.js`: `match_algorithm.js?v=3.0`, `coach_advisor.js?v=1.1`, PWA 캐시 버전 **`fc-star-v347`** 판올림.

143. **도전모드(Challenge Mode) 수석코치 전술 조언 실시간 연동 및 변형 포메이션 카운터 확장 (2026.09.13 - v348)**
- **작업 개요**:
  - 도전모드(Challenge Mode) 탭 진입 시 수석코치 전술 조언 모달이 상대 분석 카드의 미존재로 인해 빈 화면을 띄우던 문제를 해결.
  - 현재 도전 중인 1~10 스테이지 구단(셀틱 FC, 아약스, 벤피카, AS 로마, AT마드리드, 아스날, 뮌헨, 맨시티, PSG, 레알 마드리드)의 스테이지 번호, 구단명, 포메이션을 실시간 자동 감지하여 완벽하게 전술 브리핑 및 스트라이커 기용 팁 제공.
  - `3-4-2-1`(AS 로마), `5-3-2`(아틀레티코 마드리드) 등 10개 스테이지 명문 구단의 변형 포메이션에 대한 카운터 전술 매칭 룰 전면 확장.
- **수정 파일 및 변경 내역**:
  1. `js/coach_advisor.js`: `getActiveOpponentInfo()` 내 도전모드 상대 구단 감지 로직 개편 및 `3-4-2-1`/`5-3-2` 포메이션 카운터 분기 추가.
  2. `index.html` & `sw.js`: `coach_advisor.js?v=1.2`, PWA 캐시 버전 **`fc-star-v348`** 판올림.

144. **수석코치 조언 모달 스트라이커 팁 시너지 상태 뱃지 비노출 처리 (2026.09.13 - v349)**
- **작업 개요**:
  - 스트라이커 히든 보너스 요소의 취지에 맞추어, 수석코치 조언 모달의 스트라이커 운용 팁 카드에서 직접적인 시너지 달성 여부 뱃지(`✨ 최적 조합 적용 중...`, `🎯 설정 추천...`)를 완전히 제외.
  - 전술적 힌트 코멘트 본문만 자연스럽게 제공되도록 UI 정돈.
- **수정 파일 및 변경 내역**:
  1. `js/coach_advisor.js`: 스트라이커 팁 카드 내 `synergyBadge` 제거.
  2. `index.html` & `sw.js`: `coach_advisor.js?v=1.3`, PWA 캐시 버전 **`fc-star-v349`** 판올림.

145. **챔피언스리그(ACL/UCL) 90분 동점 시 연장전 진행 중단 및 ReferenceError 버그 완벽 수정 (2026.09.14 - v354)**
- **문제 원인**:
  - `js/acl.js`의 `runActualAclExtraTime()` 함수 내부에서 스코프 내에 정의되지 않은 `opponent.id`를 참조(`opponentTeamId: opponent.id`)하여 `ReferenceError: opponent is not defined`가 발생.
  - 정규 시간 90분 무승부 후 연장전 돌입 시 자바스크립트 예외로 인해 연장전 중계 및 경기 진행이 먹통(정지)되는 현상 발생.
  - 또한 홈/원정에 따른 `score1`/`score2` 및 `opponentTeamId` 매핑 분기가 누락되어 있던 문제 보완.
- **수정 파일 및 변경 내역**:
  1. `js/acl.js`:
     - `runActualAclExtraTime()` 내 `etData` 구성 시 `opponentTeamId: isHome ? playerMatch.team2.id : playerMatch.team1.id` 및 `score1: isHome ? score1 : score2`, `score2: isHome ? score2 : score1`로 안전하게 매핑 정규화.
     - 연장전 골 발생 시 실시간 골 사운드 재생, 스코어보드 동기화, 선수 골/도움 통계(`addAclPlayerStatRecord`) 누적 로직을 `cup.js`와 동일하게 표준화.
     - `runActualAclPenaltyShootout()` 내 `opponent` 방어 코드 및 안전 fallback 로직 적용.
  2. `index.html`: `js/acl.js?v=3.5` 캐시 버스팅 파라미터 판올림.
  3. `sw.js`: PWA 캐시 버전 **`fc-star-v354`** 갱신.

## 2026-09-14
- 요청: 프로젝트 파일 구조 파악
- 수행: 최상위 폴더, HTML 스크립트 로드 순서, JavaScript/CSS 모듈, 데이터와 자산, PWA 및 저장 계층을 확인함
- 변경 파일: `.agents/progress.md`, `.agents/log.md`
- 검증: `rg --files`, `Get-ChildItem`, `git status --short` 실행
- 최종 상태: 완료

## 2026-09-14
- 요청: 게임 중 클라우드·로컬 세이브 불일치 확인이 나타나는 문제 수정. 확인은 최초 접속 시에만 실행.
- 수행: `syncUserDataOnLogin()`의 로그인 시점 비교는 유지하고, `saveUserProgress()`가 수행하는 게임 중 자동 저장에서는 Firestore 버전 비교를 건너뛰도록 변경함.
- 변경 파일: `db.js`, `js/auth.js`, `index.html`, `sw.js`, `.agents/progress.md`, `.agents/log.md`
- 검증: `node --check db.js`, `node --check js/auth.js`, `git diff --check` 통과.
- 최종 상태: 완료

## 2026-09-14
- 요청: 최상위 `log.md`를 `.agents/log.md`로 병합·이동
- 수행: 기존 개발 로그와 `.agents` 작업 기록을 모두 보존하여 `.agents/log.md`에 통합함
- 변경 파일: `.agents/log.md` (최상위 `log.md`에서 이동)
- 검증: 통합 파일 존재·크기 확인, 최상위 원본 및 임시 파일 부재 확인
- 최종 상태: 완료

## 2026-09-14 — 최초 로그인 네트워크 실패 후 업로드 가능성 검토
- 요청: 네트워크 문제로 로컬 데이터를 먼저 불러온 경우 그대로 클라우드에 저장될 가능성 코드 확인
- 수행: 서버 조회 실패 → Firestore 캐시 fallback → 출처 정보 유실 → 동기화 완료 표시 → 버전 확인 없이 저장 경로 확인
- 변경 파일: `.agents/progress.md`, `.agents/log.md` (게임 코드 수정 없음)
- 검증: 실제 `db.js`를 Node VM과 모의 Firestore에서 실행. 캐시 10포인트가 서버 99포인트를 덮어쓰는 상황 재현. 실제 클라우드 변경 없음.
- 최종 상태: 검토 완료. 서버 조회 성공 또는 명시적 세이브 선택 전 업로드 차단 필요.

## 2026-09-14 14:58:51 — 캐시 접속의 클라우드 덮어쓰기 방지
- 요청: 네트워크 실패 시 로컬 데이터가 그대로 클라우드에 저장될 가능성을 반영해 코드 수정
- 수행: Firestore 캐시·미확정 쓰기 출처를 로그인 결과의 비저장 속성으로 전달. 서버 확인 및 최초 선택 완료 전 계정별 저장 차단. 캐시 접속은 기존 로컬 진행 유지. 15초 재시도 및 online 이벤트에서 서버 전용 조회 후 최초 세이브 선택. 완료 후 재검사 중단. 로그아웃·계정 변경 및 예약 저장 안전 조건 추가. 회원가입도 서버의 계정 부재 확인 후 생성.
- 변경 파일: `db.js`, `js/auth.js`, `index.html`, `sw.js`, `scratch/verify_initial_cloud_sync.cjs`, `.agents/progress.md`, `.agents/log.md`
- 검증: 실제 db.js·state.js·auth.js를 Node VM 및 모의 Firestore에서 실행. 캐시 접속 저장 차단, 재시도 캐시 차단, 복구 후 선택 대기, 로컬·클라우드 양쪽 선택, 정상 로그인, 선택 후 반복 검사 없음, 계정 전환·예약 저장 차단, 미확정 쓰기 및 신규 오프라인 게스트 처리 통과. node --check 및 git diff --check 통과. 실제 클라우드 변경 없음.
- 최종 상태: 코드 수정 완료. db v2.4, auth v2.70, PWA 캐시 v356으로 갱신.

## 2026-09-14 15:03:33 — Git 커밋 및 푸시 요청
- 요청: 이번 수정 사항 Git 푸시
- 수행: 수정한 게임 파일과 작업 로그 이동을 718eb67에 커밋. main이 origin/main을 추적하며 origin/main과 커밋 부모가 일치함을 확인.
- 변경 파일: `db.js`, `js/auth.js`, `index.html`, `sw.js`, `.agents/log.md`, `.agents/progress.md` (최상위 log.md는 .agents로 이동)
- 검증: git diff --check 통과. main은 origin/main보다 1개 커밋 앞섬. 푸시는 실행되지 않음.
- 최종 상태: 자동 승인 검토에서 원격 소유·공개 여부 및 구체적 외부 전송 승인 부족을 이유로 차단됨. 사용자 승인 대기.

## 2026-09-14 15:06:09 — 승인 후 Git 푸시 및 기본 브랜치 규칙 기록
- 요청: word 저장소 main 브랜치에 코드·작업 기록 푸시. 앞으로 별도 지시가 없으면 main 사용.
- 수행: 사용자 명시적 승인 후 718eb67을 origin/main에 푸시. AGENTS.md에 기본 main 브랜치 및 기존 작업 기록 규칙을 보존함.
- 변경 파일: `AGENTS.md`, `.agents/progress.md`, `.agents/log.md`
- 검증: git push 성공(a0b53e8 → 718eb67), main과 origin/main 일치 확인.
- 최종 상태: 코드 푸시 및 완료 기록 정리 완료.

## 2026-09-14 15:24:32 — 정포지션 득점 보너스 및 포메이션 라벨
- 요청: 실제 배치 포지션과 카드 포지션 일치 시 득점 계산 능력치 각각 +1. 포메이션 매핑 오류 확인 및 선수 박스 아래 작은 포지션 라벨 표시.
- 수행: 포메이션 표시·선택·득점 판정·친구 스쿼드의 역할 매핑 통일. 4-4-2의 RW 슬롯을 ST, LW를 LM, CM을 RM으로 수정. 4-3-3 중앙 DM 및 3-4-3 중앙 AM 반영. 기존 저장 슬롯과 선수 배치는 보존. 실제 중앙 미드필더 필터 정정. 정포지션 득점 전용 능력치 및 수비 평균 보너스를 일반 경기·실시간 경기·승부차기에 적용. 선수 카드와 빈 자리 아래 작은 라벨 추가. CSS·JS·PWA 버전 갱신.
- 변경 파일: js/squad.js, js/match_algorithm.js, js/league.js, js/cup.js, js/acl.js, js/friendly.js, js/realtime.js, js/friend.js, css/squad.css, style.css, index.html, sw.js, tests/position_match_goal_bonus.test.cjs, .agents/progress.md, .agents/log.md
- 검증: Node 회귀 테스트 통과(5개 포메이션 전체 슬롯·6개 능력치, 스타일·각성·컨디션 중첩, 8개 경기 찬스 경로, 실시간·승부차기, 원본 능력치·OVR·공격 전술 불변). 변경 JS 문법 및 git diff --check 통과. 브라우저 육안 검증 미수행.
- 최종 상태: 구현 완료. 이번 변경의 커밋·푸시는 미실행.

## 2026-09-14 15:30:59 — 정포지션 기능 Git 푸시 요청
- 요청: 정포지션 득점 보너스·포메이션 라벨 수정 사항 Git 푸시.
- 수행: main 브랜치에서 변경 사항과 작업 기록을 커밋 후 word 원격 저장소로 푸시 예정.
- 변경 파일: 이전 항목의 구현 파일 및 .agents 작업 기록.
- 검증: 앞선 Node 회귀 테스트, JS 문법 검사 및 git diff --check 통과.
- 최종 상태: 781b175 커밋을 origin/main에 푸시 완료.

## 2026-09-15 — 업적 달성 조건 코드 검토
- 요청: 조건을 충족해도 달성되지 않는 업적의 코드 검토.
- 수행: 업적 정의·보상, 리그/컵/ACL 완료 경로, 카드 각성·팀 OVR 변경 경로, 로컬·클라우드 복원 경로를 대조.
- 확인: 더블·트레블 검사에 존재하지 않는 isWinner 필드를 사용해 달성 불가. 수집가·일반/어려움 월드 클래스 검사 함수는 정의만 있고 호출 경로 없음. 리그 우승 후에 컵/ACL을 우승하는 경우 재검사가 없고, 기존 세이브를 불러온 뒤에도 조건 충족 업적을 보정하지 않음.
- 변경 파일: .agents/progress.md, .agents/log.md
- 검증: 호출·상태 필드 정적 코드 대조 완료. 코드 변경 및 브라우저 재현 미수행.
- 최종 상태: 수정안 대기.

## 2026-09-15 — 명예의 전당 기반 업적 보정 구현
- 요청: 시즌 업적은 리그 종료 뒤 생성되는 명예의 전당 기록으로 판정하고, 수집가·월드 클래스는 업적 탭 진입 시 조회하도록 수정.
- 수행: 더블·트레블·무패 우승을 확정 명예의 전당 기록(리그 순위, 패배 수, 컵/ACL 성적)으로 판정하도록 변경. 업적 탭 렌더링 전 과거 시즌 기록, ★6 카드 5장, 현재 모드의 팀 OVR 90을 한 번 보정. 보상은 업적 상태만 열고 기존 버튼 청구 방식 유지. 업적 스크립트·PWA 캐시 버전 상향 및 회귀 테스트 추가.
- 변경 파일: js/achievements.js, index.html, sw.js, tests/achievements_reconciliation.test.cjs, .agents/progress.md, .agents/log.md
- 검증: Node 회귀 테스트 통과(명예의 전당 기반 더블·트레블·무패, 수집가, 일반/어려움 월드 클래스, 저장 호출 1회). node --check js/achievements.js 및 git diff --check 통과. 브라우저 육안 검증 미수행.
- 최종 상태: 구현 완료. 커밋·푸시 미실행.

## 2026-09-15 — 국대 모드 설계 인터뷰 및 개발 계획 확정
- 요청: 국대 모드 아이디어를 한 번에 하나의 질문으로 검토하고, 합의 전 구현하지 않은 뒤 개발 계획 확정.
- 수행: 대회 순환·참가국·국대 스쿼드·OVR·대진·보상·초기화·명예의 전당·데이터·저장·개발 테스트 정책을 순차 합의. 선수 데이터와 기존 J리그 상대팀 데이터 구조도 읽기 전용으로 확인.
- 확정: 2026 월드컵 기준 4년 순환, 한국·일본 국가 설정, 국대 전용 4-4-2와 같은 카드의 일반/국대 동시 배치, 후보 단계의 국적·실제 포지션 제한, 국가별 명예의 전당, 개발 중 공개 버튼 준비중/콘솔 전용 테스트 진입.
- 변경 파일: .agents/progress.md, .agents/log.md
- 검증: 구현 코드 변경 없음. 실제 데이터·기존 구조 정적 확인 완료.
- 최종 상태: 개발 계획 합의 완료, 구현 승인 대기.

## 2026-09-14 22:21:06 — 실행 환경 오류 대응 및 박진섭 등급 변경
- 요청: 필요한 복구 조치 수행 및 박진섭 선수 스페셜 등급·오버롤 89 수정.
- 수행: 기본 Windows 격리 환경 초기화 실패 확인. 확장 권한에서 파일 접근·디스크 정상 확인 및 apply_patch 실행 성공. 박진섭 rating 89·rarity special 반영, CSV 2종 동기화, 선수 스크립트 v1.70·PWA 캐시 v358 갱신. 기존 다른 선수 변경 보존.
- 변경 파일: player_data.js, 선수데이터.csv, 선수데이터2.csv, index.html, sw.js, .agents/progress.md, .agents/log.md.
- 검증: node --check player_data.js 및 sw.js 통과. 선수 JS·CSV 값 일치 확인. CRLF를 고려한 git diff 검사 통과.
- 최종 상태: 요청 수정 완료. 기본 격리 환경 오류 지속, 확장 권한으로 작업 가능. 커밋·푸시 미실행.

## 2026-09-14 22:23:47 — 박진섭 오버롤 89 세부 스탯 반영
- 요청: 변경된 오버롤에 맞춰 박진섭 세부 스탯도 업데이트.
- 수행: 기존 센터백 스탯 기준을 참고해 속도 76→84, 슈팅 65→70, 패스 74→82, 드리블 73→79, 수비 81→89, 피지컬 82→90으로 조정. JS·CSV 2종 동기화. 스크립트 v1.71·PWA 캐시 v359 갱신.
- 변경 파일: player_data.js, 선수데이터.csv, 선수데이터2.csv, index.html, sw.js, .agents/progress.md, .agents/log.md.
- 검증: 실제 JS 객체의 rating 89·rarity special·6개 스탯 및 CSV 2종 값 일치 확인. node --check 및 CRLF를 고려한 git diff 검사 통과.
- 최종 상태: c4277cf 커밋을 origin/main에 푸시 완료.

## 2026-09-14 23:22:53 — 보관함 전환 스크롤 위치 유지
- 요청: 덱 화면에서 보관함 버튼을 눌렀을 때 스크롤이 맨 위로 올라가지 않고 현재 화면 영역을 유지.
- 수행: 보관함 전환 전 스크롤 좌표와 덱 컨테이너 높이를 저장. 보관함에 기존 덱 높이를 최소 높이로 설정해 문서 높이 축소를 막고, 렌더링 다음 프레임에 저장 좌표를 복원. 돌아올 때 최소 높이 해제. deck.js 쿼리 버전과 PWA 캐시 갱신.
- 변경 파일: js/deck.js, index.html, sw.js, .agents/progress.md, .agents/log.md.
- 검증: Node VM 전환 시뮬레이션에서 480px 스크롤·960px 최소 높이 보존 및 복귀 시 최소 높이 해제 확인. node --check 및 CRLF를 고려한 git diff 검사 통과.
- 최종 상태: 801fc4e 커밋을 origin/main에 푸시 완료.

## 2026-09-15 — 국대 모드 구현 및 챔스형 화면·국대 내부 탭 구성
- 요청: 합의된 국대 모드 구현을 계속 진행하고, 챔스 CSS를 참조한 화면 및 국대 내부의 포메이션 설정/경기 진행 탭 구성.
- 수행: 국대 전용 데이터·4-3-3 스쿼드·대회/대진/명예의 전당/클라우드 저장 연동을 추가. 공개 진입 버튼은 준비중 안내로 막고 개발 콘솔 진입만 허용. 경기 진행 탭은 챔스의 점수판·상대 분석·대진표 구조를 사용. 포메이션 설정 탭은 일반 스쿼드 페이지의 정확한 4-3-3 좌표·피치·미니 카드·포지션 라벨·팀 OVR·6개 평균 능력치·우측 선수 선택 드로어 구조로 다시 구성. 전방 라벨을 LW-ST-RW로 수정하고 후보 카드는 국가와 실제 포지션 조건으로 제한.
- 변경 파일: `js/national_data.js`, `js/national.js`, `js/national_squad.js`, `js/national_hof.js`, `js/auth.js`, `app.js`, `css/global.css`, `style.css`, `index.html`, `sw.js`, `tests/national_mode.test.cjs`, `.agents/progress.md`, `.agents/log.md`.
- 검증: national mode Node 테스트(국적·포지션 구성, LW-ST-RW 라벨, 포메이션 DOM·ST 좌표, 32강 진행, 국가 기록), 업적 회귀 테스트, 변경 JS 문법 검사, `git diff --check` 통과. 로컬 `file://` 브라우저 미리보기는 브라우저 보안 정책으로 열 수 없어 미수행.
- 최종 상태: 구현 진행 중이며, 이번 변경은 아직 커밋·푸시하지 않음.

## 2026-09-15 — 국대 포메이션 Firebase 저장 보강
- 요청: 국대 포메이션 설정이 저장되지 않는 문제를 수정하고 Firebase DB에 저장.
- 원인: 콘솔 개발 진입에서는 국대 대회 테스트 상태 전체의 영구 저장을 차단하고 있어, 같은 상태 안에 있던 스쿼드 변경도 함께 저장되지 않았음.
- 수행: 국가별 국대 포메이션을 `nationalSquadPresets`로 분리. 개발 모드에서도 포메이션만 로컬 저장 및 Firebase 업로드 데이터에 포함하고, 로그인 복원·국가 선택·대회 초기화 시 해당 국가 프리셋을 적용. 개발 대회 결과와 명예의 전당은 계속 격리.
- 변경 파일: `js/national_squad.js`, `js/national.js`, `js/auth.js`, `index.html`, `sw.js`, `tests/national_mode.test.cjs`, `.agents/progress.md`, `.agents/log.md`.
- 검증: 개발 모드 배치 변경 시 클라우드 저장 요청 발생 및 국가별 로컬 프리셋 생성 확인. 국대 진행·업적 회귀 테스트, JS 문법 검사, `git diff --check` 통과.
- 최종 상태: 수정 완료. 커밋·푸시 미실행.

## 2026-09-15 — 초기 클라우드 동기화 재시도 오류 로그 정리
- 요청: `retryInitialCloudSync`의 서버 전용 조회에서 캐시 문서는 있으나 서버 연결이 실패할 때 표시되는 Firebase 로그인 실패 오류 확인.
- 원인: 안전한 서버 확인 재시도가 예상 가능한 `unavailable`·`deadline-exceeded`·서버 문서 조회 실패까지 일반 로그인 실패로 `console.error` 처리함.
- 수행: 서버 전용 재시도에서 발생한 네트워크 계열 오류만 로그인 실패 로그에서 제외. 일반 로그인·인증 오류는 기존처럼 기록하고, 서버 확인 전 클라우드 업로드 차단 및 15초 재시도 정책은 유지.
- 변경 파일: `db.js`, `index.html`, `sw.js`, `.agents/progress.md`, `.agents/log.md`.
- 검증: 초기 동기화 회귀 테스트(캐시 업로드 차단, 서버 복구, 사용자 선택, 계정 전환·예약 저장 차단), 국대 테스트, JS 문법 검사, `git diff --check` 통과.
- 최종 상태: 수정 완료. db v2.5, PWA 캐시 v368. 커밋·푸시 미실행.

## 2026-09-15 — 국대 선택 국가 저장 및 개발 재진입 복원
- 요청: 콘솔 코드로 국대 모드에 재진입할 때 국가 선택 화면이 반복되는 문제 수정. 선택 국가를 저장하고 진행 화면 표시.
- 원인: `openNationalModeDev()`와 `resetNationalModeDev()`가 호출될 때 개발 상태를 매번 신규 생성하면서 `selectedNationId`를 복원하지 않았음.
- 수행: 연도별 선택 국가를 `nationalNationSelections`로 분리해 로컬과 Firebase에 저장. 국가 선택 직후 경기 진행 탭으로 전환하며, 로그인 복원·개발 모드 재진입·개발 상태 초기화 때 해당 연도의 선택 국가와 포메이션 프리셋을 함께 적용.
- 변경 파일: `js/national.js`, `js/auth.js`, `index.html`, `sw.js`, `tests/national_mode.test.cjs`, `.agents/progress.md`, `.agents/log.md`.
- 검증: 2026 대한민국 선택 저장, `openNationalModeDev()` 재호출 뒤 대한민국 복원, Firebase 업로드 필드 포함 테스트. 국대·초기 클라우드 동기화·업적 회귀 테스트와 JS 문법 검사, `git diff --check` 통과.
- 최종 상태: 수정 완료. national v1.5, auth v2.72, PWA 캐시 v369. 커밋·푸시 미실행.

## 2026-09-15 15:09:00 — 국대 경기 중계 화면 추가
- 요청: 국대 모드 경기 진행 시 보이지 않던 중계 화면을 챔스 화면을 참조해 수정.
- 수행: 국대 경기 탭에 실시간 점수판·중계 스크롤 영역·LIVE 표시를 추가. 경기 시작 시 킥오프, 공격 전개, 득점, 전반 종료, 경기 종료 및 승부차기 결과를 약 10초 동안 순차 출력하고 중계 중 경기 버튼·탭 이동·대회 초기화를 잠금. 승부차기 승패가 정규시간 득점과 통산 득실 기록을 임의로 바꾸지 않도록 시뮬레이션 기록도 보정.
- 변경 파일: `js/national.js`, `css/global.css`, `index.html`, `style.css`, `sw.js`, `tests/national_mode.test.cjs`, `.agents/progress.md`, `.agents/log.md`.
- 검증: `node --check js/national.js`, 국대 모드 테스트, 업적 회귀 테스트, 초기 클라우드 동기화 회귀 테스트, `git diff --check` 통과.
- 최종 상태: 수정 완료. national v1.6, global css v2.1, PWA 캐시 v370. 커밋·푸시 미실행.

## 2026-09-15 — 국대·챔스 중계 엔진 동일성 확인
- 요청: 국대 모드 중계가 기존 챔스 중계 엔진과 동일한지 확인.
- 확인: 동일하지 않음. 국대는 `simulateNationalMatch()`에서 국가 OVR 차이와 난수로 최종 득점을 먼저 만들고 별도 고정형 중계 이벤트를 재생함. 챔스는 `startAclMatchSimulation()` 안에서 포메이션·상세 전술·포지션 적합도·상성·난이도·선수별 찬스·특수 이벤트를 틱별로 계산함.
- 변경 파일: `.agents/progress.md`, `.agents/log.md`.
- 검증: `js/national.js`와 `js/acl.js`의 경기 시작 및 이벤트 생성 경로를 직접 비교.
- 최종 상태: 차이점 확인 완료. 실제 엔진 통합은 아직 수행하지 않음.

## 2026-09-15 15:37:46 — 국대 경기 챔스 공용 엔진 적용
- 요청: 국대 모드 경기 진행을 기존 챔스 중계 엔진과 동일하게 수정.
- 수행: 국대의 최종 점수 선결정 간이 시뮬레이터를 제거하고 챔스가 사용하는 공용 최종 OVR·포메이션 전술·세부 전술·상성·정포지션 보너스·공격권·선수 능력치별 득점 확률·특수 이벤트 계산을 국대 4-3-3에 연결. 득점자와 도움을 실제 국대 스쿼드에서 기록하고 상대 주요 선수 데이터도 중계에 사용. 정규시간 동률 시 공용 연장전과 승부차기 엔진으로 이어지며, 공용 승부차기가 안전 제한 이후에도 반드시 승자를 내도록 보강. 상대 국가 포메이션은 대회 생성 시 한 번 정해 저장함.
- 변경 파일: `js/national.js`, `js/national_data.js`, `js/match_algorithm.js`, `tests/national_mode.test.cjs`, `index.html`, `sw.js`, `.agents/progress.md`, `.agents/log.md`.
- 검증: 변경 JS 및 서비스 워커 문법 검사, 정포지션 보너스 테스트, 국대 모드 기본·100경기 반복 테스트, 업적 회귀 테스트, 초기 클라우드 동기화 회귀 테스트, `git diff --check` 통과.
- 최종 상태: 구현 완료. match_algorithm v3.2, national_data v1.1, national v1.7, PWA 캐시 v371. 커밋·푸시 미실행.

## 2026-09-15 16:25:13 — 국대 경기 종료 Firebase 백업 수정
- 요청: 국대 경기 종료 후 클라우드 백업이 되지 않는 문제와 Firestore `Nested arrays are not supported` 오류 수정. 개발용 계정이 별도이므로 콘솔 개발 진행을 정식 국대 상태에 덮어쓰도록 승인.
- 원인: 개발 경기 상태가 `nationalDevState`에만 있어 업로드 대상 `nationalModeState`에 반영되지 않았고, `rounds`가 배열 안에 라운드 배열을 담는 중첩 배열이라 Firestore가 문서 업데이트를 거부함. 일반 저장은 최대 60초 지연될 수도 있었음.
- 수행: 개발 상태를 저장 전에 `nationalModeState`와 동기화하고 동일 상태를 로컬에 기록. 경기 종료·초기화는 `saveUserProgress(true)` 경로로 즉시 업로드. Firestore 전송 시 `rounds`만 숫자 키 객체로 직렬화하고 클라우드 복원 시 배열로 되돌리는 변환기를 추가해 로컬 대진 구조는 유지.
- 변경 파일: `js/national.js`, `js/auth.js`, `tests/national_mode.test.cjs`, `index.html`, `sw.js`, `.agents/progress.md`, `.agents/log.md`.
- 검증: 국대 클라우드 직렬화 왕복, 개발 상태의 정식 상태 반영, 경기 종료 즉시 저장, 100경기 진행 테스트 통과. 관련 JS·서비스 워커 문법, 정포지션·업적·초기 클라우드 동기화 회귀 테스트와 `git diff --check` 통과.
- 최종 상태: 수정 완료. national v1.9, auth v2.73, PWA 캐시 v373. 커밋·푸시 미실행.

## 2026-09-15 23:36:31 — 국대 3-4-3·4-2-3-1 및 포지션 보너스
- 요청: 국대 모드의 고정 4-3-3 외에 3-4-3·4-2-3-1을 추가하고 포지션별 보너스 구현.
- 수행: 국대 포메이션 선택 UI와 포메이션별 피치 좌표를 추가. 국가별 프리셋을 포메이션별 스쿼드 구조로 확장하고 기존 평면 4-3-3 저장을 자동 이관. AM/CAM·DM/CM·LM/LW·RM/RW 역할을 일반 모드와 동일하게 구분해 후보를 제한. 정포지션 일치 카드에는 득점 계산용 6개 능력치 +1 배지와 안내를 표시. 선택 포메이션을 상성, 포메이션 OVR 보너스, 세부 전술, 공격권·득점·수비 계산, 연장전·승부차기 및 대진 팀 표시 정보에 연결. 미완성 포메이션의 경기 시작을 차단하고 대회 초기화 후에도 선택 포메이션을 유지.
- 변경 파일: js/national_squad.js, js/national.js, css/global.css, index.html, sw.js, tests/national_mode.test.cjs, .agents/progress.md, .agents/log.md.
- 검증: 국대 4-3-3·3-4-3·4-2-3-1 전환·별도 저장·기존 저장 이관·역할 라벨·정포지션 +1·전술 OVR +2·세부 전술 +5%·팀 표시 동기화·경기 엔진·대회 진행 테스트 통과. 정포지션 및 업적 회귀 테스트, 변경 JS·서비스 워커 문법, git diff --check 통과. 브라우저 육안 검증은 미수행.
- 최종 상태: 구현 완료. national_squad v1.5, national v2.0, global css v2.2, PWA 캐시 v374. 커밋·푸시 미실행.

## 2026-09-15 23:40:24 — 국대모드 버튼 실제 화면 연결
- 요청: 국대모드 버튼을 구현된 국대 화면에 연결.
- 수행: 경기 진행 상단의 국대모드 버튼 이벤트를 switchMatchSubTab('national')로 변경. 공용 매치 하위 탭 전환 함수에서 일반 국대 진입을 준비중 안내로 차단하던 조건을 제거해 renderNationalMode()가 실행되도록 활성화. 버튼 연결 및 차단 제거 여부를 국대 회귀 테스트에 추가.
- 변경 파일: app.js, index.html, sw.js, tests/national_mode.test.cjs, .agents/progress.md, .agents/log.md.
- 검증: 국대·정포지션·업적 회귀 테스트 통과. app.js·sw.js 문법 검사와 git diff --check 통과. 브라우저 육안 검증은 미수행.
- 최종 상태: 구현 완료. app v3.4, PWA 캐시 v375. 커밋·푸시 미실행.

## 2026-09-15 23:46:32 — 국대 정포지션 표시 제거 및 전술 보너스 재검증
- 요청: 국대 화면의 정포지션 보너스 표시 제거. 일반 모드와 같은 포메이션별 팀 능력치·핵심 선수 보너스 반영 여부 확인.
- 수행: 국대 피치 카드의 정포지션 +1 배지와 상단 안내 문구 및 전용 CSS를 제거. 내부 정포지션 득점 계산은 유지. 국대 경기 엔진이 공용 getPlayerFormationTacticBonuses·getPlayerDetailedTacticBonuses·calculateFinalMatchOvrs를 통해 선택 포메이션의 핵심 선수, 팀 평균, 전술 적합도 및 세부 전술 보너스를 사용하는 경로를 수치 테스트로 고정.
- 확인: 4-3-3은 핵심 CM PAS와 팀 평균 PAS, 3-4-3은 핵심 AM DRI와 팀 평균 PAC, 4-2-3-1은 핵심 AM DRI와 팀 평균 DRI를 반영. 조건별 OVR +1씩 최대 +2, 핵심 능력치 초과분 비례 공격권 보너스, 팀 평균 초과분 전술 적합도, 세부 전술 조건 충족 시 +5%가 적용됨.
- 변경 파일: js/national_squad.js, css/global.css, index.html, sw.js, tests/national_mode.test.cjs, .agents/progress.md, .agents/log.md.
- 검증: 세 포메이션에서 능력치 95 테스트 시 핵심·팀 조건 모두 활성, OVR +2, 비례 공격권 +7.5%, 전술 적합도 +12.5%, 세부 전술 +5% 확인. 국대·정포지션·업적 회귀 테스트, JS·서비스 워커 문법 및 git diff --check 통과.
- 최종 상태: 완료. global css v2.3, national_squad v1.6, PWA 캐시 v376. 커밋·푸시 미실행.

## 2026-09-15 23:51:48 — 국대 포메이션 핵심 선수 슬롯 표시
- 요청: 기존 포메이션 페이지의 squad.css·index.html 등을 참조해 국대 모드 각 포메이션의 핵심 선수 자리를 표시.
- 수행: 기존 key-player-slot 황금 테두리·펄스 애니메이션을 국대 피치에 재사용. 포메이션별 핵심 규칙을 정의해 4-3-3의 CM 슬롯을 실제 표시 역할 DM·PAS 80 이상으로, 3-4-3과 4-2-3-1의 CM 슬롯을 실제 표시 역할 AM·DRI 80 이상으로 강조. 배지에는 ★핵심 DM/AM을 표시하고 툴팁에 OVR +1 조건을 제공. 피치 상단에는 현재 포메이션의 핵심 역할·요구 능력치와 배치 선수 이름·현재 수치·활성 여부를 표시. 포지션 라벨과 겹치지 않도록 국대 핵심 배지 위치를 별도 조정.
- 변경 파일: js/national_squad.js, css/global.css, index.html, sw.js, tests/national_mode.test.cjs, .agents/progress.md, .agents/log.md.
- 검증: 세 포메이션 모두 핵심 슬롯 1개가 정확한 CM 내부 슬롯에 지정되고 표시 역할(DM/AM), 능력치(PAS/DRI), 기준값 80, 활성 상태가 경기 보너스 규칙과 일치함을 테스트. 국대·정포지션·업적 회귀 테스트, JS·서비스 워커 문법 및 git diff --check 통과. 브라우저 육안 검증은 미수행.
- 최종 상태: 구현 완료. global css v2.4, national_squad v1.7, PWA 캐시 v377. 커밋·푸시 미실행.

## 2026-09-15 23:55:41 — 국대 현재 연도 동기화 및 완성 스쿼드 시작 오류 수정
- 요청: 현재 계정이 2039년인데 국대 모드가 2026 월드컵으로 표시되는 문제와 완성된 4-3-3을 다시 구성하라고 하며 대회가 시작되지 않는 문제 수정.
- 원인: national.js 로딩 시 기본 leagueYear 2026으로 국대 상태가 초기화된 뒤 Firebase의 leagueYear 2039 복원 시 국대 상태 연도를 재동기화하지 않음. 국대 완성 판정이 이미 배치된 보유 카드도 playerDeck의 isStored가 true이면 후보에서 제외해 미완성으로 판단.
- 수행: 현재 leagueYear를 정수로 읽고 국대 상태 연도가 다르면 명예의 전당 archive를 보존한 새 연도 상태를 만드는 syncNationalModeYear 추가. 로그인 데이터·국대 국가 선택 복원 완료 후와 국대 화면 렌더링 직전에 동기화. 국대는 일반 스쿼드와 별도 편성이라는 규칙에 맞춰 보유 수량이 있는 카드는 보관함 상태와 관계없이 국대 후보 및 완성 판정에 인정.
- 변경 파일: js/national.js, js/national_squad.js, js/auth.js, index.html, sw.js, tests/national_mode.test.cjs, .agents/progress.md, .agents/log.md.
- 검증: 2026 국대 상태와 2038 기록이 있는 환경에서 leagueYear 2039 복원 시 2039 아시안컵 16강 상태 생성 및 기록 보존 확인. 완성 4-3-3의 모든 카드를 isStored=true로 전환한 뒤에도 완성 판정·후보 포함·대회 시작 성공 확인. 국대·정포지션·업적 회귀 테스트, national·national_squad·auth·sw 문법 및 git diff --check 통과.
- 최종 상태: 수정 완료. national_squad v1.8, national v2.1, auth v2.74, PWA 캐시 v378. 커밋·푸시 미실행.

## 2026-09-16 00:02:07 — 국대 탈락 후 대진 완주 및 최종 성적 표시
- 요청: 국대 경기에서 탈락해도 남은 대회를 끝까지 진행해 우승팀을 정하고, 16강 진출 등 현재 대회 성적을 출력.
- 원인: 사용자 국가가 패배하면 현재 라운드의 AI 경기만 처리한 뒤 대회를 종료해 이후 라운드와 우승팀이 확정되지 않았고, 탈락 성적도 현재 라운드 이동 상태에 의존해 일관되게 표시되지 않았음.
- 수행: 일반 즉시 진행과 라이브 중계 종료를 공통 완료 함수로 통합. 사용자 탈락 시 탈락 라운드를 최종 성적으로 보존한 뒤 잔여 AI 대진을 결승까지 자동 시뮬레이션해 우승팀을 확정. 종료 화면에 `최종 성적` 배지를 추가하고 같은 결과를 국가대표 명예의 전당 기록에 저장. 새 대회 시작 시 이전 결과를 초기화.
- 변경 파일: `js/national.js`, `css/global.css`, `index.html`, `sw.js`, `tests/national_mode.test.cjs`, `.agents/progress.md`, `.agents/log.md`.
- 검증: 강제 32강 탈락에서 5개 라운드의 모든 경기 완료, 비사용자 우승팀 확정, `32강 진출` 결과의 화면·기록 저장 확인. 국대 모드·포지션 보너스·업적 회귀 테스트, `node --check js/national.js`, `node --check sw.js`, `git diff --check` 통과.
- 최종 상태: 수정 완료. national v2.2, global css v2.5, PWA 캐시 v379. 커밋·푸시 미실행.

## 2026-09-16 00:10:00 — 국대 우승 대회 초기화 차단 안내
- 요청: 국대 우승 후 초기화 버튼을 누르면 초기화는 진행하지 않고 토스트를 출력.
- 수행: 우승 상태에서도 초기화 버튼을 표시하고, 클릭 시 `🏆 우승한 대회는 초기화할 수 없습니다.` 안내를 표시하도록 처리. 초기화·FP 차감·대회 상태 변경은 수행하지 않음. 이미 초기화를 사용한 대회에도 별도 안내를 추가.
- 변경 파일: `js/national.js`, `index.html`, `sw.js`, `tests/national_mode.test.cjs`, `.agents/progress.md`, `.agents/log.md`.
- 검증: 우승 상태에서 초기화 버튼 표시, 토스트 문구, 상태 객체 보존을 테스트. 국대·정포지션·업적 회귀 테스트, JS·서비스 워커 문법 및 `git diff --check` 통과.
- 최종 상태: 수정 완료. national v2.3, PWA 캐시 v380. 커밋·푸시 미실행.

## 2026-09-16 00:15:00 — 국대 우승 축하 모달
- 요청: 국대 우승 시 FP 획득 토스트만 보이는 대신 축하 모달로 표시.
- 수행: 국대 전용 우승 축하 모달을 동적으로 생성. 트로피, 대회명, 국가대표팀명, 우승 축하 문구, `+10 FP` 보상 및 확인 버튼을 포함하며 확인 시 모달을 닫고 국대 화면을 다시 렌더링. 비우승 대회 종료 토스트는 유지.
- 변경 파일: `js/national.js`, `index.html`, `sw.js`, `tests/national_mode.test.cjs`, `.agents/progress.md`, `.agents/log.md`.
- 검증: 축하 모달 함수·보상 텍스트·우승 종료 호출 경로를 국대 테스트로 검증. 국대·정포지션·업적 회귀 테스트, JS·서비스 워커 문법 및 `git diff --check` 통과.
- 최종 상태: 수정 완료. national v2.4, PWA 캐시 v381. 커밋·푸시 미실행.

## 2026-09-16 00:20:00 — 국대 우승 모달 콘솔 미리보기 연결
- 요청: 우승 모달 미리보기 콘솔 코드 실행 시 함수가 없다는 오류 확인.
- 원인: 새 스크립트 적용 전 페이지를 새로고침하지 않아 이전 JavaScript가 실행 중이었음.
- 수행: 모달 열기·닫기 함수를 `window`에 명시적으로 연결하고 national v2.5 및 PWA 캐시 v382로 갱신. 새로고침 후 `window.showNationalWinnerCelebrationModal()`로 호출 가능.
- 변경 파일: `js/national.js`, `index.html`, `sw.js`, `tests/national_mode.test.cjs`, `.agents/progress.md`, `.agents/log.md`.
- 검증: 전역 연결 경로를 국대 테스트로 검증. 국대·정포지션·업적 회귀 테스트, JS·서비스 워커 문법 및 `git diff --check` 통과.
- 최종 상태: 수정 완료. national v2.5, PWA 캐시 v382. 커밋·푸시 미실행.

## 2026-09-16 00:30:00 — 국대 상대 포메이션·상성 엔진 연동
- 요청: 국대 모드에 일반 모드와 같은 상대팀 포메이션 표시 및 포메이션 상성 보너스·패널티 반영. 추가로 국가 데이터 파일에 포메이션 정보 정의.
- 수행: `national_data.js`에 대한민국·일본과 모든 AI 국가의 기본 포메이션을 정의하고 대회 생성 때 무작위 대신 해당 국가 데이터를 사용. 국대 상대 분석 패널에 상대 포메이션·OVR·주요 선수와 우리 포메이션 대비 상성 우세/열세/중립을 표시. 공용 현행 규칙에 맞춰 상성 보정은 공격 찬스 확률 ±10.0%를 적용하며, 중계 안내의 오래된 ±5% 문구도 실제 값 기반으로 수정.
- 변경 파일: `js/national_data.js`, `js/national.js`, `js/match_algorithm.js`, `css/global.css`, `index.html`, `sw.js`, `tests/national_mode.test.cjs`, `.agents/progress.md`, `.agents/log.md`.
- 검증: 대회 내 모든 AI 팀이 국가 데이터의 포메이션을 사용함을 확인. 4-3-3 대 5-4-1에서 상대 포메이션·+10.0% 우세 화면 표시와 엔진 공격 찬스 정확히 +0.100 증가 확인. 국대·정포지션·업적 회귀 테스트, JS·서비스 워커 문법 및 `git diff --check` 통과.
- 최종 상태: 수정 완료. national_data v1.2, national v2.7, match_algorithm v3.3, global css v2.6, PWA 캐시 v384. 커밋·푸시 미실행.

## 2026-09-16 00:35:00 — 기존 국대 대진의 국가 포메이션 데이터 즉시 적용
- 요청: 국가별 포메이션 정보를 `national_data.js`에 포함해야 한다는 추가 의견.
- 수행: 새 대회 생성뿐 아니라 이미 진행 중인 국대 대진도 엔진·분석 패널에서 해당 국가의 `national_data.js` 기본 포메이션을 우선 참조하도록 보완. 과거 무작위 포메이션 값은 국가별 정의로 대체되어 화면 표시와 상성 계산이 일치.
- 변경 파일: `js/national.js`, `index.html`, `sw.js`, `tests/national_mode.test.cjs`, `.agents/progress.md`, `.agents/log.md`.
- 검증: 국가 데이터 포메이션을 우선 참조하는 상대 분석 패널과 매치 엔진의 +10.0% 상성 보정을 국대 테스트로 확인. 국대·정포지션·업적 회귀 테스트, JS·서비스 워커 문법 및 `git diff --check` 통과.
- 최종 상태: 수정 완료. national v2.8, PWA 캐시 v385. 커밋·푸시 미실행.

## 2026-09-16 00:45:00 — 국대 5-4-1 및 미완성 스쿼드 대회 시작
- 요청: 국대 포메이션에 5-4-1을 추가하고, 포메이션이 다 차지 않아도 대회 시작 가능하게 수정.
- 수행: 국대 포메이션 선택·국가별 프리셋·피치 좌표에 5-4-1을 추가. 일반 모드와 동일하게 중앙 CM 슬롯은 CB, LW/RW 슬롯은 LM/RM으로 처리하며 두 윙어(PAC 80 이상)를 핵심 슬롯으로 표시. 5-4-1의 역습 득점 보너스·수비 전술 적합·다이렉트 패스 세부전술은 공용 엔진 규칙을 그대로 사용. 국가 선택·대회 시작·라이브 중계 시작의 완성 스쿼드 차단을 해제하고 빈 슬롯은 기존 기본 OVR·능력치 70으로 계산하도록 유지.
- 변경 파일: `js/national_squad.js`, `js/national.js`, `index.html`, `sw.js`, `tests/national_mode.test.cjs`, `.agents/progress.md`, `.agents/log.md`.
- 검증: 비어 있는 대한민국 국대 스쿼드에서 월드컵 대회 생성 및 팀 OVR 70 확인. 5-4-1 완성 시 LM/RM·CB 역할, 두 핵심 슬롯, 정포지션 보너스, OVR +2, 득점 +7.5%, 수비 적합 +17.5%, 세부전술 +5% 확인. 국대·정포지션·업적 회귀 테스트, JS·서비스 워커 문법 및 `git diff --check` 통과.
- 최종 상태: 수정 완료. national_squad v1.9, national v2.9, global css v2.7, PWA 캐시 v386. 커밋·푸시 미실행.

## 2026-09-16 00:55:00 — 국대 포지션 호환 배치
- 요청: 일반 게임 모드처럼 국대에서 LW/RW의 ST·AM 배치, CAM의 LW/RW 배치, LB/RB 상호 배치 허용.
- 수행: 국대 전용 `isNationalPositionCompatible()`를 추가해 일반 모드의 `isPositionCompatible()`과 동일한 규칙을 후보 목록·배치 검증·스쿼드 완성 판정에 적용. ST는 ST/LW/RW, AM은 CM/LW/RW/CAM, LW/RW/LM/RM은 LW/RW/CAM, 수비 라인은 CB/LB/RB를 허용.
- 검증: LW→ST, RW→ST, LW→AM, RW→AM, CAM→LW, CAM→RW, RB→LB, LB→RB 8개 조합을 후보 필터로 확인. 호환 배치를 허용하면서 정포지션 능력치 +1은 실제 위치 일치 시에만 유지되는 기존 규칙을 국대 4개 포메이션 테스트로 확인. 국대·정포지션·업적 회귀 테스트, JS·서비스 워커 문법 및 `git diff --check` 통과.
- 변경 파일: `js/national_squad.js`, `index.html`, `sw.js`, `tests/national_mode.test.cjs`, `.agents/progress.md`, `.agents/log.md`.
- 최종 상태: 수정 완료. national_squad v2.0, PWA 캐시 v387. 커밋·푸시 미실행.

## 2026-09-16 01:00:00 — 포메이션 상성 ±5% 조정
- 요청: 포메이션 상성을 5%로 수정.
- 수행: 공용 `getFormationCompatibilityBonus()`의 상성 우세·열세 반환값을 각각 +0.05·-0.05로 변경. 모든 일반 경기와 국대 경기에 같은 수치가 적용되며, 국대 상대 분석과 라이브 중계는 동적 수치 표기로 +5.0%·-5.0%를 표시.
- 변경 파일: `js/match_algorithm.js`, `index.html`, `sw.js`, `tests/national_mode.test.cjs`, `.agents/progress.md`, `.agents/log.md`.
- 검증: 4-3-3 대 5-4-1에서 엔진 상성 보정과 공격 찬스 증가가 +0.050, 화면 문구가 +5.0%임을 확인. 국대·정포지션·업적 회귀 테스트, JS·서비스 워커 문법 및 `git diff --check` 통과.
- 최종 상태: 수정 완료. match_algorithm v3.4, PWA 캐시 v388. 커밋·푸시 미실행.

## 2026-09-16 01:10:00 — 국대 선택 국가 연도 승계 및 팀 변경
- 요청: 한 번 국가를 정하면 다음 연도에도 선택 없이 유지하고, 아직 대회를 시작하지 않은 초기 화면에서는 국대팀 변경 버튼으로 다시 선택 가능하게 수정.
- 수행: 연도별 국가 저장값이 없는 경우 가장 최근 이전 연도의 국가를 승계해 새 연도에 저장·적용. 경기 초기 화면과 포메이션 설정의 대회 시작 영역에 `국대팀 변경` 버튼을 추가. 변경 시 해당 연도 선택을 null로 저장하고 현재 스쿼드만 비워 국가 선택 화면으로 복귀하며, 명예의 전당·국가별 프리셋은 유지. 대회가 시작된 이후에는 변경을 토스트로 차단.
- 변경 파일: `js/national.js`, `css/global.css`, `index.html`, `sw.js`, `tests/national_mode.test.cjs`, `.agents/progress.md`, `.agents/log.md`.
- 검증: 2039년 대한민국 선택이 2040년에 자동 저장·선택되는 흐름, 대회 시작 전 변경 버튼 표시, 선택 해제 뒤 국가 선택 화면 복귀와 null 저장을 확인. 국대·정포지션·업적 회귀 테스트, JS·서비스 워커 문법 및 `git diff --check` 통과.
- 최종 상태: 수정 완료. national v3.0, global css v2.8, PWA 캐시 v389. 커밋·푸시 미실행.

## 2026-09-16 23:17:00 — 시즌 종료 후 국대 대회·다음 시즌 전환
- 요청: 시즌 종료 뒤에 국대 모드 경기를 진행할 수 있게 하고, 국대 대회 종료 다음날 새 시즌을 시작.
- 수행: 국대 탭 진입·국가 선택·포메이션 편성은 상시 허용하되 대회 시작과 경기 진행은 국내 시즌 종료 전 비활성화하고 함수 호출도 차단. 리그 시즌 종료 모달의 버튼을 `국대 대회 진행하기`로 바꾸어 국대 탭을 열고 해당 시즌 대회 창을 저장. 국대 대회 종료 시 결과를 기록·저장한 뒤 우승 모달 확인 또는 종료 화면의 `다음날 새 시즌 시작` 버튼에서 기존 새 시즌 초기화를 실행. 기존 진행 중인 국대 대회는 저장 데이터 호환을 위해 열린 대회 기간으로 자동 처리하고, 대회 초기화 재도전도 같은 기간에서 정상 진행.
- 변경 파일: `js/league.js`, `js/national.js`, `index.html`, `sw.js`, `tests/national_mode.test.cjs`, `.agents/progress.md`, `.agents/log.md`.
- 검증: 시즌 종료 전 국대 대회 시작 차단·시즌 창 오픈 후 시작·대회 종료 후 새 시즌 호출을 국대 자동 테스트로 확인. 국대·정포지션·업적 회귀 테스트, `node --check js/national.js`, `node --check js/league.js`, `node --check sw.js`, `git diff --check` 통과.
- 최종 상태: 수정 완료. league v4.3, national v3.1, PWA 캐시 v390. 커밋·푸시 미실행.

## 2026-09-16 23:25:00 — 시즌 종료 전 국대 대회 시작 안내 토스트
- 요청: 시즌 종료 전 `올림픽 시작` 등 국대 대회 시작 버튼을 누르면 `시즌 종료후 시작 가능합니다` 토스트 출력.
- 수행: 시즌 종료 전 국대 시작 버튼의 물리적 비활성화를 제거해 클릭을 허용하고, 대회 생성 함수에서 정확한 요청 문구로 토스트를 출력한 뒤 상태 변경 없이 종료하도록 수정.
- 변경 파일: `js/national.js`, `index.html`, `sw.js`, `tests/national_mode.test.cjs`, `.agents/progress.md`, `.agents/log.md`.
- 검증: 시즌 종료 전 시작 차단·요청 문구 토스트·시즌 종료 후 정상 대회 시작을 국대 테스트로 확인. 국대·정포지션·업적 회귀 테스트, JS·서비스 워커 문법 및 `git diff --check` 통과.
- 최종 상태: 수정 완료. national v3.2, PWA 캐시 v391. 커밋·푸시 미실행.

## 2026-09-16 23:35:00 — 국대 종료 다음날 새 시즌 실제 날짜 제한
- 요청: 국대 모드 종료 뒤 ‘다음날’ 새 시즌이 시작되어야 하나 즉시 시작되는 문제 수정.
- 수행: 국대 대회 종료 시 로컬 날짜 기준 다음 날짜를 `nextSeasonAvailableDate`로 저장. 해당 날짜 전 새 시즌 시작 요청은 상태를 보존하고 가능한 날짜를 토스트로 안내한다. 우승 축하 모달도 날짜 전에는 닫히지 않으며, 다음 날짜가 된 뒤에만 새 시즌 초기화가 실행된다. 이전 저장의 종료 대회는 호환을 위해 처음 확인 시 다음날로 보정.
- 변경 파일: `js/national.js`, `index.html`, `sw.js`, `tests/national_mode.test.cjs`, `.agents/progress.md`, `.agents/log.md`.
- 검증: 대회 종료 당일의 새 시즌 호출 차단·다음 날짜의 정상 호출을 국대 자동 테스트로 확인. 국대·정포지션·업적 회귀 테스트, JS·서비스 워커 문법 및 `git diff --check` 통과.
- 최종 상태: 수정 완료. national v3.3, PWA 캐시 v392. 커밋·푸시 미실행.

## 2026-09-16 23:45:00 — 로그인 후 국대 진입 모달·진행도 보존
- 요청: 국대 대회 진행 중 또는 종료 후 로그아웃·재로그인하면 국대 진입 모달이 다시 떠 저장된 진행도를 초기화하는 문제 수정.
- 원인: 앱 초기화 시 완료된 국내 시즌의 결과 모달을 자동 복구했고, 그 진입 동작이 기존 국대 상태의 대회 기간·다음 시즌 대기 정보를 변경할 수 있었음.
- 수행: 로그인·새로고침 시 시즌 종료 모달 자동 복구를 제거해 실제 마지막 리그 경기 직후에만 모달을 표시. 이미 국대 대회가 저장되어 있으면 `openNationalTournamentWindow()`이 상태를 변경하지 않고 그대로 재진입하게 보완.
- 변경 파일: `js/league.js`, `js/national.js`, `index.html`, `sw.js`, `tests/national_mode.test.cjs`, `.agents/progress.md`, `.agents/log.md`.
- 검증: 저장된 진행 중 국대 대회의 대회 객체·시즌 대기 플래그·가능일이 국대 진입 처리 후에도 유지됨을 자동 테스트로 확인. 국대·정포지션·업적 회귀 테스트, JS·서비스 워커 문법 및 `git diff --check` 통과.
- 최종 상태: 수정 완료. league v4.4, national v3.4, PWA 캐시 v393. 커밋·푸시 미실행.

## 2026-09-16 23:55:00 — 우승 모달 다음날 제한 피드백
- 요청: 콘솔로 국대 대회를 종료해 받은 우승 모달에서 `확인하고 다음 시즌 시작`을 눌러도 반응이 보이지 않는 문제 확인.
- 원인: 실제 다음날 제한은 정상 적용됐지만, 제한 토스트가 우승 모달 뒤에 가려져 차단 사유를 알 수 없었음.
- 수행: 날짜 전 우승 모달 확인 버튼을 누르면 모달은 유지하고 버튼 문구를 `새 시즌은 YYYY-MM-DD부터 시작`으로 즉시 변경. 실제 다음 날짜가 된 뒤에는 기존처럼 새 시즌으로 전환.
- 변경 파일: `js/national.js`, `index.html`, `sw.js`, `tests/national_mode.test.cjs`, `.agents/progress.md`, `.agents/log.md`.
- 검증: 국대·정포지션·업적 회귀 테스트, JS·서비스 워커 문법 및 `git diff --check` 통과.
- 최종 상태: 수정 완료. national v3.5, PWA 캐시 v394. 커밋·푸시 미실행.

## 2026-09-17 00:05:00 — 국대 우승 모달 결과 화면 닫기
- 요청: 우승 후 새 시즌 시작 버튼은 작동하지만 모달만 닫는 버튼이 없어 결과 화면으로 돌아갈 수 없는 문제 수정.
- 수행: 우승 모달에 `결과 화면으로` 버튼을 추가. 이 버튼은 다음 시즌·대기일·우승 결과를 바꾸지 않고 모달만 닫은 뒤 국대 종료 결과 화면을 다시 렌더링. 기존 `확인하고 다음 시즌 시작` 버튼은 유지.
- 변경 파일: `js/national.js`, `index.html`, `sw.js`, `tests/national_mode.test.cjs`, `.agents/progress.md`, `.agents/log.md`.
- 검증: 국대·정포지션·업적 회귀 테스트, JS·서비스 워커 문법 및 `git diff --check` 통과.
- 최종 상태: 수정 완료. national v3.6, PWA 캐시 v395. 커밋·푸시 미실행.

## 2026-09-17 00:15:00 — 국대 종료 공용 새 시즌 버튼
- 요청: 우승 모달을 닫아도 새 시즌 시작 경로가 남도록, 국대 대회 종료 후에만 리그·컵·챔스 등 경기 하위 네비게이션 아래에 새 시즌 시작 버튼 표시. 우승 축하 모달에서는 새 시즌 시작 버튼 제거 및 확인 버튼만 유지. 공용 버튼도 실제 다음날에만 시작.
- 수행: 하위 네비게이션 바로 아래에 공용 새 시즌 액션 바를 추가. 현재 시즌의 국대 대회가 종료되고 다음 시즌 대기 상태일 때만 표시하며, 종료 당일에는 가능한 날짜·차단 안내, 다음 날짜부터 새 시즌 시작 동작을 제공. 우승 모달의 기존 시작 버튼은 `확인`으로 바꾸어 결과 화면만 닫도록 수정.
- 변경 파일: `index.html`, `css/match.css`, `js/national.js`, `sw.js`, `tests/national_mode.test.cjs`, `.agents/progress.md`, `.agents/log.md`.
- 검증: 종료 당일 차단·다음 날짜 전환 국대 자동 테스트, 국대·정포지션·업적 회귀 테스트, JS·서비스 워커 문법 및 `git diff --check` 통과.
- 최종 상태: 수정 완료. national v3.7, style v2.0, PWA 캐시 v396. 커밋·푸시 미실행.

## 2026-09-17 00:25:00 — 국대모드 버튼 준비중 안내
- 요청: 국대모드 버튼 클릭 시 준비중 안내 표시.
- 수행: 경기 하위 네비게이션의 국대모드 버튼 클릭 연결을 `showNationalComingSoon()`으로 변경해 `🌏 국대 모드는 현재 준비 중입니다.` 토스트를 표시. 저장된 국대 상태·국대 종료 후 공용 새 시즌 전환 로직은 변경하지 않음.
- 변경 파일: `index.html`, `sw.js`, `tests/national_mode.test.cjs`, `.agents/progress.md`, `.agents/log.md`.
- 검증: 국대·정포지션·업적 회귀 테스트, JS·서비스 워커 문법 및 `git diff --check` 통과.
- 최종 상태: 수정 완료. PWA 캐시 v397. 커밋·푸시 미실행.

## 2026-09-17 — 작업 로그 확인
- 요청: 프로젝트 로그 확인.
- 수행: `.agents/agent.md`, 최신 작업 기록과 Git 최근 커밋·작업 트리를 확인.
- 변경 파일: `.agents/progress.md`, `.agents/log.md`.
- 검증: 최신 개발 이력은 2026-09-17 00:25의 국대모드 준비중 안내이며, 최근 커밋 `de97355 Add national tournament season flow`를 확인. 미커밋 변경은 사용자 파일 `콘솔코드.txt`뿐임을 확인.
- 최종 상태: 완료. 코드·데이터 변경 및 커밋·푸시는 수행하지 않음.

## 2026-09-17 — 리그 종료 모달 국대 이동 임시 차단
- 요청: 리그 종료 모달의 국대모드 이동을 임시로 막고 다음 시즌 재시작 버튼으로 연결.
- 수행: 트레블·리그 우승·일반 시즌 종료 모달의 버튼 문구를 `다음 시즌 시작`으로 통일. `closeChampModal()`에서 국대 대회 창·국대 탭을 열던 호출은 실행하지 않고 `startNextSeason()`을 직접 실행하도록 변경했으며, 기존 국대 전환 블록은 같은 함수에 주석으로 보존해 즉시 복원 가능.
- 변경 파일: `js/league.js`, `index.html`, `sw.js`, `tests/national_mode.test.cjs`, `.agents/progress.md`, `.agents/log.md`.
- 검증: 국대·정포지션·업적 회귀 테스트, `node --check js/league.js`, `node --check sw.js`, `git diff --check` 통과. 종료 모달에서 국대 진입 호출이 없고 세 버튼이 다음 시즌 시작 문구인지, 기존 전환 블록이 주석으로 보존됐는지 회귀 검사 추가.
- 최종 상태: 완료. league v4.5, PWA 캐시 v398. 커밋·푸시 미실행.

## 2026-09-17 — 퀴즈·포지션 변경 클라우드 저장 빈도 조정
- 요청: 단어 퀴즈의 일반 풀이와 포지션 변경은 포인트·카드 변경으로 보지 않고, 퀴즈 5문제 완료로 포인트가 증가한 경우만 즉시 저장.
- 원인: 카드·포인트 변경 감지의 업로드 기준값이 성공 저장 후 갱신되지 않아, 한 번 변경된 뒤 후속 일반 저장도 계속 즉시 업로드될 수 있었음. 카드 객체 전체를 비교해 보관·배치 관련 상태도 카드 변경으로 오인할 여지가 있었음.
- 수행: 즉시 업로드 판정을 카드 보유량·각성 시그니처와 포인트로 한정하고, 성공 업로드 뒤 해당 기준값을 갱신. 일반 퀴즈 진행 및 포지션 배치·해제는 지연 저장을 명시했으며, 퀴즈 완료 보상은 포인트 변화 감지로 즉시 저장을 유지.
- 변경 파일: `js/auth.js`, `quiz.js`, `js/squad.js`, `index.html`, `sw.js`, `tests/cloud_save_throttle.test.cjs`, `.agents/progress.md`, `.agents/log.md`.
- 검증: 신규 클라우드 저장 제한 테스트, 국대·정포지션·업적 회귀 테스트, `node --check js/auth.js`, `node --check quiz.js`, `node --check js/squad.js`, `node --check sw.js`, `git diff --check` 통과.
- 최종 상태: 완료. auth v2.75, quiz v1.4, squad v3.0, PWA 캐시 v399. 커밋·푸시 미실행.

## 2026-09-17 — 스즈키 자이온 스페셜 카드 추가
- 요청: 스즈키 자이온을 스페셜 등급 OVR 89로 추가.
- 수행: 일본 국적 GK `zion_suzuki`를 OVR 89 스페셜 카드로 등록하고 제공된 `player2/스즈키 자이온.webp`를 연결. 2026년 8월 Parma Calcio 공식 발표의 이적 정보를 기준으로 소속팀은 ASTON VILLA로 설정. 선수 데이터 스크립트 버전 및 PWA 캐시 갱신.
- 변경 파일: `player_data.js`, `index.html`, `sw.js`, `.agents/progress.md`, `.agents/log.md`.
- 검증: 카드 ID·등급·OVR·포지션·소속·이미지 경로 검증, `node --check player_data.js`, `node --check sw.js`, 클라우드 저장·국대·정포지션·업적 회귀 테스트 통과.
- 차단: `선수데이터.csv`가 열려 있어 변환 스크립트의 쓰기 권한 오류로 CSV 동기화 보류. 기존 조현우 미커밋 변경의 줄 끝 공백으로 전체 `git diff --check`는 해당 기존 행만 경고.
- 최종 상태: 카드 등록 완료. player_data v1.72, PWA 캐시 v400. CSV 파일 잠금 해제 후 재생성 필요, 커밋·푸시 미실행.

## 2026-09-17 — 구문 검사 및 main 푸시
- 요청: `player_data.js`를 포함한 현재 변경의 구문 검사 후 Git 푸시.
- 수행: 수정된 JavaScript 6개와 서비스 워커의 구문 검사, 클라우드 저장·국대·정포지션·업적 회귀 테스트를 실행. Windows CRLF 줄바꿈을 허용한 `git diff --check`도 통과 확인 후 현재 프로젝트 변경과 스즈키 자이온 이미지를 `main`에 커밋·푸시 진행.
- 변경 파일: `.agents/progress.md`, `.agents/log.md`.
- 검증: `node --check player_data.js`, `js/auth.js`, `quiz.js`, `js/squad.js`, `js/league.js`, `sw.js`; 테스트 4종 통과.
- 최종 상태: `main` 커밋·푸시 완료. `선수데이터.csv`는 파일 잠금 해제 후 별도 동기화 필요.

## 2026-09-17 — 국대 공격수 플레이스타일 및 편성 팝업 완료 버튼
- 요청: 국대 포메이션 설정에서 스트라이커·윙어 스타일을 편성 화면 상단에서 수정하고, 선수 배치 팝업 종료 버튼을 화면 중앙으로 조정. 스타일이 실제 골 성공 확률에 반영되는지 검증.
- 수행: 국대 상태에 포메이션별 LW·RW(`드리블 돌파`/`치고 달리기`)와 ST(`타겟맨`/`라인브레이커`) 스타일을 분리 저장하고, 편성 화면 상단에 3개 토글을 추가. 국대 매치 엔진이 이 전용 설정을 찬스 스탯과 스트라이커 히든 보너스에 전달하도록 변경. 기존 상단 X 대신 선수 선택 패널 하단 중앙에 `선수 배치 완료` 종료 버튼을 배치.
- 변경 파일: `js/national.js`, `js/national_squad.js`, `css/global.css`, `index.html`, `sw.js`, `tests/national_mode.test.cjs`, `.agents/progress.md`, `.agents/log.md`.
- 검증: 국대 스타일 토글 렌더링·저장·엔진 전달을 검증. 능력치가 다른 테스트 카드에서 LW의 드리블/스프린트, ST의 타겟맨/라인브레이커 변경이 각각 찬스 스탯과 `calculatePlayerScoreProb()` 최종 골 성공 확률을 변화시킴을 자동 테스트로 확인. 국대·클라우드 저장·정포지션·업적 회귀 테스트, `node --check js/national_squad.js`, `node --check js/national.js`, `node --check sw.js`, Windows CRLF 허용 `git diff --check` 통과.
- 최종 상태: 완료. national_squad v2.1, national v3.8, global css v2.9, PWA 캐시 v401. 커밋·푸시 미실행.

## 2026-09-17 — 국대 선수배치 팝업 구조 재배치
- 요청: 선수 배치 완료 버튼을 상단에 두고, 포지션별 스타일을 포메이션 설정이 아닌 선수 선택 페이지 상단에 배치. 팝업을 `선수 배치 완료 → 선수 스타일 → 선수 선택` 순서로 구성하고 관련 레이아웃 파일도 확인.
- 수행: 국대 편성 화면의 고정 스타일 토글을 제거했다. 드로어 최상단 중앙에 `선수 배치 완료` 버튼을 배치하고, LW·RW·ST 선택 시에만 해당 포지션의 스타일 토글을 드로어 콘텐츠 최상단에 렌더링한 뒤 `선수 선택` 목록을 표시하도록 변경했다. 기본 드로어 골격은 `css/squad.css`, 국대 전용 배치는 `css/global.css`, 동적 마크업은 `js/national_squad.js`가 담당함을 확인했다.
- 변경 파일: `js/national_squad.js`, `css/global.css`, `tests/national_mode.test.cjs`, `.agents/progress.md`, `.agents/log.md`.
- 검증: LW·ST에서 스타일 토글과 선택 목록의 순서, CM에서 스타일 미노출, 완료 버튼의 드로어 헤더 위치를 자동 테스트로 검증. 국대 스타일 변경이 실제 `calculatePlayerScoreProb()` 결과를 바꾸는 기존 수치 테스트를 유지했고, 국대·클라우드 저장·정포지션·업적 회귀 테스트, 변경 JS 문법 및 Windows CRLF 허용 `git diff --check` 통과.
- 최종 상태: 완료. 기존 릴리스 버전(national_squad v2.1, national v3.8, global css v2.9, PWA 캐시 v401)에 포함된 미커밋 변경이며, 커밋·푸시는 사용자 지시 대기.

## 2026-09-17 — 국대 선수배치 첨부 UI 적용 및 토글 재렌더링 제거
- 요청: 스타일 토글 시 페이지가 다시 로드되는 듯한 동작을 없애고, `대한민국 국적 · 실제 ST 포지션 카드만 표시됩니다.` 안내를 삭제. 이어서 제공한 참조 UI처럼 상단 제목·X 닫기·한 줄 스타일 설정·배치 해제·카드 목록 구조로 조정.
- 수행: 스타일 변경 함수에서 `renderNationalSquadEditor()` 호출을 제거해 드로어 전체 재렌더링을 중단했다. 저장 후 토글 상태와 우측 스타일명만 DOM에서 즉시 갱신하며, 토글 전환 애니메이션도 제거했다. 드로어 헤더는 `선수 배치하기 (포지션)`과 X 닫기 버튼으로 교체하고, LW/RW/ST의 한 줄 설정 영역·기존 배치 해제·카드 목록을 참조 UI 순서로 배치했다. 불필요한 국적·실제 포지션 안내와 별도 선수 선택 제목을 삭제했다.
- 변경 파일: `js/national_squad.js`, `css/global.css`, `index.html`, `sw.js`, `tests/national_mode.test.cjs`, `.agents/progress.md`, `.agents/log.md`.
- 검증: 스타일 변경 때 드로어 HTML이 다시 그려지지 않음을 자동 테스트로 확인. 포지션별 스타일 노출·X 닫기·안내 문구 제거, 실제 골 성공 확률 반영을 포함한 국대 테스트와 클라우드 저장·정포지션·업적 회귀 테스트, 변경 JS 문법 및 Windows CRLF 허용 `git diff --check` 통과.
- 최종 상태: 완료. national_squad v2.2, national v3.8, global css v2.9, PWA 캐시 v402. 커밋·푸시는 사용자 지시 대기.

## 2026-09-17 — 국대 선수 스타일 로컬·클라우드 저장 경로 확인
- 요청: 국대모드 선수별 스타일 설정이 로컬과 클라우드에 저장되는지 확인.
- 수행: 스타일 변경 함수가 국대 상태의 `wingerStyles`·`strikerStyles`를 갱신한 뒤 `saveNationalModeState()`를 호출하는 경로를 점검했다. 이 함수는 `fc_star_national_mode_state`에 즉시 로컬 저장하고, 인증·초기 동기화 완료 상태에서는 일반 클라우드 저장을 예약한다. 클라우드 전송 데이터의 `nationalModeState`는 전체 상태를 직렬화하므로 스타일 필드도 포함되며, 로그인 복원 시 같은 상태를 역직렬화해 로컬에도 되돌린다.
- 변경 파일: `tests/national_mode.test.cjs`, `.agents/progress.md`, `.agents/log.md`.
- 검증: LW를 `sprint`, ST를 `linebreaker`로 설정한 값이 로컬 저장값·클라우드 직렬화 데이터·역직렬화 복원값에 모두 동일하게 남는 회귀 테스트를 추가하고 통과. `node --check tests/national_mode.test.cjs`, 국대 테스트, Windows CRLF 허용 `git diff --check` 통과.
- 최종 상태: 확인 완료. 클라우드 저장은 스타일 변경만으로는 즉시 업로드하지 않고 기존 60초 제한의 일반 지연 저장을 따른다. 커밋·푸시는 사용자 지시 대기.

## 2026-09-17 — 국대 포메이션 피치 플레이스타일 배지
- 요청: 국대 포메이션 화면의 공격수 카드에도 제공된 참조 이미지처럼 플레이스타일 표시를 출력.
- 수행: 국대 편성 피치에서 LW·ST·RW 카드 우상단의 일반 포지션 배지를 현재 저장된 스타일 배지로 대체했다. 드리블 돌파는 초록 마법봉, 치고 달리기와 라인브레이커는 분홍 달리기·번개, 타겟맨은 금색 과녁 아이콘으로 표시한다. 다른 포지션은 기존 포지션 배지를 유지한다.
- 변경 파일: `js/national_squad.js`, `css/global.css`, `index.html`, `sw.js`, `tests/national_mode.test.cjs`, `.agents/progress.md`, `.agents/log.md`.
- 검증: 기본 LW·ST·RW 배지와 각 스타일 변경 후 배지 클래스·설명(치고 달리기·라인브레이커·드리블 돌파)을 자동 테스트로 확인. 국대·클라우드 저장·정포지션·업적 회귀 테스트, 변경 JS·서비스 워커 문법 및 Windows CRLF 허용 `git diff --check` 통과.
- 최종 상태: 완료. national_squad v2.3, global css v3.0, PWA 캐시 v403. 커밋·푸시는 사용자 지시 대기.

## 2026-09-17 — 재로그인 시 국대 스타일 복원 보강
- 요청: 스타일 변경 뒤 60초를 기다려 클라우드 업로드를 확인했음에도 재로그인 시 스타일이 기본값으로 돌아가는 문제 수정.
- 원인: 국대 스타일은 시즌 상태에 저장·전송됐지만, 로그인 뒤 국가별 국대 프리셋을 적용하거나 시즌 상태를 새로 만드는 경로에서 이를 독립적으로 다시 적용할 보장 장치가 없었음.
- 수행: 스타일 변경 시 현재 포메이션의 LW·RW·ST 설정을 국가별 `nationalSquadPresets`에도 저장했다. 해당 프리셋은 기존 클라우드 동기화 대상이며, 로그인·시즌 재생성 뒤 프리셋 적용 시 스타일값도 시즌 상태로 복원한다. 60초 저장 제한은 유지하고 스타일 변경을 강제 즉시 업로드하지 않는다.
- 변경 파일: `js/national_squad.js`, `index.html`, `sw.js`, `tests/national_mode.test.cjs`, `.agents/progress.md`, `.agents/log.md`.
- 검증: LW 스프린트·ST 라인브레이커 설정이 시즌 상태, 클라우드 직렬화 상태 및 국가별 프리셋에 저장되고, 새 시즌 상태를 만든 뒤 프리셋 적용으로 그대로 복원됨을 자동 테스트로 확인. 국대·클라우드 저장·정포지션·업적 회귀 테스트, 변경 JS·서비스 워커 문법 및 Windows CRLF 허용 `git diff --check` 통과.
- 최종 상태: 수정 완료. national_squad v2.5, PWA 캐시 v405. 커밋 `c66f48f` (`Refine national squad style settings`)로 `origin/main` 푸시 완료.

## 2026-09-17 — 국대 종료 다음 시즌 UI·경기 시작 폴백
- 요청: 국대모드 종료 상태에서 다음 시즌 진행 버튼이 나타나지 않는 문제 확인. 폴백으로 종료 상태의 경기 시작 버튼을 누르면 다음 시즌 진행 처리하고, 종료 당일에는 다음날 가능 토스트 출력.
- 원인: 기존 저장 상태에 `finished=true`여도 `seasonTransitionPending`이 누락되거나 false이면 다음 시즌 UI 표시 조건을 통과하지 못했다. 종료 뒤 남아 있는 예약 경기 버튼도 `finished` 상태에서 조용히 종료됐다.
- 수행: 종료된 대회 상태를 읽을 때 다음 시즌 대기로 자동 정규화하고 가능한 날짜가 없으면 다음날로 보정했다. 종료 패널에 자체 `다음 시즌 진행` 버튼을 추가하고, 상단 공용 버튼도 보강된 상태를 기준으로 표시한다. `startNationalMatchSimulation()`은 종료 상태에서 즉시 반환하지 않고 다음 시즌 진행 함수로 넘겨 당일 토스트·다음날 전환을 동일하게 적용한다.
- 변경 파일: `js/national.js`, `index.html`, `sw.js`, `tests/national_mode.test.cjs`, `.agents/progress.md`, `.agents/log.md`.
- 검증: 종료 상태의 버튼 노출·대기 상태 자동 보정, 종료 당일 `새 시즌은 YYYY-MM-DD부터 시작 가능합니다.` 토스트와 새 날짜의 다음 시즌 호출을 자동 테스트로 확인. 국대·클라우드 저장·정포지션·업적 회귀 테스트, 변경 JS·서비스 워커 문법 및 Windows CRLF 허용 `git diff --check` 통과.
- 최종 상태: 수정 완료. national v3.9, PWA 캐시 v406. 커밋·푸시는 사용자 지시 대기.

## 2026-09-17 — 국대 종료일 레코드 기반 다음 시즌 진행
- 요청: 국대 모드 종료 뒤 종료일 DB를 만들고, 해당 기록이 있으면 리그 페이지에서 날짜에 맞춰 다음 시즌을 진행하도록 알고리즘을 정리·구현. 국대 대회 건너뛰기 경로도 추가.
- 수행: `nationalModeState.seasonTransition`에 현재 리그 연도·대회 ID·완료 유형·`finishedOn`·`availableOn`·대기 상태를 저장했다. 대회 완료와 건너뛰기 모두 같은 전환 레코드를 만들며, 기존 종료 상태도 자동 이관한다. 리그 종료 모달은 국대모드로 이동하고, 리그 페이지의 전환 버튼은 가능 전에는 날짜만 안내하고 가능일부터 다음 시즌을 시작한다. 종료된 국대 화면의 경기 시작 폴백도 동일한 날짜 검사를 사용한다.
- 변경 파일: `js/national.js`, `js/league.js`, `app.js`, `index.html`, `css/match.css`, `style.css`, `sw.js`, `tests/national_mode.test.cjs`, `.agents/progress.md`, `.agents/log.md`.
- 검증: 국대 종료·건너뛰기 전환 레코드와 클라우드 직렬화, 구형 종료 데이터 이관, 당일 차단 토스트·가능일 시즌 전환을 자동 테스트. 국대·클라우드 저장·정포지션·업적 회귀 테스트 4종, 변경 JS·서비스 워커 문법, `git diff --check` 통과.
- 최종 상태: 완료. national v3.10, PWA 캐시 v408. 커밋·푸시는 사용자 지시 대기.

## 2026-09-17 — 리그 종료 모달 국대 대회 진행 및 건너뛰기 버튼 2종 제공
- 요청: 리그 종료 모달(`checkSeasonChampion()`)에 '다음 시즌 시작' 대신 [국대 대회 진행하기] 및 [국대 건너뛰기] 2개 버튼 모두 제공.
- 수행: `checkSeasonChampion()`의 트레블·리그 우승·일반 시즌 종료 모달에 `[🌏 국대 대회 진행하기]`(기존 `closeChampModal()`)와 `[⏭️ 국대 건너뛰기]`(`closeChampModalAndSkipNational()`)를 함께 배치. 건너뛰기 클릭 시 모달 닫기 후 `openNationalTournamentWindow()` 및 `skipNationalTournament()`를 실행하여 `seasonTransition` 건너뛰기 레코드를 생성하고 익일 대기 상태로 리그 페이지에 복귀.
- 최종 상태: 완료. league v4.6, PWA 캐시 v409. 커밋·푸시는 사용자 지시 대기.

## 2026-09-18 — 깃 푸시 및 작업 내역 원격 저장소 동기화
- 요청: 깃 푸시
- 수행: 국대 종료 및 건너뛰기 연동, 리그 종료 모달 2종 버튼 제공, 관련 UI 스타일 및 PWA 캐시(v409) 갱신 내역을 커밋하고 origin/main 브랜치에 푸시.
- 변경 파일: `js/league.js`, `js/national.js`, `app.js`, `index.html`, `style.css`, `css/match.css`, `sw.js`, `tests/national_mode.test.cjs`, `콘솔코드.txt`, `.agents/progress.md`, `.agents/log.md`.
- 검증: `git status`, `git diff --check`, origin/main 푸시 완료 확인.
- 최종 상태: 완료. origin/main 동기화 완료.

## 2026-09-18 — ooks12 계정 클라우드 데이터 수정 (시즌·국대 완료 및 오늘 가능일)
- 요청: ooks12 아이디를 다음 시즌 가능일을 오늘 날짜로 해서 데이터를 수정 (시즌 및 국대 대회를 모두 완료한 상태).
- 수행: Firestore `fc_star_users/ooks12` 문서의 `nationalModeState`를 2044년 올림픽 우승 완료(`finished: true`, `tournament: { id: "olympics", name: "올림픽", size: 32 }`, `championId: "KR"`, `finalResult: "우승"`, `seasonTransitionPending: true`, `nextSeasonAvailableDate: "2026-09-18"`, `seasonTransition: { leagueYear: 2044, tournamentId: "olympics", source: "completed", finishedOn: "2026-09-17", availableOn: "2026-09-18", status: "waiting" }`)로 갱신.
- 변경 파일: Firestore 원격 DB, `.agents/progress.md`, `.agents/log.md`.
- 검증: Firestore REST API를 통해 해당 필드가 정상 반영되었음을 조회·검증 완료.
- 최종 상태: 수정 완료.

## 2026-09-18 — son7 계정 클라우드 데이터 availableOn 수정 (어제 날짜로 변경)
- 요청: son7 계정도 available on 날짜를 어제 날짜로 수정.
- 수행: Firestore `fc_star_users/son7` 문서의 `nationalModeState` 내 `nextSeasonAvailableDate`를 `"2026-09-17"`, `seasonTransition.availableOn`을 `"2026-09-17"`, `finishedOn`을 `"2026-09-16"`으로 갱신.
- 변경 파일: Firestore 원격 DB, `.agents/progress.md`, `.agents/log.md`.
- 검증: Firestore REST API를 통해 해당 필드가 정상 반영되었음을 조회·검증 완료.
- 최종 상태: 수정 완료.

## 2026-09-19 — 국대모드 포메이션 페이지 건너뛰기 버튼 삭제
- 요청: 국대모드 포메이션 페이지에서 국대모드 건너뛰기 버튼은 삭제.
- 수행: `js/national.js`의 국대모드 포메이션 설정 뷰(`formationView`) 하단 액션 버튼 그룹(`national-tournament-actions`)에서 `[국대 대회 건너뛰기]` 버튼(`skipNationalTournament()`)을 제거. 리그 종료 모달의 건너뛰기 기능과 내부 함수는 보존하고, 포메이션 설정 시 건너뛰기 버튼이 노출되지 않도록 처리. `index.html` 내 `national.js` 버전을 `v3.11`로 상향하고 `sw.js`의 `CACHE_NAME`을 `fc-star-v410`으로 상향.
- 변경 파일: `js/national.js`, `index.html`, `sw.js`, `tests/national_mode.test.cjs`, `.agents/progress.md`, `.agents/log.md`.
- 검증: `tests/national_mode.test.cjs`에 포메이션 페이지 내 건너뛰기 버튼 부재 assertion 추가 및 전체 회귀 테스트 4종(`national_mode`, `achievements_reconciliation`, `cloud_save_throttle`, `position_match_goal_bonus`) 통과, `node --check` 문법 검사 통과.
- 최종 상태: 삭제 완료. national v3.11, PWA 캐시 v410.

## 2026-09-19 — 선수 데이터 스탯 변경 반영 및 깃 푸시
- 요청: playerdata.js 포함해서 깃 푸시.
- 수행: 사용자 편집에 따른 `player_data.js` 내 선수 스탯 변경(송범근 OVR 86 및 세부 스탯 상향, 콤파뇨 OVR 87, 조현우 DEF 90, 린가드 OVR 88 및 슈팅/패스/드리블 상향, 김승규 PAC/PAS/DRI 상향 등)을 확인하고 `선수데이터.csv`를 동기화. 앞서 작업한 국대 모드 포메이션 건너뛰기 버튼 삭제 내역과 함께 `index.html`(national.js v3.11, player_data.js v1.73), `sw.js`(CACHE_NAME fc-star-v411) 버전을 상향 후 main 브랜치에 커밋 및 원격 저장소(origin/main)로 푸시.
- 변경 파일: `player_data.js`, `선수데이터.csv`, `js/national.js`, `index.html`, `sw.js`, `tests/national_mode.test.cjs`, `.agents/progress.md`, `.agents/log.md`.
- 검증: `tests/national_mode.test.cjs` 등 회귀 테스트 4종 통과, `node --check` 자바스크립트 문법 검사 통과, `git -c core.whitespace=cr-at-eol diff --check` 통과.
- 최종 상태: main 브랜치 커밋 및 푸시 완료.

## 2026-09-19 — 슈퍼 손흥민(S손흥민) 신규 카드 생성
- 요청: 슈퍼 손흥민 카드 생성. 오버롤 94, 95 95 87 90 54 76, 슈퍼 손흥민.png 확인해서 연결.
- 수행: `player2/슈퍼 손흥민.png` 이미지 파일 존재를 확인하고, `player_data.js`에 슈퍼 등급 카드 `super_son`(표시명 `S손흥민`, OVR 94, LW, 대한민국, LA FC, super 등급, 오로라 테마, PAC 95 / SHO 95 / PAS 87 / DRI 90 / DEF 54 / PHY 76)을 신규 등록. `index.html` 내 `player_data.js?v=1.74`로 상향, `sw.js` 내 `CACHE_NAME`을 `fc-star-v412`로 상향하고 `선수데이터.csv`를 98명으로 동기화.
- 변경 파일: `player_data.js`, `선수데이터.csv`, `index.html`, `sw.js`, `.agents/progress.md`, `.agents/log.md`.
- 검증: `player_data.js` 및 `sw.js` 구문 검사(`node --check`), 전체 회귀 테스트 4종 통과, `git -c core.whitespace=cr-at-eol diff --check` 통과.
- 최종 상태: 등록 완료. player_data v1.74, PWA 캐시 v412. 커밋·푸시는 사용자 요청 시 진행 규칙에 따라 대기.

## 2026-09-19 — 선수 추가 및 CSV 동기화 스킬(add-player-card) 생성
- 요청: 방금 선수 추가 작업을 스킬화 해서 저장해줘. 불필요한 작업은 빼고, player_data.js 수정 및 csv 동기화 까지만. 커밋과 푸시는 제외.
- 수행: 신규 선수 카드 등록 및 CSV 동기화 워크스페이스 전용 스킬(`.agents/skills/add-player-card/SKILL.md`)을 작성. 선수 카드 객체 표준 규격, 8대 표준 포지션 준수 원칙, 등급별 테마 프리셋, PWA 캐시(index.html, sw.js) 버전 상향, `convert_js_to_csv.py` 실행을 통한 `선수데이터.csv` 동기화, 사용자 엑셀 파일 수정 금지 원칙, JS 구문 및 회귀 테스트 검증 절차, 커밋/푸시 제외 원칙을 체계적으로 정리하고 `.agents/agent.md`에 스킬 등록을 반영.
- 변경 파일: `.agents/skills/add-player-card/SKILL.md`, `.agents/agent.md`, `.agents/progress.md`, `.agents/log.md`.
- 검증: SKILL.md YAML frontmatter 및 서식 검증, 회귀 테스트 4종 및 `git -c core.whitespace=cr-at-eol diff --check` 통과.
- 최종 상태: 스킬 생성 완료. 커밋·푸시 제외.

## 2026-09-19 — 선수 추가 스킬 및 데이터 가이드에 CAM 포지션 추가
- 요청: 포지션에 CAM도 추가해줘.
- 수행: `.agents/skills/add-player-card/SKILL.md` 및 `player_data.js` 상단 주석의 포지션 표준 가이드라인을 기존 8개에서 9개 표준 포지션으로 갱신하고 `CAM` (공격형 미드필더 / AM)을 공식 포함.
- 변경 파일: `.agents/skills/add-player-card/SKILL.md`, `player_data.js`, `.agents/progress.md`, `.agents/log.md`.
- 검증: `player_data.js` 구문 검사(`node --check`) 통과, `git -c core.whitespace=cr-at-eol diff --check` 통과.
- 최종 상태: 완료.

## 2026-09-19 — 게임 내 CAM 표기를 AM으로 전환 (배치 및 내부 로직 100% 동일 유지)
- 요청: 게임내에서 CAM 표기를 AM으로 바꿀수 있을까? 표기만 바꾸고 배치가능 포지션 등은 동일하게 처리.
- 수행:
  1. `js/utils.js`에 전역 헬퍼 함수 `formatCardPosition(pos)`을 추가하여 `pos === 'CAM'`일 경우 `AM`을 반환하도록 설정.
  2. UI 표기 전환: 카드 전면(`card.js`), 카드 뒷면 및 미드필더 필터(`deck.js`), 스쿼드 교체 드로어/선수 선택 셀렉트/배치 토스트(`squad.js`), 국대 모드 피치 미니카드 배지(`national_squad.js`), 친선전 슈퍼카드 선택(`friendly.js`), 실시간 대전 에이스 표기(`realtime.js`), 어려움 모드 라벨(`app.js`) 등 모든 화면에서 `AM`으로 일관되게 표시.
  3. 로직 및 호환성 보존: `squad.js`(`isPositionCompatible`), `national_squad.js`(`isNationalPositionCompatible`), `app.js`(`VALID_POSITIONS`)에 `AM`과 `CAM`을 동등하게 상호 호환 배열로 보강하여 기존 DB의 `CAM` 카드와 피치 슬롯(`AM`), 전술 보너스, 득점 엔진이 100% 동일하게 작동하도록 보장.
  4. 버전 상향: `index.html` 내 스크립트 쿼리 파라미터(`utils.js?v=1.1`, `card.js?v=2.5`, `deck.js?v=2.8`, `squad.js?v=3.1`, `friendly.js?v=4.1`, `national_squad.js?v=2.6`, `realtime.js?v=2.4`, `app.js?v=3.5`) 및 `sw.js` 캐시(`fc-star-v413`) 상향.
  5. 문서화: `.agents/skills/add-player-card/SKILL.md`에 카드 등록 규격 `CAM` 작성 시 게임 내 `AM`으로 자동 표기된다는 가이드 반영.
- 변경 파일: `js/utils.js`, `js/card.js`, `js/deck.js`, `js/squad.js`, `js/national_squad.js`, `js/friendly.js`, `js/realtime.js`, `app.js`, `index.html`, `sw.js`, `.agents/skills/add-player-card/SKILL.md`, `.agents/progress.md`, `.agents/log.md`.
- 검증: JS 구문 검사(`node --check`) 9개 파일 통과, 회귀 테스트 4종(`national_mode`, `achievements_reconciliation`, `cloud_save_throttle`, `position_match_goal_bonus`) 전체 통과, `git -c core.whitespace=cr-at-eol diff --check` 공백 오류 없음 확인.
- 최종 상태: main 브랜치 커밋 및 푸시 완료. utils v1.1, card v2.5, deck v2.8, squad v3.1, friendly v4.1, national_squad v2.6, realtime v2.4, app v3.5, PWA 캐시 v413.

## 2026-09-19 — 박지성 카드 스탯·포지션 상향 반영, CSV 동기화 및 깃 푸시
- 요청: 깃푸시 (사용자의 player_data.js 내 박지성 카드 스탯 및 포지션 AM 변경 수동 편집 반영).
- 수행: `player_data.js` 내 박지성(`park_ji_sung`) 카드 스탯 변경(OVR 88 ➔ 89, position CM ➔ AM, PAC 87 ➔ 91, SHO 80 ➔ 88, PAS 85 ➔ 89, DRI 85 ➔ 90, DEF 82 ➔ 85, PHY 88 ➔ 82)을 확인하고, `convert_js_to_csv.py`를 실행하여 `선수데이터.csv` 98명을 최신 동기화. `index.html` 내 `player_data.js?v=1.75` 및 `sw.js` 내 `CACHE_NAME`을 `fc-star-v414`로 상향. main 브랜치에 커밋 및 원격 저장소(`origin/main`)로 푸시 완료.
- 변경 파일: `player_data.js`, `선수데이터.csv`, `index.html`, `sw.js`, `.agents/progress.md`, `.agents/log.md`.
- 검증: JS 구문 검사(`node --check`) 통과, 전체 회귀 테스트 4종(`national_mode`, `achievements_reconciliation`, `cloud_save_throttle`, `position_match_goal_bonus`) 통과, `git -c core.whitespace=cr-at-eol diff --check` 통과.
- 최종 상태: main 브랜치 커밋 및 푸시 완료. player_data v1.75, PWA 캐시 v414.

## 2026-09-20 — 부앙가 신규 전설 카드(OVR 91) 생성 및 동기화
- 요청: 부앙가 선수추가 전설카드 91으로 생성
- 수행:
  1. `player2/부앙가.webp` 이미지 파일 확인 및 스펙 설정(ID: `bouanga`, 이름: `부앙가`, OVR: 91, 포지션: `LW`, 국적: `Gabon`, 국기: `ga.png`, 클럽: `LA FC`, 등급: `legend`, 테마: 골드/블랙, 스탯: PAC 94 / SHO 91 / PAS 83 / DRI 89 / DEF 45 / PHY 78).
  2. `player_data.js` 내 신규 카드 객체 등록.
  3. `index.html` 내 `player_data.js?v=1.76`로 상향, `sw.js` 내 `CACHE_NAME`을 `fc-star-v415`로 상향.
  4. `convert_js_to_csv.py` 실행을 통해 `선수데이터.csv` 99명 자동 동기화.
- 변경 파일: `player_data.js`, `선수데이터.csv`, `index.html`, `sw.js`, `.agents/progress.md`, `.agents/log.md`.
- 검증: `player_data.js`, `sw.js` 구문 검사(`node --check`) 통과, 전체 회귀 테스트 4종 통과, `git -c core.whitespace=cr-at-eol diff --check` 통과.
- 최종 상태: 완료 (player_data v1.76, PWA 캐시 v415). Git 커밋/푸시는 사용자 요청 시 대기.

## 2026-09-20 — 엄지성 신규 스페셜 카드(OVR 88) 생성 및 황희찬·송민규 스탯 동기화
- 요청: 엄지성 오버롤 88, 스페셜등급으로 생성 (사용자 편집에 의한 황희찬/송민규 스탯 변경 사항 동시 반영)
- 수행:
  1. 사용자 편집 확인: 황희찬(OVR 88, PAC 90 / SHO 87 / PAS 78 / DRI 88 / DEF 52 / PHY 82), 송민규(OVR 88, special 등급, PAC 85 / SHO 87 / PAS 80 / DRI 91 / DEF 60 / PHY 79).
  2. `player2/엄지성.webp` 이미지 파일 확인 및 스펙 설정(ID: `eom_ji_sung`, 이름: `엄지성`, OVR: 88, 포지션: `LW`, 국적: `South Korea`, 국기: `kr.png`, 클럽: `SWANSEA`, 등급: `special`, 테마: 레드/네이비/핑크, 스탯: PAC 89 / SHO 86 / PAS 82 / DRI 89 / DEF 58 / PHY 76).
  3. `player_data.js` 내 신규 카드 객체 등록.
  4. `index.html` 내 `player_data.js?v=1.77`로 상향, `sw.js` 내 `CACHE_NAME`을 `fc-star-v416`으로 상향.
  5. `convert_js_to_csv.py` 실행을 통해 `선수데이터.csv` 100명 자동 동기화.
- 변경 파일: `player_data.js`, `선수데이터.csv`, `index.html`, `sw.js`, `.agents/progress.md`, `.agents/log.md`.
- 검증: `player_data.js`, `sw.js` 구문 검사(`node --check`) 통과, 전체 회귀 테스트 4종 통과, `git -c core.whitespace=cr-at-eol diff --check` 통과.
- 최종 상태: 완료 (player_data v1.77, PWA 캐시 v416).

## 2026-09-20 — 부앙가·엄지성 신규 카드 생성 및 선수 스탯 조정 원격 푸시
- 요청: 깃푸시
- 수행: 부앙가(전설 91) 및 엄지성(스페셜 88) 신규 카드 등록, 이미지 파일(`player2/부앙가.webp`, `player2/엄지성.webp`), 황희찬/송민규/엄지성 스탯 조정, `선수데이터.csv` 100명 동기화, `index.html` 및 `sw.js` PWA 캐시(v416) 갱신 내역을 main 브랜치에 커밋하고 원격 저장소(`origin/main`)로 푸시 완료.
- 변경 파일: `player2/부앙가.webp`, `player2/엄지성.webp`, `player_data.js`, `선수데이터.csv`, `index.html`, `sw.js`, `.agents/progress.md`, `.agents/log.md`.
- 검증: JS 구문 검사(`node --check`) 통과, 전체 회귀 테스트 4종 통과, `git diff --check` 통과, origin/main 푸시 완료.
- 최종 상태: 완료. origin/main 동기화 완료.

## 2026-09-20 — tomy0304 유저 2046년 시즌 38라운드 복원 및 개인 기록 설정
- 요청: tomy0304 아이디 진행상황을 2046년 시즌 38라운드로 되돌려줘 (1번 선택: 37라운드 1위 시뮬레이션 반영, 득점 1위 미토마 22골, 도움 1위 S기성용 15개)
- 수행:
  1. 원격 Firestore `fc_star_users/tomy0304` 원본 전체 데이터 사전 안전 백업(`scratch/tomy0304_backup.json`, 714KB).
  2. 2046 시즌 38라운드 복원 데이터 빌드:
     - `leagueYear`: 2046년 설정.
     - `leagueRound` 및 `leagueRoundEpl`: 38라운드(EPL 최종전, 상대: 크리스탈 팰리스) 설정.
     - `leagueTeams` 및 `leagueTeamsEpl`: EPL 20개 구단 37경기 시뮬레이션 순위표 구성 (리버풀 1위: 33승 3무 1패, 득점 75, 실점 11, 승점 102점 / 2위 맨체스터 시티 승점 83점).
     - `leaguePlayerStats` 및 `leaguePlayerStatsEpl`: 득점 1위 미토마(22골), 도움 1위 S기성용(15도움), 리버풀 선수단 75골/도움 배분 및 타 구단 주요 스타 선수 성적 반영.
     - `cupState` / `cupStateEpl` / `aclState` / `aclStateEpl` / `nationalModeState`: 연도를 2046년으로 동기화.
     - `updatedAt` / `lastSyncedUpdatedAt`: 최신 타임스탬프로 갱신.
  3. Firestore REST API PATCH 호출을 통해 대상 15개 필드만 선택적 안전 업데이트 실행.
- 변경 파일: `.agents/progress.md`, `.agents/log.md`, (원격 Firestore `fc_star_users/tomy0304` 문서).
- 검증:
  - Firestore REST API 응답 코드 200 확인.
  - 원격 서버 데이터 재조회 검증: 리버풀 1위(승점 102), 미토마 득점 1위(22골), S기성용 도움 1위(15도움), 리그 연도 2046년, 38R 설정 확인.
  - 기존 보유 카드(97종), 포인트(910 FP), 레벨(Lv.270), 19연속 우승 기록의 무결성 보존 확인.
- 최종 상태: 완료.

## 2026-09-20 — 리그 종료 모달 내 국대 모드 건너뛰기 버튼 제거
- 요청: 리그 종료 모달에서 국대 모드 건너뛰기(다음 시즌 시작하기) 버튼을 삭제해줘
- 수행:
  1. `js/league.js` 내 `checkSeasonChampion()`의 3개 축하/종료 모달 템플릿(트레블 달성 시, 리그 우승 시, 일반 순위 종료 시)에서 `closeChampModalAndSkipNational()` 호출 버튼(`<button class="btn-reset-quiz">국대 건너뛰기</button>`) 제거.
  2. '국대 대회 진행하기'(`<button class="btn-open-pack">`) 버튼만 단독 배치하여 리그 종료 시 국대 모드로 자연스럽게 유도.
  3. `index.html` 내 `league.js?v=4.7` 상향, `sw.js` 내 `CACHE_NAME`을 `fc-star-v417`로 상향.
  4. `tests/national_mode.test.cjs` 테스트 단언문 동기화(모달 내 건너뛰기 버튼 0개 검증).
- 변경 파일: `js/league.js`, `index.html`, `sw.js`, `tests/national_mode.test.cjs`, `.agents/progress.md`, `.agents/log.md`.
- 검증: Node 문법 검사(`--check`) 통과, 4개 전체 회귀 테스트 패스, `git diff --check` 통과.
- 최종 상태: 완료 (league v4.7, PWA 캐시 v417).

## 2026-09-20 — tomy0304 유저 오늘 경기수(matchTodayCount) 8경기로 수정
- 요청: tomy0304 아이디의 클라우드 데이터에서 오늘 경기수를 8경기로 수정해줘
- 수행:
  1. 원격 Firestore `fc_star_users/tomy0304` 문서의 `matchTodayCount`를 기존 10에서 8로 수정.
  2. 오늘 날짜(`matchLastDate: '2026. 9. 20.'`) 및 타임스탬프(`updatedAt`, `lastSyncedUpdatedAt`) 동기화 갱신.
- 변경 파일: `.agents/progress.md`, `.agents/log.md`, (원격 Firestore `fc_star_users/tomy0304` 문서).
- 검증: Firestore REST API 재조회 확인 (`matchTodayCount: 8`, `matchLastDate: '2026. 9. 20.'`, `leagueYear: 2046`, `leagueRound: 38`).
- 최종 상태: 완료.

## 2026-09-20 — 리그 종료 모달 수정, 컵/챔스 우승 콘솔코드 추가 및 원격 푸시
- 요청: 깃푸시
- 수행:
  1. `js/league.js` 내 리그 종료 모달 3종에서 '국대 건너뛰기' 버튼 제거 및 단독 버튼 UI 정돈.
  2. `index.html`(`league.js?v=4.7`) 및 `sw.js`(`fc-star-v417`) PWA 캐시 상향.
  3. `tests/national_mode.test.cjs` 테스트 단언문 동기화.
  4. `콘솔코드.txt`에 컵대회 및 챔피언스리그 즉시 우승 콘솔코드 추가.
  5. 변경 내역을 `main` 브랜치에 커밋하고 원격 저장소(`origin/main`)로 푸시 완료.
- 변경 파일: `index.html`, `js/league.js`, `sw.js`, `tests/national_mode.test.cjs`, `콘솔코드.txt`, `.agents/progress.md`, `.agents/log.md`.
- 검증: Node 문법 검사(`--check`) 통과, 4개 전체 회귀 테스트 패스, `git diff --check` 통과, origin/main 푸시 완료.
- 최종 상태: 완료 (origin/main 동기화 완료).

## 2026-10-31 — 신규 영단어 퀴즈 8개 세트(176단어, Lesson 1~8) 등록 및 PWA 캐시(v482) 동기화
- 요청: 단어 추가
- 수행:
  1. `WORD/` 폴더 내 신규 교재 단어 이미지 16장 분석 및 8개 세트(각 22단어, 총 176단어) 전사:
     - `261031` (Lesson 1, 22단어): 야행성 동물(갈라고원숭이)과 밤의 동물원 탐험 (`both` ~ `zoo`)
     - `261103` (Lesson 2, 22단어): 세계의 시차와 시간대 (`add` ~ `time zone`)
     - `261107` (Lesson 3, 22단어): 대기전력 절약과 전기 절약 (`again` ~ `watch`)
     - `261110` (Lesson 4, 22단어): 북극과 노르웨이의 백야 현상 (`between` ~ `visible`)
     - `261114` (Lesson 5, 22단어): 뒷마당 캠핑과 밤의 자연 소리 (`backyard` ~ `zip`)
     - `261117` (Lesson 6, 22단어): 영화의 소리를 만드는 폴리 아티스트 (`alive` ~ `town`)
     - `261121` (Lesson 7, 22단어): 천둥 번개와 거리 측정 과학 (`away` ~ `trick`)
     - `261124` (Lesson 8, 22단어): 프레리도그의 파수꾼과 천적 경고 (`alarm` ~ `warning`)
  2. `quiz_data.js`: `QUIZ_WORDS_BY_DATE` 객체에 8개 날짜 키 등록, `QUIZ_WORDS` 전역 통합 풀 하단에 추가(총 1,167단어로 확장).
  3. `.agents/skills/add-quiz-words/quiz_vocabulary_schedule.md`: 신규 스케줄러 그룹 8종 및 단어 목록, 총 단어 수(1,167단어) 최신화.
  4. `index.html`: `quiz_data.js?v=2.2` 스크립트 캐시 버전 상향.
  5. `sw.js`: PWA 서비스 워커 `CACHE_NAME = 'fc-star-v482'` 상향.
- 변경 파일: `quiz_data.js`, `index.html`, `sw.js`, `.agents/skills/add-quiz-words/quiz_vocabulary_schedule.md`, `.agents/progress.md`, `.agents/log.md`.
- 검증: 괄호 무결성({ }, [ ]), 세트별 22단어 정합성 검증, `QUIZ_WORDS` 총 단어 수(1,167개) 및 날짜 키(49개) 전수 일치 확인, PWA 캐시 버전 일치 확인, `git diff --check` 통과.
- 최종 상태: 완료 (quiz_data v2.2, PWA 캐시 v482).

## 2026-10-31 — 신규 영단어 퀴즈 8개 세트(176단어) 등록 내역 원격 main 푸시
- 요청: 깃푸시 진행
- 수행:
  1. 신규 영단어 8개 세트(176단어) 등록, `WORD/` 폴더 이미지 교체(기존 16장 삭제 및 신규 16장 추가), PWA 캐시(`sw.js`: `fc-star-v482`, `index.html`: `quiz_data.js?v=2.2`), 스케줄러 가이드 최신화 내역을 `main` 브랜치에 커밋(`25c7901`).
  2. 원격 저장소(`origin/main`)로 푸시 완료.
- 변경 파일: `WORD/*`, `quiz_data.js`, `index.html`, `sw.js`, `.agents/skills/add-quiz-words/quiz_vocabulary_schedule.md`, `.agents/progress.md`, `.agents/log.md`.
- 검증: 무결성 검증 100% 통과, `origin/main` 푸시 확인 (커밋: `25c7901`).
- 최종 상태: 완료 (origin/main 동기화 완료).
