# WORKLOG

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
