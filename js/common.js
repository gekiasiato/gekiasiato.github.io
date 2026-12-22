/* =====================================================================
   劇団あしあと 共通プログラム（全ページで使います）
   ・データ（data/*.json）の読み込み
   ・共通のヘッダー／フッターの表示（ここ1か所で全ページ分を管理）
   ・公演の「状態」の判定（公演未定／情報解禁／予約受付中／終演直後）
   ※ ふだんの更新では触らなくて大丈夫です。更新は data フォルダの中の JSON だけ。
   ===================================================================== */
(function () {
  "use strict";

  const ext = 'target="_blank" rel="noopener"';
  const $ = (sel, root = document) => root.querySelector(sel);
  const list = (a) => (Array.isArray(a) ? a : []);
  const img = (f) => (f ? `images/${f}` : "");
  const pad = (n) => String(n).padStart(2, "0");

  /* ---------- 公演の「状態」（data/shows.json の status に書く言葉） ---------- */
  const STATUS = {
    "公演情報解禁": "announced", "解禁": "announced", announced: "announced",
    "予約受付中": "reservation", "予約中": "reservation", reservation: "reservation",
    "終演直後": "afterglow", afterglow: "afterglow",
    "過去公演": "finished", "終了": "finished", finished: "finished",
  };

  /* ---------- データ読み込み ---------- */
  async function getJSON(path) {
    const res = await fetch(path, { cache: "no-cache" });   // 更新が（ほぼ）すぐ反映されるよう、毎回確認する
    if (!res.ok) throw new Error(`${path} を読み込めませんでした（${res.status}）。ファイル名と場所を確認してください。`);
    const text = await res.text();
    try { return JSON.parse(text); }
    catch (e) {
      throw new Error(`${path} の書き方にミスがあります。カンマ「,」や「"」の付け忘れ・書きすぎがないか確認してください。（${e.message}）`);
    }
  }

  const fiscalYear = (dateStr) => {
    const m = String(dateStr || "").match(/^(\d{4})[-./](\d{1,2})/);
    if (!m) return 0;
    return +m[2] >= 4 ? +m[1] : +m[1] - 1;
  };
  const dateDots = (dateStr) => {
    const m = String(dateStr || "").match(/^(\d{4})[-./](\d{1,2})(?:[-./](\d{1,2}))?/);
    return m ? `${m[1]}.${pad(m[2])}${m[3] ? "." + pad(m[3]) : ""}` : "";
  };

  function normalizeShow(raw, now) {
    const s = Object.assign({}, raw);
    const key = STATUS[String(s.status || "").trim()];
    s.unknownStatus = !key;
    s.state = key || "finished";
    s.titlePlain = String(s.title || "").replace(/<[^>]*>/g, "");
    s.dateKey = String(s.date || "0000-00-00");
    s.year = fiscalYear(s.date);
    s.dateShort = dateDots(s.date);
    s.dateLine = (s.dateText || "").split("<br>")[0] || s.dateShort;
    s.placeName = (s.place || "").split("<br>")[0];
    s.url = `stage.html?id=${encodeURIComponent(s.id || "")}`;
    /* 予約ボタンを出す条件：予約受付中 ＋ 予約URLがある ＋ 締切（reserveUntil）を過ぎていない */
    let open = s.state === "reservation" && !!s.reserveUrl;
    if (open && s.reserveUntil) {
      const t = new Date(String(s.reserveUntil).replace(" ", "T"));
      if (!isNaN(t) && now > t) open = false;
    }
    s.reserveOpen = open;
    return s;
  }

  async function loadAll() {
    const [site, shows, news] = await Promise.all([getJSON("data/site.json"), getJSON("data/shows.json"), getJSON("data/news.json")]);
    const now = new Date();
    const all = list(Array.isArray(shows) ? shows : shows && shows.shows).map((s) => normalizeShow(s, now))
      .sort((a, b) => b.dateKey.localeCompare(a.dateKey));                       // 新しい順
    const upcoming = all.filter((s) => s.state === "announced" || s.state === "reservation")
      .sort((a, b) => a.dateKey.localeCompare(b.dateKey));                       // 近い順
    const next = upcoming[0] || null;
    const afterglow = all.find((s) => s.state === "afterglow") || null;
    const past = all.filter((s) => s.state === "afterglow" || s.state === "finished");
    const reserve = next && next.reserveOpen ? next : null;
    const mode = next ? (reserve ? "reservation" : "announced") : afterglow ? "afterglow" : "none";
    return { site, news: list(news), shows: all, next, afterglow, past, reserve, mode };
  }

  /* ---------- 小さな部品 ---------- */
  const footSvgDefs = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
    <g id="foot"><ellipse cx="0" cy="8" rx="9" ry="13"/><circle cx="-7" cy="-11" r="3"/><circle cx="-1" cy="-14" r="3.2"/><circle cx="5" cy="-12" r="2.8"/><circle cx="9" cy="-7" r="2.4"/></g></defs></svg>`;
  /* あしあと：左から順に歩くように現れる（動きは css の .footsteps use） */
  function footsteps(n = 9, cls = "") {
    let h = "";
    for (let i = 0; i < n; i++) {
      const up = i % 2 === 1;
      h += `<use href="#foot" style="--i:${i}" transform="translate(${30 + i * 44} ${up ? 22 : 38}) rotate(${80 + (up ? 2 : -2)})${up ? " scale(-1 1)" : ""}"/>`;
    }
    return `<svg class="footsteps ${cls}" viewBox="0 0 ${60 + n * 44} 60" aria-hidden="true" focusable="false">${h}</svg>`;
  }
  const svgIcon = (inner) => `<svg class="sns-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${inner}</svg>`;
  const ICONS = {
    instagram: svgIcon(`<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.4" cy="6.6" r="1.3" fill="currentColor"/>`),
    x: svgIcon(`<path fill="currentColor" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>`),
    note: svgIcon(`<path d="M6 19V8.8A2.8 2.8 0 0 1 8.8 6h6.4A2.8 2.8 0 0 1 18 8.8V19" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>`),
    youtube: svgIcon(`<rect x="2.5" y="5.5" width="19" height="13" rx="3.6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 9.2v5.6l5-2.8z" fill="currentColor"/>`),
    mail: svgIcon(`<rect x="2.5" y="5" width="19" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>`),
  };
  function contactLinks(site) {
    const c = site.contact || {}, out = [];
    if (c.instagram && c.instagram.url) out.push({ href: c.instagram.url, name: "Instagram", sub: c.instagram.id, out: true, icon: ICONS.instagram });
    if (c.x && c.x.url) out.push({ href: c.x.url, name: "X", sub: c.x.id, out: true, icon: ICONS.x });
    if (c.youtube && c.youtube.url) out.push({ href: c.youtube.url, name: "YouTube", sub: c.youtube.id, out: true, icon: ICONS.youtube });
    if (c.note && c.note.url) out.push({ href: c.note.url, name: "note", sub: c.note.id, out: true, icon: ICONS.note });
    if (c.email) out.push({ href: `mailto:${c.email}`, name: "Mail", sub: c.email, out: false, icon: ICONS.mail });
    return out;
  }

  /* 過去公演のポスター（トップの「横に流れる」小さな一覧用） */
  function stripItem(s) {
    const pic = s.poster || s.groupPhoto || (list(s.photos)[0] || "");
    const inner = pic
      ? `<img src="${img(pic)}" alt="${s.titlePlain.replace(/"/g, "&quot;")}のポスター" loading="lazy">`
      : `<span class="strip-blank">${s.title || ""}</span>`;
    return `<a class="strip-item" href="${s.url}">
      <span class="strip-poster">${inner}</span>
      <span class="strip-date">${s.dateShort}</span><span class="strip-title">${s.title || ""}</span>
    </a>`;
  }

  /* ---------- 共通ヘッダー ---------- */
  const NAV = [
    ["home", "index.html", "TOP", "ホーム"],
    ["news", "news.html", "NEWS", "お知らせ"],
    ["about", "about.html", "ABOUT US", "劇団紹介・入団案内"],
    ["stage", "stage.html", "STAGE", "次回公演"],
    ["archive", "archive.html", "ARCHIVE", "過去公演"],
  ];
  function renderHeader() {
    const page = document.body.dataset.page || "";
    $("#app-header").outerHTML = `
    <header class="site-header" id="top">
      <a href="index.html" class="brand" aria-label="劇団あしあと トップページへ">
        <img src="images/logo.webp" alt="" width="40" height="40">
        <span class="brand-text"><small>鳥取大学演劇サークル</small>劇団あしあと</span>
      </a>
      <nav class="site-nav" id="nav" aria-label="メインメニュー">
        ${NAV.map(([key, href, en, ja]) => `<a href="${href}" data-nav="${key}"${key === page ? ' aria-current="page"' : ""}><span class="en">${en}</span><span class="ja">${ja}</span></a>`).join("")}
      </nav>
      <span class="header-ticket-slot" id="header-ticket"></span>
      <button class="nav-toggle" aria-expanded="false" aria-controls="nav" aria-label="メニューを開く"><span></span><span></span></button>
    </header>`;
    const toggle = $(".nav-toggle"), nav = $("#nav");
    const setMenu = (open) => {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "メニューを閉じる" : "メニューを開く");
      nav.classList.toggle("open", open);
    };
    toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
    nav.querySelectorAll("a").forEach((l) => l.addEventListener("click", () => setMenu(false)));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  }
  function setCurrentNav(key) {
    document.querySelectorAll("[data-nav]").forEach((a) => {
      if (a.dataset.nav === key) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
  }

  /* 予約受付中だけ：ヘッダー右端の予約ボタン＋スマホ下部の固定ボタン */
  function renderTicket(m) {
    if (!m.reserve) return;
    const url = m.reserve.reserveUrl;
    $("#header-ticket").innerHTML = `<a class="btn btn-red header-ticket" href="${url}" ${ext}>チケット予約</a>`;
    document.body.insertAdjacentHTML("beforeend",
      `<a class="reserve-bar" href="${url}" ${ext}><span>${m.reserve.titlePlain || "次回公演"}</span> チケット予約はこちら <b aria-hidden="true">→</b></a>`);
    document.body.classList.add("has-reserve-bar");
  }

  /* ---------- 共通のフッター（紺色の帯。SNS・YouTube・メール） ---------- */
  function renderFooter(site) {
    const links = contactLinks(site);
    $("#app-footer").outerHTML = `
    <footer class="site-footer">
      <div class="footer-inner">
        <div class="footer-brand"><img src="images/logo.webp" alt="" width="56" height="56"><p><small>鳥取大学演劇サークル</small>劇団あしあと</p></div>
        <a href="#" class="to-top" id="to-top">Page Top ↑</a>
        <nav class="footer-nav" aria-label="フッターメニュー">
          ${NAV.map(([, href, , ja]) => `<a href="${href}">${ja}</a>`).join("")}
        </nav>
        <ul class="footer-sns" aria-label="SNS・連絡先">${links.map((l) => `<li><a href="${l.href}" ${l.out ? ext : ""}>${l.icon}<span>${l.name}</span></a></li>`).join("")}</ul>
        ${footsteps(14)}
        <p class="footer-copy">&copy; ${new Date().getFullYear()} Gekidan Ashiato — Tottori University Theater Club</p>
      </div>
    </footer>`;
    /* ページの一番上へ戻る（固定ヘッダーの id に頼らず、スクロールで確実に戻す） */
    $("#to-top").addEventListener("click", (e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); });
  }

  /* ---------- 確認モード・エラー表示・ふわっと表示 ---------- */
  function previewMode(site) {
    if (!site.previewMode) return;
    const m = document.createElement("meta");
    m.name = "robots"; m.content = "noindex, nofollow";
    document.head.appendChild(m);
    document.documentElement.classList.add("is-preview");
    document.body.insertAdjacentHTML("afterbegin", '<div class="preview-bar">公開前の確認用ページです（部外秘）</div>');
  }
  function showError(e) {
    console.error(e);
    const main = $("#main");
    (main || document.body).innerHTML = `<div class="container"><div class="error-box"><strong>表示できませんでした</strong><p>${e.message || e}</p><p class="error-sub">data フォルダのファイルを書き換えた直後なら、書き方のミスが原因のことが多いです（GitHub の「History」から前の版に戻せます）。</p></div></div>`;
  }
  function reveal() {
    const els = document.querySelectorAll(".reveal:not(.in)");
    if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("in")); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.08 });
    els.forEach((el) => io.observe(el));
  }

  /* ---------- ページ起動 ---------- */
  function boot(renderPage) {
    document.body.insertAdjacentHTML("afterbegin", footSvgDefs);
    renderHeader();
    loadAll().then((m) => {
      previewMode(m.site);
      renderTicket(m);
      renderPage(m);
      renderFooter(m.site);
      reveal();
      const warn = m.shows.filter((s) => s.unknownStatus);
      if (warn.length) console.warn("shows.json の status が分からない公演があります（過去公演として扱います）:", warn.map((s) => s.id));
    }).catch(showError);
  }

  const br = (s) => String(s || "").replace(/\n/g, "<br>");

  window.Ashiato = { boot, ext, img, list, $, br, footsteps, stripItem, fiscalYear, dateDots, setCurrentNav, contactLinks };
})();
