// 소개(About) 페이지 글 — 4개 언어. build-pages.mjs 가 /en/about/ 등으로 만든다 (2026-11-22 SEO 점검 후 추가).
//
// 왜 만들었나: 점검에서 "누가 운영하는지, 어떻게 확인하는지"가 사이트 어디에도 없다는 지적을 받았다(신뢰 점수가 가장 크게 깎인 이유).
// 쓰는 원칙: 이 사이트가 실제로 하는 일만 적는다. 근거가 되는 곳 —
//   출처 원칙·표시(메모 출처 줄, 맨 아래 출처 목록, '확인 필요'·'후기 엇갈림' 칩), 번역(ui-text.js aiNote),
//   판정(verdict.js: 정기 휴무 + 기상청 날씨 + 관광공사 붐빔 예측), 사진(대표 사진 아래 출처·라이선스),
//   돈 버는 방법(privacy.html: 광고·추적 쿠키 없음, Klook 제휴, 후원 링크).
// 운영자: 사용자 결정(2026-11-22)으로 이름·연락처 없이 "한국에 사는 한 사람의 독립 프로젝트"로만 쓴다.
// 기능을 바꾸면 이 글도 같이 고친다. {n} 은 장소 수로 바뀐다.
export const ABOUT_UPDATED = "2026-11-22";

