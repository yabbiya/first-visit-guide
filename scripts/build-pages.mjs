// 검색엔진용 페이지 만들기 (npm run build 의 두 번째 단계, build-index.mjs 다음에 실행)
//
// 장소 화면은 자바스크립트가 나중에 그려서, 검색엔진(특히 구글 외)은 내용을 거의 못 읽는다.
// 그래서 장소 × 언어마다 내용이 미리 들어간 HTML 을 만든다. 화면은 그 위에서 app.js 가 평소처럼 다시 그린다.
//   /en/                  언어별 첫 화면 (en·zh·ja·ko)
//   /en/gyeongbokgung/    장소 페이지 (제목·설명은 장소 데이터에서 자동)
//   /sitemap.xml          페이지 목록 (언어별 짝 표시 포함)
// 만든 파일은 깃허브에 올리지 않는다(.gitignore). Vercel 이 배포할 때마다 새로 만든다.
import { readFile, writeFile, mkdir, rm } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { ABOUT, ABOUT_UPDATED } from "./about-text.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://first-visit-korea-guide.vercel.app";
const read = f => readFile(join(ROOT, f), "utf8").then(s => s.replace(/^﻿/, ""));

// 화면과 같은 글자 사전·메모 순서 규칙을 그대로 쓴다 (규칙을 두 번 쓰지 않으려고)
const { UI, LANGS } = vm.runInNewContext(`${await read("ui-text.js")}\n;({ UI, LANGS })`);
const { rankMemos, placeFacts, factHTML } = vm.runInNewContext(`${await read("memo-rank.js")}\n;({ rankMemos, placeFacts, factHTML })`);
const { sourceUrl, sourceKind, sourceWhen, sourcesHTML } = vm.runInNewContext(`${await read("source-links.js")}\n;({ sourceUrl, sourceKind, sourceWhen, sourcesHTML })`);
const LANG_IDS = LANGS.map(l => l.id);
const HTML_LANG = { en: "en", zh: "zh-CN", ja: "ja", ko: "ko" };
const OG_LOCALE = { en: "en_US", zh: "zh_CN", ja: "ja_JP", ko: "ko_KR" };
const SEP = { en: ". ", zh: "。", ja: "。", ko: ". " };

const template = await read("index.html");
const places = JSON.parse(await read("places/index.json"));
const categories = JSON.parse(await read("places/categories.json"));

const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const url = (lang, id) => `${SITE}/${lang}/${id ? id + "/" : ""}`;
const tr = (lang, key, ...args) => {
  const v = UI[lang][key] ?? UI.en[key] ?? UI.ko[key];
  return typeof v === "function" ? v(...args) : v;
};
function cut(text, max) {
  return text.length <= max ? text : text.slice(0, max - 1).replace(/[\s,.·。、]+\S*$/, "") + "…";
}

// <head> 의 제목·설명·미리보기 태그를 페이지마다 바꾼다 (index.html 의 <title> ~ 글꼴 주석 사이)
function head({ lang, id, title, description }) {
  const alternates = [...LANG_IDS.map(l => `<link rel="alternate" hreflang="${HTML_LANG[l]}" href="${url(l, id)}">`),
    `<link rel="alternate" hreflang="x-default" href="${id ? url("en", id) : SITE + "/"}">`].join("\n");
  return `<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url(lang, id)}">
${alternates}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(tr(lang, "appName"))}">
<meta property="og:locale" content="${OG_LOCALE[lang]}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url(lang, id)}">
<meta property="og:image" content="${SITE}/og-image-2026-11b.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
`;
}

// 화면 코드가 필요할 때만 채우는 글자 (결제창·지도팩 창·코치마크·오류 안내).
// 2026-11-22 SEO 점검: 이 글자를 HTML 에 미리 넣었더니 검색엔진·AI 가 장소 페이지 본문에서
// "Unlock everything — $5", "Couldn't load this place" 를 함께 읽어 갔다. 그래서 HTML 에는 비워 두고,
// 실제로 쓸 때 app.js 의 applyStaticText() 가 채운다 (화면 동작은 그대로)
const RUNTIME_ONLY = k => /^(pw|ml|coach)/.test(k) || k === "error";

