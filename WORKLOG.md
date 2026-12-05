# WORKLOG

## 2026-12-04 · chrome-devtools MCP로 화면·콘솔 검수
- 한 일: 격리 크롬(임시 프로필)으로 375px·1280px에서 홈(테마 필터·검색·Areas·Essentials·언어 메뉴), 경복궁 장소 페이지(With kids·Going anyway·택시 주소 창), ko 홈·ja 소개·zh 남이섬을 클릭·측정. 실제 사이트 경복궁도 읽기만 확인.
- 고친 것: Essentials 카드 줄이 모바일에서 첫 카드가 화면 왼쪽 끝(0px)에 붙던 문제. `snap-x`+`px-4`인데 `scroll-padding`이 없어 브라우저가 16px 저절로 스크롤 → `scroll-px-4` 추가, Tailwind만 다시 만듦. 재검사: 첫 카드 16px(제목과 맞음), 데스크톱 3칸 그대로.
- 결과물: `app.js`(카드 줄 클래스), `tailwind.css`. 커밋은 안 함. 스크린샷은 `claude-chrome-devtools-mcp/screenshots/fvk-*.png`.
- 안 된 방법과 이유: 로컬 장소 페이지의 `/api/reports` 503 콘솔 오류는 로컬 `.env`에 Redis 연결이 없어서임(실제 사이트는 200, 콘솔 0건) → 고치지 않음. 상단 큐브·Klook·후원 링크는 클릭 통계·제휴 클릭이 실제로 쌓일 수 있어 누르지 않고 주소·코드만 확인.
- 다음 할 일: 커밋·배포 후 실제 사이트에서 Essentials 줄 다시 확인. legacy-scan(app.js) 3건은 기존 코드의 선택 개선(dialog 여는 방식 2건, `[...arr].sort` → `toSorted`)이라 보류. 첫 방문 안내 창(이전 7번)은 여전히 디자인 판단 대기.

## 2026-11-22 · SEO 4번: 소개 페이지 + 출처 공식 누리집 링크
- 한 일: /en·ko·zh·ja/about/ 소개 페이지(운영자: 이름·연락처 없이 "한국에 사는 한 사람의 독립 프로젝트" — 사용자 결정). 출처 기관 46곳의 공식 누리집을 직접 열어 확인해 링크 표(`source-links.js`)를 만들고, 메모 출처 줄·맨 아래 출처 목록에 링크. 메모 출처 300개 중 261개 연결.
- 결과물: `scripts/about-text.mjs`, `source-links.js`, `scripts/build-pages.mjs`, `app.js`, `index.html`, `ui-text.js`(aboutLink), `style.css`, README.
- 안 된 방법과 이유: 남산골한옥마을·명동대성당·서대문형무소역사관·노량진수산시장·수문장 교대의식은 응답 없음/되돌림/403 으로 확인 못 해 링크 안 검(브라우저로 열기도 허용 안 됨). 출처 기관 이름 번역은 공식 영문 이름을 잘못 옮길 위험이 있어 하지 않음.
- 다음 할 일: 올린 뒤 실제 사이트 확인. 확인 못 한 5곳은 사용자가 주소를 알려 주면 추가. 남은 SEO 5~7번.

## 2026-11-22 · SEO 1~3번 고침 (정보표 · 화면 밀림 · 숨은 글자)
- 한 일: 장소 페이지 240개에 JSON-LD(WebPage·TouristAttraction·BreadcrumbList), 첫 화면에 WebSite. 머리 부분(사진·지역·소개·언어 메뉴·뒤로 링크)을 HTML에 미리 넣고 날씨·판정 자리 잡기. 장소 페이지에서 첫 화면 덩어리 제거, 결제창·오류 글자는 HTML에서 비움.
- 결과물: `scripts/build-pages.mjs`, `index.html`, `app.js`(loadVerdict 끝에 자리 풀기), `style.css`(data-pending), README 개발 기록.
- 안 된 방법과 이유: 이 컴퓨터에서 CLS를 그냥 재면 0으로 나옴(빨라서 첫 화면 전에 다 그려짐) → "JS 끈 HTML vs JS 실행 후" 위치 비교로 바꿈. 영업시간 JSON-LD는 계절·공휴일 규칙이 많아 틀릴 수 있어 넣지 않음.
- 다음 할 일: 올린 뒤 실제 사이트 확인, 구글 리치 결과 테스트로 정보표 검사. 남은 SEO 4~7번(About 페이지·출처 링크, vercel.json 헤더·캐시, 홈 사진 썸네일, 첫 방문 안내 말풍선). 루트(/)에는 아직 숨은 빈 h1 이 하나 남아 있음(작은 문제).

## 2026-11-22 · SEO 전체 점검 (/seo audit)
- 한 일: 실제 사이트를 10개 분야(기술·글 품질·구조화 데이터·사이트맵·속도·화면·AI 검색·AI 에이전트·검색 의도·백링크)로 읽기 전용 점검. 종합 점수 약 61/100.
- 결과물: 이 파일과 대화 속 보고서. 측정 원본은 세션 임시 폴더(scratchpad)의 `en.json`·`gyeongbokgung.json`, 스크린샷은 `scratchpad/shots/`(임시라 사라질 수 있음).
- 안 된 방법과 이유: 구글 서치콘솔·실사용 속도(CrUX)는 API 키가 없어 못 봄. Lighthouse 에이전트 점수는 PSI 하루 한도 초과(429)로 못 잼. 백링크는 Moz/Bing 키 없고 Common Crawl에 아직 안 잡혀 "데이터 없음".
- 점검 보고 중 틀린 것: "privacy·terms 페이지 없음(404)"은 `/privacy`로 확인한 오류였음. 실제 `privacy.html`·`terms.html`·`refund.html`은 모두 200.
- 다음 할 일 (사용자가 고를 것):
  1. 장소 페이지 구조화 데이터(TouristAttraction + BreadcrumbList), 홈에 WebSite
  2. 장소 화면 CLS 0.53(“3 things to remember” 칸이 늦게 채워지며 밀림)·대표 사진을 HTML에 미리 넣기
  3. 장소 페이지 HTML에서 숨은 홈 제목 h1·오류 문구·결제창 문구 정리, 대표 사진 alt
  4. About(운영자·확인 방법) 페이지 4개 언어, 출처에 공식 누리집 링크
  5. vercel.json 보안 헤더·글꼴/사진 긴 캐시, /prototype/ 배포 제외, 슬래시 없는 주소 리다이렉트
  6. 홈 카드 사진 썸네일(WebP, 최대 913KB → 수십 KB)
  7. 첫 방문 안내 오버레이가 제목을 가림 — 디자인 판단 필요
