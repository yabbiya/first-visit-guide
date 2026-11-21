// 출처 이름 → 공식 누리집 첫 화면 주소 (2026-11-22 SEO 점검 후 추가).
// 메모 출처는 "궁능유적본부 누리집 관람요금·해설안내(2026-11 확인)"처럼 이름만 적혀 있어서,
// 기관 이름이 들어 있으면 그 기관의 공식 누리집으로 링크를 건다. 화면(app.js)과 빌드(build-pages.mjs)가 함께 쓴다.
//
// 규칙
// - 주소는 지어내지 않는다: 2026-11-22 에 직접 열어 보고 응답·페이지 제목이 그 기관인 것만 넣었다.
// - 세부 페이지가 아니라 첫 화면 주소: 세부 주소는 저장해 둔 적이 없고, 누리집 개편 때 쉽게 깨진다.
// - 확인 못 한 곳은 넣지 않는다(링크 없이 이름만 보인다):
//   남산골한옥마을·명동대성당·서대문형무소역사관(응답 없음 또는 같은 주소로 계속 되돌림),
//   노량진수산시장(자동 접속 차단 403), 수문장 교대의식(응답 없음)
// - 위에서부터 먼저 맞는 것을 쓴다: "한국관광공사 영문"이 "한국관광공사"보다, "코엑스 아쿠아리움"이 "코엑스"보다 먼저.
const SOURCE_LINKS = [
  // "VISIT SEOUL 남대문시장 관광안내소"는 시장 누리집이 아니라 VISIT SEOUL 이 출처라서 맨 앞에
  ["VISIT SEOUL", "https://www.visitseoul.net/"],
  ["서울관광재단", "https://www.visitseoul.net/"],   // "서울관광재단 Visit Seoul"(같은 누리집, 대소문자만 다름)
  ["궁능유적본부", "https://royal.khs.go.kr/"],
  ["국립현대미술관", "https://www.mmca.go.kr/"],
  ["서울의 공원", "https://parks.seoul.go.kr/"],
  ["청계천", "https://www.sisul.or.kr/open_content/cheonggye/"],
  ["서울시설공단", "https://www.sisul.or.kr/"],
  ["국립고궁박물관", "https://www.gogung.go.kr/"],
  ["광화문광장", "https://gwanghwamun.seoul.go.kr/"],
  ["서울숲", "https://seoulforest.or.kr/"],
  ["하이커 그라운드", "https://hikr.visitkorea.or.kr/"],
  ["국립중앙박물관", "https://www.museum.go.kr/"],
  ["남대문시장", "https://namdaemunmarket.co.kr/"],
  ["서울스카이", "https://seoulsky.lotteworld.com/"],
  ["코엑스 아쿠아리움", "https://www.visitsealife.com/coex-seoul/"],
  ["국립민속박물관", "https://www.nfm.go.kr/"],
  ["리움미술관", "https://www.leeumhoam.org/"],
  ["서울시립미술관", "https://sema.seoul.go.kr/"],
  ["전쟁기념관", "https://www.warmemo.or.kr/"],
  ["서울역사박물관", "https://museum.seoul.go.kr/"],
  ["남이섬", "https://www.namisum.com/"],
  ["한강공원", "https://hangang.seoul.go.kr/"],
  ["아침고요수목원", "https://www.morningcalm.co.kr/"],
  ["올림픽공원", "https://www.ksponco.or.kr/olympicpark/"],
  ["운현궁", "https://www.unhyeongung.or.kr/"],
  ["한국민속촌", "https://www.koreanfolk.co.kr/"],
  ["노들섬", "https://nodeul.org/"],
  ["더현대 서울", "https://www.ehyundai.com/"],
  ["서울랜드", "https://seoulland.co.kr/"],
  ["한양도성", "https://seoulcitywall.seoul.go.kr/"],
  ["광장시장", "http://www.kwangjangmarket.co.kr/"],   // https 로는 열리지 않아 http 그대로
  ["서울대공원", "https://grandpark.seoul.go.kr/"],
  ["수원시", "https://www.suwon.go.kr/"],
  ["조계사", "https://www.jogyesa.kr/"],
  ["코엑스", "https://www.coex.co.kr/"],
  ["국립과천과학관", "https://www.sciencecenter.go.kr/"],
  ["국립공원공단", "https://www.knps.or.kr/"],
  ["에버랜드", "https://www.everland.com/"],
  ["한국관광공사 영문", "https://english.visitkorea.or.kr/"],
  ["한국관광공사", "https://korean.visitkorea.or.kr/"],
  ["대한민국 구석구석", "https://korean.visitkorea.or.kr/"],
  ["내 손안에 서울", "https://mediahub.seoul.go.kr/"]
];
function sourceUrl(src) {
  return SOURCE_LINKS.find(([name]) => String(src).includes(name))?.[1] ?? "";
}

// 출처의 종류 (외국어 화면의 "Source: Official website · 2026-11"). 원래 app.js 에 있던 것을 빌드도 쓰도록 여기로 옮겼다.
// 여러 출처가 섞이면 가장 믿을 만한 것을 고른다: 공식 누리집 > 관광공사 > 서울시 소식 > 언론 > 방문 후기·안내 글
function sourceKind(src) {
  if (/누리집|공식|발표|궁능유적본부|VISIT SEOUL|관광안내소/.test(src)) return "official";
  if (/한국관광공사|대한민국 구석구석/.test(src)) return "kto";
  if (/내 손안에 서울|서울시/.test(src)) return "city";
  if (/언론|보도|신문|기사/.test(src)) return "news";
  return "visitor";
}
// 출처 안의 마지막 날짜(연 또는 연-월)
function sourceWhen(src) {
  const date = [...String(src).matchAll(/(20\d\d)(?:[-년.]\s?(\d{1,2}))?/g)].pop();
  return date ? (date[2] ? `${date[1]}-${date[2].padStart(2, "0")}` : date[1]) : "";
}
// 맨 아래 출처 목록: "Sources (in Korean): A, B, C." 에서 기관 이름마다 공식 누리집 링크를 건다.
// tpl 은 ui-text 의 fSources(문구 틀), esc 는 글자 안전 처리 함수
function sourcesHTML(list, tpl, esc) {
  const MARK = "\u0001";
  const [before, after = ""] = tpl(MARK).split(MARK);
  const items = list.map(s => {
    const url = sourceUrl(s);
    return url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(s)}</a>` : esc(s);
  });
  return esc(before) + items.join(", ") + esc(after);
}