// 검색엔진용 정보표(JSON-LD). 페이지에 실제로 보이는 사실만 넣는다.
// 영업시간(openingHoursSpecification)은 넣지 않았다: 계절별 시간·공휴일 다음 날 휴무처럼
// 표에 담으면 틀리게 읽힐 수 있는 규칙이 많아서, 본문 문장에 맡긴다
const jsonld = obj => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, "\\u003c")}</script>\n`;

// index.html 을 바탕으로 한 페이지를 만든다: 언어, 기본 주소(/), 머리말, 화면 글자 번역, 미리 채운 내용
function page({ lang, id, title, description, fill, extraHead = "", place = false }) {
  let html = template
    .replace(/<html lang="[^"]*">/, `<html lang="${HTML_LANG[lang]}">`)
    // /en/gyeongbokgung/ 에서도 style.css·places/… 같은 상대 주소가 사이트 맨 위를 기준으로 열리게
    .replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<base href="/">')
    .replace(/<title>[\s\S]*?(?=<!-- 글꼴)/, head({ lang, id, title, description }) + extraHead)
    // 한국어 페이지만 프리텐다드를 불러온다 (다른 언어는 기기 글꼴)
    .replace("<!--ko-font-->", lang === "ko" ? `<link rel="stylesheet" data-ko-font href="${KO_FONT}">` : "")
    .replace('<script src="ui-text.js"></script>',
      `<script>window.FVG_PAGE = ${JSON.stringify(id ? { lang, place: id } : { lang })};</script>\n<script src="ui-text.js"></script>`);
  // 장소 페이지에는 첫 화면(장소 고르기) 덩어리를 통째로 뺀다.
  // 숨겨 둔 채로 남아 있으면 h1 이 2개("Should I go here today?" + 장소 이름)가 되고, 첫 화면 글이 장소 본문처럼 읽힌다.
  // 장소 페이지에서 "← 다른 장소"는 첫 화면 주소로 새로 이동하므로, 이 덩어리를 쓰는 코드(showPicker)는 장소 페이지에서 돌지 않는다
  if (place) {
    const start = html.indexOf("<!-- 장소 고르기 화면 -->"), end = html.indexOf("<!-- 장소 화면 -->");
    if (start < 0 || end < start) throw new Error("index.html 에서 첫 화면 덩어리의 시작·끝 표시를 찾지 못했어요.");
    html = html.slice(0, start) + html.slice(end);
  }
  // 언어 메뉴를 미리 채운다 (app.js applyStaticText 와 같은 모양). 예전엔 빈 칸이라
  // 자바스크립트를 안 돌리는 크롤러는 다른 언어 링크를 못 봤고, 버튼이 나중에 생기며 머리 줄 높이가 8px 바뀌었다
  const cur = LANGS.find(l => l.id === lang) ?? LANGS[0];
  html = html.replaceAll('<details class="langs" data-langs></details>',
    `<details class="langs" data-langs><summary aria-label="Language: ${esc(cur.label)}">${esc(cur.label)}</summary><nav aria-label="Language">${
      LANGS.map(l => `<a href="/${l.id}/${id ? id + "/" : ""}" hreflang="${l.id}"${l.id === lang ? ' aria-current="true"' : ""}>${esc(l.label)}</a>`).join("")}</nav></details>`);
  html = html.replaceAll('href="/en/about/" data-about', `href="/${lang}/about/" data-about`);
  // 장소 페이지의 "← 다른 장소" 링크도 처음부터 보이게 (그 언어 첫 화면으로)
  if (place) html = html.replace('<a class="back" id="back" href="./" hidden', `<a class="back" id="back" href="/${lang}/"`);
  // 화면 글자(data-i18n)를 그 언어로 미리 바꿔 둔다 (검색엔진이 영어 버튼 글자를 읽지 않게)
  html = html
    .replace(/(data-i18n="([\w.]+)"[^>]*>)[^<]*</g, (m, open, key) => {
      const [k, i] = key.split(".");
      if (RUNTIME_ONLY(k)) return `${open}<`;
      const v = i === undefined ? tr(lang, k) : tr(lang, k)?.[Number(i)];
      return typeof v === "string" ? `${open}${esc(v)}<` : m;
    })
    .replace(/(data-i18n-html="(\w+)">)[\s\S]*?(<\/p>)/g, (m, open, k, close) => open + (RUNTIME_ONLY(k) ? "" : tr(lang, k)) + close)
    .replace(/<[^>]*data-i18n-(ph|aria)="(\w+)"[^>]*>/g, tag => tag
      .replace(/placeholder="[^"]*"(?=[^>]*data-i18n-ph="(\w+)")/, (m, k) => `placeholder="${esc(tr(lang, k))}"`)
      .replace(/aria-label="[^"]*"(?=[^>]*data-i18n-aria="(\w+)")/, (m, k) => `aria-label="${esc(tr(lang, k))}"`));
  for (const [sel, value] of Object.entries(fill)) {
    const [from, to] = sel.split("|");
    if (!html.includes(from)) throw new Error(`index.html 에서 "${from}" 자리를 찾지 못했어요.`);
    html = html.replace(from, to.replace("$", () => value));
  }
  return html;
}

const memoText = (m, t) => ({ title: t?.memos?.[m.id]?.title ?? m.title, body: t?.memos?.[m.id]?.body ?? m.body });
// 화면(app.js memoHTML)과 같은 모양: 큰 번호 + 펼친 본문 (2026-11-15 아코디언 제거)
// 메모 출처 한 줄도 미리 넣는다 (2026-11-22): 공식 누리집이면 링크 — 검색엔진·AI 가 "어디서 확인했는지"를 읽을 수 있게
const memoSrc = (m, lang) => {
  if (!m.source) return "";
  const text = esc(lang === "ko" ? tr(lang, "source", m.source) : tr(lang, "sourceKind", UI[lang].srcKinds?.[sourceKind(m.source)] ?? "", sourceWhen(m.source)));
  const link = sourceUrl(m.source);
  return link ? `<a class="src" href="${esc(link)}" target="_blank" rel="noopener">${text}</a>` : `<span class="src">${text}</span>`;
};
const memoLi = (m, t, num, lang) => {
  const { title, body } = memoText(m, t);
  return `<li class="note${m.warn ? " warn" : ""}${m.pin ? " pin" : ""}"><span class="idx" aria-hidden="true">${String(num).padStart(2, "0")}</span><div class="n-body"><h3>${esc(title)}</h3><p>${esc(body)}</p>${memoSrc(m, lang)}</div></li>`;
};
// 한국어 웹폰트(프리텐다드)는 한국어 페이지에만 (app.js 의 KO_FONT 와 같은 주소)
const KO_FONT = "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css";

const out = [];   // { lang, id, updated }
for (const lang of LANG_IDS) await rm(join(ROOT, lang), { recursive: true, force: true });

for (const lang of LANG_IDS) {
  const foreign = lang !== "ko";
  // 언어별 첫 화면: 카테고리마다 장소 링크 (app.js 가 사진 카드로 다시 그린다)
  const sections = categories.map(c => {
    const list = places.filter(p => p.categories.includes(c.id));
    if (!list.length) return "";
    return `<section><h2>${esc(UI[lang].cats?.[c.id] ?? c.name)}</h2><ul>${list.map(p =>
      `<li><a href="/${lang}/${p.id}/">${esc(p.i18n?.[lang]?.name ?? p.name)}</a></li>`).join("")}</ul></section>`;
  }).join("");
  const homeTitle = `${tr(lang, "appName")} | ${tr(lang, "homeTag")}`;
  await mkdir(join(ROOT, lang), { recursive: true });
  await writeFile(join(ROOT, lang, "index.html"), page({
    lang, title: homeTitle, description: UI[lang].homeDesc ?? tr(lang, "sub"),
    extraHead: jsonld({
      "@context": "https://schema.org", "@type": "WebSite", "@id": `${SITE}/#website`,
      name: tr(lang, "appName"), url: url(lang), inLanguage: HTML_LANG[lang]
    }),
    fill: {
      '<div class="wrap" id="picker" hidden>|<div class="wrap" id="picker">': "",
      // 첫 화면에서는 숨은 장소 화면의 빈 제목 칸이 h1 로 남지 않게 (첫 화면의 h1 은 큰 제목 하나)
      '<h1 id="p-name"></h1>|<p id="p-name"></p>': "",
      '<div id="sections"></div>|<div id="sections">$</div>': sections
    }
  }));
  out.push({ lang });

  for (const { id } of places) {
    const place = JSON.parse(await read(`places/${id}/place.json`));
    const t = foreign ? JSON.parse(await read(`places/${id}/i18n.json`))[lang] : null;
    const name = t?.name ?? place.name;
    const { top, more } = rankMemos(place.memos, { kid: false, mustgo: false, foreign });
    // 제목·설명: "확인 필요" 표시가 있으면서 제목에 숫자가 든 메모는 뺀다 (확인 안 된 숫자가 검색 제목에 나가지 않게).
    // 처음엔 표시가 있는 메모를 모두 뺐더니, "예약 오픈 시각 확인 필요"가 붙은 "어린이박물관은 예약해야 들어가요"까지 빠졌다.
    // 그 메모에서 불확실한 건 시각뿐이고 "예약 필요"는 확실하므로, 숫자가 든 제목만 걸러낸다.
    const sure = [...top, ...more].filter(m => !((m.trust ?? []).length && /\d/.test(memoText(m, t).title)));
    const key = sure.find(m => m.pin) ?? sure[0];
    const colon = lang === "zh" || lang === "ja" ? "：" : ": ";
    const title = key ? `${name}${colon}${memoText(key, t).title} · ${tr(lang, "appName")}` : `${name} · ${tr(lang, "appName")}`;
    const description = cut(sure.slice(0, 3).map(m => memoText(m, t).title.replace(/[.。!！?？]$/, "")).join(SEP[lang]) + SEP[lang].trim(), foreign && lang !== "en" ? 90 : 160);
    const facts = placeFacts(place, t, UI[lang]).map(f => factHTML(f, esc)).join("");
    const fill = {
      '<div id="place" hidden>|<div id="place">': "",
      '<h1 id="p-name"></h1>|<h1 id="p-name">$</h1>': esc(name),
      '<dl class="facts" id="p-facts"></dl>|<dl class="facts" id="p-facts">$</dl>': facts,
      '<h2 id="brief-title"></h2>|<h2 id="brief-title">$</h2>': esc(tr(lang, "briefTitle", top.length)),
      '<ol class="brief-list" id="notes-top" aria-live="polite"></ol>|<ol class="brief-list" id="notes-top" aria-live="polite">$</ol>': top.map((m, i) => memoLi(m, t, i + 1, lang)).join(""),
      '<ul class="notes" id="notes-more"></ul>|<ul class="notes" id="notes-more">$</ul>': more.map((m, i) => memoLi(m, t, top.length + i + 1, lang)).join(""),
      '<footer id="footer"></footer>|<footer id="footer">$</footer>': [
        place.sources?.length ? `<span>${sourcesHTML(place.sources, x => tr(lang, "fSources", x), esc)}</span>` : "",
        place.updated ? `<span>${esc(tr(lang, "fUpdated", place.updated))}</span>` : "",
        `<span><a href="/${lang}/about/">${esc(tr(lang, "aboutLink"))}</a></span>`
      ].join("")
    };
    // 외국어 페이지: 택시용 한국어 이름·주소도 미리 넣는다 (한국어 이름으로 검색하는 사람도 찾게)
    if (foreign) Object.assign(fill, {
      '<small id="kr-title"></small>|<small id="kr-title">$</small>': esc(tr(lang, "krTitle")),
      '<b id="kr-name" lang="ko"></b>|<b id="kr-name" lang="ko">$</b>': esc(place.name),
      '<span id="kr-addr" lang="ko"></span>|<span id="kr-addr" lang="ko">$</span>': esc(place.address),
      // 택시 칩·번역 안내 줄도 미리 보이게 (나중에 나타나면 아래 메모 목록이 밀린다)
      '<button type="button" class="wx kr-open" id="kr-open" hidden>|<button type="button" class="wx kr-open" id="kr-open">': "",
      '<b id="kr-open-label"></b>|<b id="kr-open-label">$</b>': esc(tr(lang, "krOpen")),
      '<p class="ai-note" id="ai-note" hidden></p>|<p class="ai-note" id="ai-note">$</p>': esc(tr(lang, t?.memos ? "aiNote" : "notTranslated"))
    });

    // ----- 머리 부분을 미리 채운다 (2026-11-22 SEO 점검: 화면 밀림 CLS 0.53) -----
    // 예전엔 지역·소개 줄과 대표 사진을 app.js 가 나중에 넣어서, 사진이 나타나는 순간 아래 "꼭 기억할 것" 목록이 통째로 밀렸다.
    // app.js 는 같은 값을 다시 적을 뿐이라 화면은 그대로다
    const UIl = UI[lang];
    const cats = (place.categories ?? []).map(c => UIl.cats?.[c] ?? c);
    const credit = c => Object.entries(UIl.credits ?? {}).reduce((s, [ko, v]) => s.replaceAll(ko, v), c);
    const intro = t?.intro ?? place.intro ?? "";
    Object.assign(fill, {
      '<p class="p-kicker" id="p-kicker"></p>|<p class="p-kicker" id="p-kicker">$</p>': esc([t?.region ?? place.region, ...cats].filter(Boolean).join(" · ")),
      '<p class="p-intro" id="p-intro"></p>|<p class="p-intro" id="p-intro"$</p>': intro ? `>${esc(intro)}` : " hidden>"
    });
    const roman = places.find(p => p.id === id)?.i18n?.en?.name;
    if (lang === "ja" && roman) fill['<p class="p-roman" id="p-roman" hidden></p>|<p class="p-roman" id="p-roman">$</p>'] = esc(roman);
    if (place.reservation) fill['<span class="v-book" id="v-book" hidden></span>|<span class="v-book" id="v-book">$</span>'] = esc(`📅 ${UIl.vBook?.[place.reservation] ?? UI.en.vBook[place.reservation]}`);
    let extraHead = "";
    const photo = place.cover ? `places/${encodeURIComponent(id)}/${place.cover.file}` : "";
    if (place.cover) {
      const bg = `background-image:url(&quot;/${encodeURI(photo)}&quot;)${place.cover.position ? `;background-position:${esc(place.cover.position)}` : ""}`;
      Object.assign(fill, {
        '<figure class="p-photo" id="hero" hidden>|<figure class="p-photo" id="hero">': "",
        '<div class="p-photo-img" id="hero-img" role="img"></div>|<div class="p-photo-img" id="hero-img" role="img" $></div>': `aria-label="${esc(tr(lang, "photoOf", name))}" style="${bg}"`,
        '<a class="hero-credit" id="hero-credit" target="_blank" rel="noopener" hidden></a>|<a class="hero-credit" id="hero-credit" target="_blank" rel="noopener" $</a>':
          `href="${esc(place.cover.link)}">${esc(tr(lang, "photoCredit", credit(place.cover.credit), credit(place.cover.license)))}`
      });
      // 대표 사진은 CSS 배경이라 브라우저가 늦게 발견한다 → 머리말에서 가장 먼저 받으라고 알려 준다 (LCP)
      extraHead += `<link rel="preload" as="image" href="/${encodeURI(photo)}" fetchpriority="high">\n`;
    } else {
      // 사진 없는 장소: 머리를 포스터로 (app.js renderPlaceHeader 와 같은 모양)
      const main = place.categories?.[0] ?? "landmark";
      fill['<div id="place" hidden>|<div id="place" class="no-photo" style="--poster-ink: var(--cat-$-ink, var(--mast-accent))">'] = main;
      delete fill['<div id="place" hidden>|<div id="place">'];
      if (cats.length) fill['<p class="p-cats" id="p-cats" hidden></p>|<p class="p-cats" id="p-cats">$</p>'] = esc(cats.join(" · "));
    }

    // 검색엔진용 정보표: 이 페이지(WebPage) → 다루는 관광지(TouristAttraction) + 위치 경로(홈 → 장소)
    const pageUrl = url(lang, id);
    extraHead += jsonld({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebPage", "@id": `${pageUrl}#page`, url: pageUrl, name: title, description,
          inLanguage: HTML_LANG[lang], ...(place.updated ? { dateModified: place.updated } : {}),
          isPartOf: { "@type": "WebSite", "@id": `${SITE}/#website`, name: tr(lang, "appName"), url: `${SITE}/` },
          about: { "@id": `${pageUrl}#place` }, breadcrumb: { "@id": `${pageUrl}#breadcrumb` }
        },
        {
          "@type": "TouristAttraction", "@id": `${pageUrl}#place`, name,
          ...(name !== place.name ? { alternateName: place.name } : {}),
          ...(intro ? { description: intro } : {}),
          address: { "@type": "PostalAddress", streetAddress: place.address, addressCountry: "KR" },
          ...(place.lat && place.lon ? { geo: { "@type": "GeoCoordinates", latitude: place.lat, longitude: place.lon } } : {}),
          ...(photo ? { image: `${SITE}/${encodeURI(photo)}` } : {})
        },
        {
          "@type": "BreadcrumbList", "@id": `${pageUrl}#breadcrumb`,
          itemListElement: [
            { "@type": "ListItem", position: 1, name: tr(lang, "appName"), item: url(lang) },
            { "@type": "ListItem", position: 2, name, item: pageUrl }
          ]
        }
      ]
    });
    await mkdir(join(ROOT, lang, id), { recursive: true });
    await writeFile(join(ROOT, lang, id, "index.html"), page({ lang, id, title, description, fill, extraHead, place: true }));
    out.push({ lang, id, updated: place.updated });
  }
}

