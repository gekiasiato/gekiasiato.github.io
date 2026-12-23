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
  const esc = (s) => String(s || "").replace(/"/g, "&quot;");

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

  /* ---------- 飾り：青い曲線（トップと各ページの見出しの背景） ---------- */
  function waves() {
    let p = "";
    for (let i = 0; i < 14; i++) {
      const o = 105 + i * 15, b = 80 + i * 6, c = 720 - i * 9, e = -130 + i * 13, f = 180 + i * 18;
      p += `<path d="M-50 ${o} C230 ${b} 90 ${c} 600 ${555 - i * 3} S1200 ${e} 1520 ${f}"/>`;
    }
    return `<svg class="waves" aria-hidden="true" viewBox="0 0 1440 630" preserveAspectRatio="none" fill="none" stroke="#8ab8df" stroke-width=".85" opacity=".43">${p}</svg>`;
  }
  /* 小さな星（写真の角）と足あと（写真の足元） */
  const STAR = `<svg class="star" aria-hidden="true" viewBox="0 0 100 100" fill="#eb9b39"><path d="M49 0Q49 43 90 49Q51 50 44 95Q43 52 4 47Q44 47 49 0"/><path fill="#184999" d="M83 3Q84 20 100 22Q84 23 82 41Q82 24 65 21Q81 21 83 3"/></svg>`;
  const TRAIL = `<svg class="trail" aria-hidden="true" viewBox="0 0 120 90" fill="#15499c"><g id="step" transform="translate(9 68) rotate(-62)"><ellipse rx="8" ry="12"/><circle cx="-7" cy="-14" r="3.5"/><circle cy="-17" r="3"/><circle cx="6" cy="-16" r="2.6"/><circle cx="11" cy="-13" r="2"/></g><use href="#step" transform="translate(39 -6)"/><use href="#step" transform="translate(48 -42)"/></svg>`;

  /* 下層ページの見出し（label・タイトル・ひとこと） */
  const mast = (label, title, sub) => `<div class="mast">${waves()}<div class="label">${label}</div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ""}</div>`;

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
    if (c.instagram && c.instagram.url) out.push({ href: c.instagram.url, name: "Instagram", out: true, icon: ICONS.instagram });
    if (c.x && c.x.url) out.push({ href: c.x.url, name: "X", out: true, icon: ICONS.x });
    if (c.youtube && c.youtube.url) out.push({ href: c.youtube.url, name: "YouTube", out: true, icon: ICONS.youtube });
    if (c.note && c.note.url) out.push({ href: c.note.url, name: "note", out: true, icon: ICONS.note });
    if (c.email) out.push({ href: `mailto:${c.email}`, name: "Mail", out: false, icon: ICONS.mail });
    return out;
  }

  /* 過去公演のポスター（トップの「横に流れる」小さな一覧用） */
  function stripItem(s) {
    const pic = s.poster || s.groupPhoto || (list(s.photos)[0] || "");
    const inner = pic
      ? `<img src="${img(pic)}" alt="${esc(s.titlePlain)}のポスター" loading="lazy">`
      : `<span class="poster-blank">${s.title || ""}</span>`;
    return `<a class="poster" href="${s.url}">${inner}<time>${s.dateShort}</time><span>${s.title || ""}</span></a>`;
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
        <img src="images/logo-clear.webp" alt="" width="47" height="48">
        <span><small>鳥取大学演劇サークル</small>劇団あしあと</span>
      </a>
      <nav class="site-nav" id="nav" aria-label="メインメニュー">
        ${NAV.map(([key, href, en, ja]) => `<a href="${href}" data-nav="${key}"${key === page ? ' aria-current="page"' : ""}>${en}<span class="ja">${ja}</span></a>`).join("")}
        <span id="header-ticket"></span>
      </nav>
    </header>`;
  }
  function setCurrentNav(key) {
    document.querySelectorAll("[data-nav]").forEach((a) => {
      if (a.dataset.nav === key) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
  }

  /* 予約受付中だけ：ヘッダーの予約ボタン＋スマホ下部の固定ボタン */
  function renderTicket(m) {
    if (!m.reserve) return;
    const url = m.reserve.reserveUrl;
    $("#header-ticket").innerHTML = `<a class="header-ticket" href="${url}" ${ext}>チケット予約</a>`;
    document.body.insertAdjacentHTML("beforeend",
      `<a class="reserve-bar" href="${url}" ${ext}><span>${m.reserve.titlePlain || "次回公演"}</span> チケット予約はこちら <b aria-hidden="true">→</b></a>`);
    document.body.classList.add("has-reserve-bar");
  }

  /* ---------- 共通のフッター（紺色の帯。SNS・YouTube・メール） ---------- */
  function renderFooter(site) {
    const links = contactLinks(site);
    $("#app-footer").outerHTML = `
    <footer class="site-footer">
      <div class="foot">
        <a class="brand" href="index.html"><img src="images/logo-clear.webp" alt="" width="47" height="48"><span><small>鳥取大学演劇サークル</small>劇団あしあと</span></a>
        <a href="#" id="to-top">PAGE TOP ↑</a>
      </div>
      <nav class="links" aria-label="フッターメニュー">${NAV.map(([, href, , ja]) => `<a href="${href}">${ja}</a>`).join("")}</nav>
      <div class="links" aria-label="SNS・連絡先">${links.map((l) => `<a href="${l.href}" ${l.out ? ext : ""}>${l.icon}${l.name}</a>`).join("")}</div>
      <small>&copy; ${new Date().getFullYear()} Gekidan Ashiato — Tottori University Theater Club</small>
    </footer>`;
    /* ページの一番上へ戻る */
    $("#to-top").addEventListener("click", (e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); });
  }

  /* ---------- 確認モード・エラー表示・ふわっと表示 ---------- */
  function previewMode(site) {
    if (!site.previewMode) return;
    const m = document.createElement("meta");
    m.name = "robots"; m.content = "noindex, nofollow";
    document.head.appendChild(m);
    document.body.insertAdjacentHTML("afterbegin", '<div class="preview-bar">公開前の確認用ページです（部外秘）</div>');
  }
  function showError(e) {
    console.error(e);
    const main = $("#main");
    (main || document.body).innerHTML = `<div class="error-box"><strong>表示できませんでした</strong><p>${e.message || e}</p><p class="error-sub">data フォルダのファイルを書き換えた直後なら、書き方のミスが原因のことが多いです（GitHub の「History」から前の版に戻せます）。</p></div>`;
  }
  /* スクロールに合わせた動き：写真と曲線が少しずれて動く（動きを減らす設定のときは動かさない） */
  /* トップだけ：ヘッダーは最初、写真の上に透明で重なる。スクロールすると、少しずつ元の色（生成り）に戻る */
  function headerFx() {
    if (document.body.dataset.page !== "home") return;
    const root = document.documentElement;
    const update = () => root.style.setProperty("--h", Math.min(1, window.scrollY / 180).toFixed(3));
    window.addEventListener("scroll", update, { passive: true });
    update();
  }
  function scrollFx() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement;
    let ticking = false;
    const update = () => {
      const max = Math.max(1, root.scrollHeight - innerHeight), y = window.scrollY;
      root.style.setProperty("--p", Math.min(1, y / max).toFixed(4));
      root.style.setProperty("--sy", Math.min(1, y / 700).toFixed(4));
      ticking = false;
    };
    window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener("resize", update);
    update();
  }
  function reveal() {
    /* 並んだ項目は、順番に少しずつ遅れて現れる */
    document.querySelectorAll(".row, .role, .poster, .flow li, .grid > div, .photos figure, details, .show").forEach((el) => {
      if (!el.classList.contains("reveal")) el.classList.add("reveal");
      el.style.setProperty("--order", Math.min(5, Array.prototype.indexOf.call(el.parentNode.children, el)));
    });
    const els = document.querySelectorAll(".reveal:not(.in)");
    if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("in")); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.06, rootMargin: "0px 0px -4% 0px" });
    els.forEach((el) => io.observe(el));
  }

  /* 質問（<details>）の開閉：約0.29秒でなめらかに。縮小モーション設定のときは動かさない */
  function smoothDetails() {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    document.querySelectorAll("details").forEach((el) => {
      let anim = null, goal = el.open;
      el.querySelector("summary").addEventListener("click", (e) => {
        if (reduce.matches || !el.animate) return;
        e.preventDefault();
        const start = el.getBoundingClientRect().height;
        goal = anim ? !goal : !el.open;
        if (anim) anim.cancel();
        el.open = goal;
        const end = el.getBoundingClientRect().height;
        el.open = true; el.style.overflow = "hidden";
        anim = el.animate([{ height: start + "px" }, { height: end + "px" }], { duration: 290, easing: "cubic-bezier(.25,.7,.25,1)" });
        anim.onfinish = () => { el.open = goal; el.style.overflow = ""; anim = null; };
      });
    });
  }

  /* ---------- ページ起動 ---------- */
  function boot(renderPage) {
    renderHeader();
    loadAll().then((m) => {
      previewMode(m.site);
      renderTicket(m);
      renderPage(m);
      renderFooter(m.site);
      smoothDetails();
      reveal();
      scrollFx();
      headerFx();
      const warn = m.shows.filter((s) => s.unknownStatus);
      if (warn.length) console.warn("shows.json の status が分からない公演があります（過去公演として扱います）:", warn.map((s) => s.id));
    }).catch(showError);
  }

  const br = (s) => String(s || "").replace(/\n/g, "<br>");

  window.Ashiato = { boot, ext, img, list, $, br, esc, waves, mast, STAR, TRAIL, stripItem, fiscalYear, dateDots, setCurrentNav, contactLinks };
})();