export const ABOUT = {
  en: {
    title: "About this guide",
    lead: "First Visit Korea helps first-time visitors decide whether a place in and around Seoul is worth going to today, and what to know before they arrive. It covers {n} places: palaces, museums, markets, parks and more.",
    sections: [
      ["Who makes it", ["It is an independent project made by one person living in Korea. It is not run by, or affiliated with, any government agency, tourism organization or the places listed here."]],
      ["How the notes are checked", [
        ["Official sources come first: each place's official website, the Korea Tourism Organization and the Seoul Metropolitan Government.",
         "News reports and visitors' posts are used only when official information is missing, and the note says so.",
         "Every note shows what kind of source it came from and when. Each place page also lists all of its sources and the date it was last updated.",
         "If something could not be fully confirmed, the note is marked “Needs checking”. If visitors report different things, it is marked “Mixed reviews”.",
         "Reviews and photos are not copied from map apps or social media.",
         "Notes are written in Korean and translated into English, Chinese and Japanese with the help of AI."]]],
      ["How “Should I go today?” works", ["The verdict combines the place's regular closed days, the weather forecast from the Korea Meteorological Administration and the crowd forecast from the Korea Tourism Organization. It is a guide, not a guarantee."]],
      ["Photos", ["Main photos come from public sources such as the Korea Tourism Organization and are used under their licenses (for example KOGL Type 1), or were taken by the site's maker. The source and license are shown under each photo."]],
      ["How the site is funded", ["There are no ads and no tracking cookies. Some booking links go to Klook as affiliate links: if you book through one, the site may earn a small commission at no extra cost to you. There is also an optional “Buy us a coffee” link. Details are in the <a href=\"privacy.html\">privacy notice</a>."]],
      ["Before you go", ["Opening hours and closures can change at short notice, for example for events or holidays. For anything important, check the place's official website before you go."]]
    ],
    updated: d => `Last updated: ${d}`,
    back: "← All places"
  },
  ko: {
    title: "이 안내서 소개",
    lead: "First Visit Korea는 한국에 처음 온 여행자가 서울과 근교의 장소를 \"오늘 가도 되는지\", 가기 전에 무엇을 알아야 하는지 판단하도록 돕는 안내서예요. 궁궐·박물관·시장·공원 등 {n}곳을 다뤄요.",
    sections: [
      ["누가 만드나요", ["한국에 사는 한 사람이 혼자 만드는 독립 프로젝트예요. 정부 기관, 관광 기관, 여기 소개한 장소 어느 곳과도 관계가 없어요."]],
      ["메모는 어떻게 확인하나요", [
        ["공식 자료를 먼저 봐요: 각 장소의 공식 누리집, 한국관광공사, 서울시.",
         "공식 자료에 없는 내용만 언론 보도나 방문 후기를 참고하고, 그렇다고 메모에 밝혀요.",
         "메모마다 어디서 언제 확인했는지 적고, 장소 화면 맨 아래에 전체 출처와 마지막 수정일을 적어요.",
         "확인이 덜 된 내용은 '확인 필요', 후기끼리 말이 다르면 '후기 엇갈림'으로 표시해요.",
         "지도 앱이나 SNS의 후기·사진을 옮겨 오지 않아요.",
         "메모는 한국어로 쓰고, 영어·중국어·일본어는 AI의 도움을 받아 번역해요."]]],
      ["\"오늘 가도 될까?\" 판정은 이렇게 해요", ["장소의 정기 휴무일, 기상청 날씨 예보, 한국관광공사 붐빔 예측을 함께 봐요. 참고용이고, 보장하지는 않아요."]],
      ["사진", ["대표 사진은 한국관광공사 같은 공공 자료를 이용 조건(예: 공공누리 제1유형)에 맞게 쓰거나 운영자가 직접 찍었어요. 사진 아래에 출처와 이용 조건을 적어요."]],
      ["운영 비용은 어떻게 마련하나요", ["광고와 추적 쿠키는 없어요. 일부 예약 링크는 Klook 제휴 링크라서, 그 링크로 예약하면 여행자 추가 부담 없이 사이트가 작은 수수료를 받을 수 있어요. 원하는 분만 누르는 '커피 한 잔 후원' 링크도 있어요. 자세한 내용은 <a href=\"privacy.html\">개인정보 안내(영어)</a>에 있어요."]],
      ["가기 전에", ["영업시간과 휴무는 행사나 공휴일 때문에 갑자기 바뀔 수 있어요. 중요한 일정이라면 가기 전에 그 장소의 공식 누리집을 한 번 더 확인해 주세요."]]
    ],
    updated: d => `마지막 수정: ${d}`,
    back: "← 장소 목록"
  },
  zh: {
    title: "关于本指南",
    lead: "First Visit Korea 帮助第一次来韩国的游客判断首尔及周边的地点“今天值不值得去”，以及出发前需要知道什么。目前收录{n}个地点，包括宫殿、博物馆、市场、公园等。",
    sections: [
      ["由谁制作", ["这是一位住在韩国的个人独立制作的项目，与任何政府机构、旅游机构以及本站介绍的地点均无关联。"]],
      ["笔记如何核实", [
        ["优先参考官方资料：各地点的官方网站、韩国观光公社和首尔市政府。",
         "只有在官方资料没有相关信息时，才参考新闻报道或游客分享，并在笔记中注明。",
         "每条笔记都会注明出处类型和时间，每个地点页面底部也会列出全部出处和最后更新日期。",
         "尚未充分确认的信息标为“待确认”，游客说法不一的标为“评价不一”。",
         "不搬运地图App或社交媒体上的评价和照片。",
         "笔记用韩语撰写，英文、中文、日文版本借助AI翻译。"]]],
      ["“今天能去吗？”如何判断", ["综合地点的固定休息日、韩国气象厅的天气预报和韩国观光公社的拥挤度预测。仅供参考，不作保证。"]],
      ["照片", ["主图来自韩国观光公社等公共资料，并按其许可条件使用（例如 KOGL 第1类），或由本站作者自行拍摄。每张照片下方都注明了出处和许可。"]],
      ["网站如何维持", ["本站没有广告，也不使用追踪Cookie。部分预订链接是Klook的联盟链接：通过这些链接预订，本站可能获得少量佣金，您无需多付费用。另外还有一个可自愿点击的“请我们喝杯咖啡”链接。详情见<a href=\"privacy.html\">隐私说明（英文）</a>。"]],
      ["出发前", ["开放时间和休息日可能因活动或节假日临时变动。重要行程请在出发前再查看一次该地点的官方网站。"]]
    ],
    updated: d => `最后更新：${d}`,
    back: "← 全部地点"
  },
  ja: {
    title: "このガイドについて",
    lead: "First Visit Korea は、初めて韓国を訪れる旅行者が、ソウルとその近郊のスポットに「今日行くべきか」、そして行く前に何を知っておくべきかを判断するためのガイドです。宮殿・博物館・市場・公園など{n}か所を紹介しています。",
    sections: [
      ["運営者について", ["韓国に住む一人の個人が作っている独立したプロジェクトです。政府機関や観光機関、掲載しているスポットとは一切関係ありません。"]],
      ["メモの確認方法", [
        ["公式情報を最優先にしています：各スポットの公式サイト、韓国観光公社、ソウル市。",
         "公式情報にない内容だけ報道や旅行者の口コミを参考にし、その旨をメモに明記しています。",
         "各メモには出典の種類と時期を記し、スポットのページ下部にはすべての出典と最終更新日を載せています。",
         "十分に確認できていない情報には「要確認」、口コミで内容が分かれるものには「口コミが分かれる」と表示しています。",
         "地図アプリやSNSの口コミ・写真は転載しません。",
         "メモは韓国語で書き、英語・中国語・日本語はAIの助けを借りて翻訳しています。"]]],
      ["「今日行ける？」の判定", ["スポットの定休日、韓国気象庁の天気予報、韓国観光公社の混雑予測を組み合わせています。目安であり、保証するものではありません。"]],
      ["写真", ["メインの写真は韓国観光公社などの公共資料を利用条件（例：KOGL 第1類型）に沿って使っているか、運営者が撮影したものです。各写真の下に出典と利用条件を記しています。"]],
      ["運営費について", ["広告やトラッキングCookieはありません。一部の予約リンクはKlookのアフィリエイトリンクで、そこから予約すると追加料金なしでサイトに少額の手数料が入ることがあります。任意の「コーヒー1杯で応援」リンクもあります。詳しくは<a href=\"privacy.html\">プライバシーについて（英語）</a>をご覧ください。"]],
      ["お出かけの前に", ["営業時間や休業日はイベントや祝日などで急に変わることがあります。大切な予定の前には、スポットの公式サイトをもう一度ご確認ください。"]]
    ],
    updated: d => `最終更新：${d}`,
    back: "← スポット一覧"
  }
};