// 소개(About) 페이지: /en/about/ 등. 글은 about-text.mjs. 개인정보 안내(privacy.html)와 같은 단순한 글 화면(.legal)
for (const lang of LANG_IDS) {
  const A = ABOUT[lang];
  const title = `${A.title} · ${tr(lang, "appName")}`;
  const body = A.sections.map(([h, parts]) => `<h2>${esc(h)}</h2>\n${parts.map(p => Array.isArray(p)
    ? `<ul>${p.map(li => `<li>${esc(li)}</li>`).join("")}</ul>`
    : `<p>${p}</p>`).join("\n")}`).join("\n");   // <p> 안의 글은 개인정보 안내 링크(<a>)가 있어 그대로 넣는다 (about-text.mjs 는 직접 쓴 글)
  const html = `<!doctype html>
<html lang="${HTML_LANG[lang]}">
<head>
<meta charset="utf-8">
<base href="/">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
${head({ lang, id: "about", title, description: A.lead.replace("{n}", places.length) })}${jsonld({
    "@context": "https://schema.org", "@type": "AboutPage", url: url(lang, "about"), name: title,
    inLanguage: HTML_LANG[lang], dateModified: ABOUT_UPDATED,
    isPartOf: { "@type": "WebSite", "@id": `${SITE}/#website`, name: tr(lang, "appName"), url: `${SITE}/` }
  })}<link rel="preload" href="/fonts/newsreader-500.woff2" as="font" type="font/woff2" crossorigin>
