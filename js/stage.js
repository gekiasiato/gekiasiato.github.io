/* 公演ページ（stage.html）の表示
   ・stage.html          … 次回公演の特設ページ（次回公演がないときは「次回公演は未定です」）
   ・stage.html?id=〇〇  … 指定した公演のページ（過去公演の詳細ページとしても使う）
   過去公演の並び順：タイトル・脚本演出 → あらすじ → フライヤー（中央）→ ギャラリー → スケジュール → 会場・アクセス */
(function () {
  "use strict";
  const { boot, ext, img, list, setCurrentNav } = window.Ashiato;

  function pickShow(m) {
    const id = new URLSearchParams(location.search).get("id");
    if (id) return m.shows.find((s) => s.id === id) || null;
    return m.next || m.afterglow || null;   // 次回公演がなければ「未定」ページ
  }

  const rows = (items) => list(items).filter((r) => r && (r.name || r.label)).map((r) =>
    `<div><dt>${r.role || r.label || ""}</dt><dd>${r.name || r.time || ""}</dd></div>`).join("");

  function section(en, title, body) {
    return body ? `<section class="sec"><div class="container"><header class="sec-head reveal"><p class="sec-en">${en}</p><h2>${title}</h2></header>${body}</div></section>` : "";
  }

  const venue = (s) => section("Venue", "会場・アクセス",
    s.place ? `<dl class="info-list"><div><dt>会場</dt><dd>${s.place}</dd></div>${s.access ? `<div><dt>アクセス</dt><dd>${s.access}</dd></div>` : ""}</dl>${s.mapUrl ? `<p class="more-link"><a href="${s.mapUrl}" ${ext}>Google マップで見る ↗</a></p>` : ""}` : "");
  const schedule = (s) => section("Schedule", "スケジュール", list(s.schedule).length ? `<dl class="plain-list wide">${rows(s.schedule)}</dl>` : "");
  const story = (s) => section("Story", "あらすじ",
    (s.quote ? `<blockquote class="quote">「${s.quote}」</blockquote>` : "") + (s.synopsis ? `<p class="prose">${s.synopsis}</p>` : ""));
  const castStaff = (s) => {
    const c = rows(s.cast), t = rows(s.staff);
    return section("Cast & Staff", "キャスト・スタッフ", (c || t) ? `<div class="cs-grid">${c ? `<div><h3>キャスト</h3><dl class="plain-list">${c}</dl></div>` : ""}${t ? `<div><h3>スタッフ</h3><dl class="plain-list">${t}</dl></div>` : ""}</div>` : "");
  };
  const comment = (s) => { const dc = s.directorComment || {}; return section("Message", "演出からのコメント", dc.text ? `<blockquote class="comment">${dc.text}${dc.name ? `<footer>── ${dc.name}</footer>` : ""}</blockquote>` : ""); };

  function prevNext(m, s) {
    const sorted = m.shows.slice().sort((a, b) => a.dateKey.localeCompare(b.dateKey));
    const i = sorted.findIndex((x) => x.id === s.id);
    const prev = i > 0 ? sorted[i - 1] : null, nxt = i >= 0 && i < sorted.length - 1 ? sorted[i + 1] : null;
    if (!prev && !nxt) return "";
    return `<nav class="sec pn" aria-label="前後の公演"><div class="container pn-grid">
      ${prev ? `<a class="pn-prev" href="${prev.url}"><small>← 前の公演</small><span>${prev.title || ""}</span></a>` : "<span></span>"}
      ${nxt ? `<a class="pn-next" href="${nxt.url}"><small>次の公演 →</small><span>${nxt.title || ""}</span></a>` : "<span></span>"}
    </div></nav>`;
  }

  /* 過去公演（終演後）：タイトル → あらすじ → フライヤー（中央）→ ギャラリー → スケジュール → 会場 */
  function renderRecord(m, s, dark) {
    const flyer = s.poster
      ? `<section class="sec"><div class="container"><a class="flyer-center reveal" href="${img(s.poster)}" ${ext}><img src="${img(s.poster)}" alt="${s.titlePlain}のフライヤー"></a>${s.posterBack ? `<p class="flyer-links"><a href="${img(s.posterBack)}" ${ext}>フライヤー裏面を見る</a></p>` : ""}</div></section>` : "";
    const gallery = section("Gallery", "ギャラリー",
      (s.groupPhoto ? `<figure class="wide-photo reveal"><img src="${img(s.groupPhoto)}" alt="${s.titlePlain}の集合写真" loading="lazy"><figcaption>集合写真</figcaption></figure>` : "") +
      (list(s.photos).length ? `<div class="gallery">${list(s.photos).map((p) => `<a href="${img(p)}" ${ext}><img src="${img(p)}" alt="${s.titlePlain}の舞台写真" loading="lazy"></a>`).join("")}</div>` : ""));
    return `
    <section class="record-head${dark ? " is-dark" : ""}">
      <div class="container">
        ${s.type ? `<p class="sh-type">${s.type}</p>` : ""}
        <h1 class="sh-title">${s.title || ""}</h1>
        ${s.credit ? `<p class="sh-credit">${s.credit}</p>` : ""}
      </div>
    </section>
    ${story(s)}${flyer}${gallery}
    ${section("Report", "終演のごあいさつ", s.finishComment ? `<p class="prose">${s.finishComment}</p>` : "")}
    ${schedule(s)}${venue(s)}${castStaff(s)}${comment(s)}
    ${prevNext(m, s)}`;
  }

  /* 次回公演（公演前）：ポスター・日時・予約 */
  function renderUpcoming(s, dark) {
    const poster = s.poster
      ? `<a class="sp-poster" href="${img(s.poster)}" ${ext}><img src="${img(s.poster)}" alt="${s.titlePlain}のポスター"></a>`
      : `<div class="sp-poster is-blank"><span>${s.title || ""}</span></div>`;
    const buttons = [];
    if (s.reserveOpen) buttons.push(`<a class="btn btn-red" href="${s.reserveUrl}" ${ext}>チケット予約</a>`);
    if (s.posterBack) buttons.push(`<a class="btn btn-line" href="${img(s.posterBack)}" ${ext}>ポスター裏面</a>`);
    return `
    <section class="stage-hero${dark ? " is-dark" : ""}">
      ${s.mainVisual ? `<div class="sh-visual"><img src="${img(s.mainVisual)}" alt=""></div>` : ""}
      <div class="container sh-grid">
        ${poster}
        <div class="sh-body">
          <p class="sh-state">${s.reserveOpen ? "予約受付中" : "公演情報"}</p>
          <p class="sh-type">${s.type || ""}</p>
          <h1 class="sh-title">${s.title || ""}</h1>
          ${s.credit ? `<p class="sh-credit">${s.credit}</p>` : ""}
          ${s.catch ? `<p class="sh-catch">${s.catch}</p>` : ""}
          <dl class="info-list">
            <div><dt>日時</dt><dd>${s.dateText || s.dateShort || "未定"}</dd></div>
            <div><dt>会場</dt><dd>${s.place || "未定"}</dd></div>
            ${s.runtime ? `<div><dt>上演時間</dt><dd>${s.runtime}</dd></div>` : ""}
          </dl>
          ${buttons.length ? `<div class="actions">${buttons.join("")}</div>` : ""}
        </div>
      </div>
    </section>
    ${story(s)}${castStaff(s)}${comment(s)}${schedule(s)}
    ${section("Ticket", "チケット料金・ご予約",
      `<dl class="info-list">${s.price ? `<div><dt>料金</dt><dd>${s.price}</dd></div>` : ""}${s.reserveNote ? `<div><dt>予約</dt><dd>${s.reserveNote}</dd></div>` : ""}</dl>
       ${s.reserveOpen ? `<div class="actions"><a class="btn btn-red" href="${s.reserveUrl}" ${ext}>チケット予約</a></div>` : `<p class="muted">${s.state === "reservation" ? "予約の受付は終了しました。" : "予約の受付開始は、決まりしだいお知らせします。"}</p>`}`)}
    ${venue(s)}
    ${section("Note", "注意事項", s.notes ? `<p class="prose">${s.notes}</p>` : "")}`;
  }

  function render(m) {
    const main = document.getElementById("main");
    const s = pickShow(m);
    if (!s) {
      main.innerHTML = `
      <section class="sec page-head"><div class="container">
        <p class="sec-en">Stage｜次回公演</p>
        <h1>次回公演は未定です</h1>
        <p class="page-sub">決まりしだい、お知らせとSNSでお伝えします。</p>
        <div class="actions"><a class="btn btn-navy" href="archive.html">過去公演を見る</a><a class="btn btn-line" href="about.html#join">入団案内</a></div>
      </div></section>`;
      return;
    }
    const record = s.state === "afterglow" || s.state === "finished";
    document.title = `${s.titlePlain || "公演"}｜劇団あしあと`;
    if (record) setCurrentNav("archive");

    /* 公演ごとの色（data/shows.json の theme）。背景が暗い色のときは文字を白っぽくする */
    const th = s.theme || {};
    if (th.bg) document.body.style.setProperty("--stage-bg", th.bg);
    if (th.accent) document.body.style.setProperty("--stage-accent", th.accent);
    const hex = String(th.bg || "").replace("#", "");
    const rgb = hex.length === 6 ? [0, 2, 4].map((i) => parseInt(hex.substr(i, 2), 16)) : null;
    const dark = rgb ? (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) < 120 : false;

    main.innerHTML = record ? renderRecord(m, s, dark) : renderUpcoming(s, dark);
  }

  boot(render);
})();