${lang === "ko" ? `<link rel="stylesheet" href="${KO_FONT}">\n` : ""}<link rel="stylesheet" href="tailwind.css">
<link rel="stylesheet" href="style.css">
</head>
<body>
<main class="wrap legal">
  <p><a href="/${lang}/">${esc(A.back)}</a></p>
  <h1>${esc(A.title)}</h1>
  <p class="sub">${esc(A.updated(ABOUT_UPDATED))}</p>
  <p>${esc(A.lead.replace("{n}", places.length))}</p>
${body}
</main>
</body>
</html>
`;
  await mkdir(join(ROOT, lang, "about"), { recursive: true });
  await writeFile(join(ROOT, lang, "about", "index.html"), html);
  out.push({ lang, id: "about", updated: ABOUT_UPDATED });
}

// 사이트맵: 같은 장소의 언어별 페이지를 서로 짝지어 알려준다
const entry = ({ lang, id, updated }) => `  <url>
    <loc>${url(lang, id)}</loc>${updated ? `\n    <lastmod>${updated}</lastmod>` : ""}
${[...LANG_IDS.map(l => `    <xhtml:link rel="alternate" hreflang="${HTML_LANG[l]}" href="${url(l, id)}"/>`),
  `    <xhtml:link rel="alternate" hreflang="x-default" href="${id ? url("en", id) : SITE + "/"}"/>`].join("\n")}
  </url>`;
await writeFile(join(ROOT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${out.map(entry).join("\n")}
</urlset>
`);
console.log(`검색용 페이지 ${out.length}개(${LANG_IDS.length}개 언어) + sitemap.xml 만들었어요.`);
