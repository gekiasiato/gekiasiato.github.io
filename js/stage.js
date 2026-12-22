/* 公演ページ（stage.html）の表示
   ・stage.html          … 次回公演の特設ページ（次回公演がないときは、直近の公演の記録）
   ・stage.html?id=〇〇  … 指定した公演のページ（過去公演の詳細ページとしても使う） */
(function () {
  "use strict";
  const { boot, ext, img, list, footsteps, setCurrentNav } = window.Ashiato;

  function pickShow(m) {
    const id = new URLSearchParams(location.search).get("id");
    if (id) return m.shows.find((s) => s.id === id) || null;
    return m.next || m.afterglow || null;   // 次回公演がなければ「未定」ページ
  }

  const rows = (items) => list(items).filter((r) => r && (r.name || r.label)).map((r) =>
    `<div><dt>${r.role || r.label || ""}</dt><dd>${r.name || r.time || ""}</dd></div>`).join("");

  function section(cls, en, title, body) {
    return body ? `<section class="sec ${cls}"><div class="container"><header class="sec-head reveal"><p class="sec-en">${en}</p><h2>${title}</h2></header>${body}</div></section>` : "";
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
    }    const record = s.state === "afterglow" || s.state === "finished";
    document.title = `${(s.title || "公演").replace(/<[^>]*>/g, "")}｜劇団あしあと`;
    if (record) setCurrentNav("archive");

    /* 公演ごとのテーマカラー（data/shows.json の theme） */
    const th = s.theme || {};
    if (th.bg) document.body.style.setProperty("--stage-bg", th.bg);          // 背景（明るい色）
    if (th.accent) document.body.style.setProperty("--stage-accent", th.accent);  // ラベル・線の色

    /* 背景が暗い色に設定されたときは、文字を白っぽくして読めるようにする */
    const hex = String(th.bg || "").replace("#", "");
    const rgb = hex.length === 6 ? [0, 2, 4].map((i) => parseInt(hex.substr(i, 2), 16)) : null;
    const dark = rgb ? (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) < 120 : false;

    const poster = s.poster
      ? `<a class="sp-poster" href="${img(s.poster)}" ${ext}><img src="${img(s.poster)}" alt="${s.titlePlain || ""}のポスター"></a>`
      : `<div class="sp-poster is-blank"><span>${s.title || ""}</span></div>`;
    const stateLabel = record ? "終演しました" : (s.reserveOpen ? "予約受付中" : "公演情報");
    const buttons = [];
    if (!record && s.reserveOpen) buttons.push(`<a class="btn btn-red" href="${s.reserveUrl}" ${ext}>チケット予約</a>`);
    if (s.posterBack) buttons.push(`<a class="btn btn-line" href="${img(s.posterBack)}" ${ext}>ポスター裏面</a>`);

    let html = `
    <section class="stage-hero${dark ? " is-dark" : ""}">
      ${s.mainVisual ? `<div class="sh-visual"><img src="${img(s.mainVisual)}" alt=""></div>` : ""}
      <div class="container sh-grid">
        ${poster}
        <div class="sh-body">
          <p class="sh-state">${stateLabel}</p>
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
    </section>`;

    /* 終演後：終演コメントと写真を先に見せる（過去公演の記録として再利用） */
    if (record) {
      html += section("bg-ecru", "Report", "終演のごあいさつ", s.finishComment ? `<p class="prose">${s.finishComment}</p>` : (s.groupPhoto ? `<p class="prose">ご来場、ありがとうございました。</p>` : ""));
      html += section("bg-cream", "Photos", "舞台写真・集合写真",
        (s.groupPhoto ? `<figure class="wide-photo"><img src="${img(s.groupPhoto)}" alt="${s.titlePlain || ""}の集合写真" loading="lazy"><figcaption>集合写真</figcaption></figure>` : "") +
        (list(s.photos).length ? `<div class="gallery">${list(s.photos).map((p) => `<a href="${img(p)}" ${ext}><img src="${img(p)}" alt="${s.titlePlain || ""}の舞台写真" loading="lazy"></a>`).join("")}</div>` : ""));
    }

    html += section("bg-ecru", "Story", "あらすじ",
      (s.quote ? `<blockquote class="quote">「${s.quote}」</blockquote>` : "") + (s.synopsis ? `<p class="prose">${s.synopsis}</p>` : ""));
    const castRows = rows(s.cast), staffRows = rows(s.staff);
    html += section("bg-pale", "Cast & Staff", "キャスト・スタッフ",
      (castRows || staffRows) ? `<div class="cs-grid">${castRows ? `<div><h3>キャスト</h3><dl class="plain-list">${castRows}</dl></div>` : ""}${staffRows ? `<div><h3>スタッフ</h3><dl class="plain-list">${staffRows}</dl></div>` : ""}</div>` : "");
    const dc = s.directorComment || {};
    html += section("bg-cream", "Message", "演出からのコメント",
      dc.text ? `<blockquote class="comment">${dc.text}${dc.name ? `<footer>── ${dc.name}</footer>` : ""}</blockquote>` : "");

    if (!record) {
      html += section("bg-ecru", "Schedule", "公演スケジュール", list(s.schedule).length ? `<dl class="plain-list wide">${rows(s.schedule)}</dl>` : "");
      html += section("bg-blue2", "Ticket", "チケット料金・ご予約",
        `<dl class="info-list dark-text">
          ${s.price ? `<div><dt>料金</dt><dd>${s.price}</dd></div>` : ""}
          ${s.reserveNote ? `<div><dt>予約</dt><dd>${s.reserveNote}</dd></div>` : ""}
        </dl>
        ${s.reserveOpen ? `<div class="actions"><a class="btn btn-red" href="${s.reserveUrl}" ${ext}>チケット予約</a></div>` : `<p class="muted">${s.state === "reservation" ? "予約の受付は終了しました。" : "予約の受付開始は、決まりしだいお知らせします。"}</p>`}`);
    } else {
      html += section("bg-ecru", "Schedule", "公演スケジュール", list(s.schedule).length ? `<dl class="plain-list wide">${rows(s.schedule)}</dl>` : "");
    }
    html += section("bg-ecru", "Venue", "会場・アクセス",
      s.place ? `<dl class="info-list dark-text"><div><dt>会場</dt><dd>${s.place}</dd></div>${s.access ? `<div><dt>アクセス</dt><dd>${s.access}</dd></div>` : ""}</dl>${s.mapUrl ? `<p class="more-link"><a href="${s.mapUrl}" ${ext}>Google マップで見る ↗</a></p>` : ""}` : "");
    html += section("bg-cream", "Note", "注意事項", s.notes ? `<p class="prose">${s.notes}</p>` : "");
    html += section("bg-pale", "Related", "関連記事", list(s.noteLinks).length
      ? `<ul class="link-list">${list(s.noteLinks).map((l) => `<li><a href="${l.url}" ${ext}>${l.title || l.url} ↗</a></li>`).join("")}</ul>` : "");

    /* 前後の公演 */
    const sorted = m.shows.slice().sort((a, b) => a.dateKey.localeCompare(b.dateKey));
    const i = sorted.findIndex((x) => x.id === s.id);
    const prev = i > 0 ? sorted[i - 1] : null, nxt = i >= 0 && i < sorted.length - 1 ? sorted[i + 1] : null;
    if (prev || nxt) {
      html += `<nav class="sec bg-ivory pn" aria-label="前後の公演"><div class="container pn-grid">
        ${prev ? `<a class="pn-prev" href="${prev.url}"><small>← 前の公演</small><span>${prev.title || ""}</span></a>` : "<span></span>"}
        ${nxt ? `<a class="pn-next" href="${nxt.url}"><small>次の公演 →</small><span>${nxt.title || ""}</span></a>` : "<span></span>"}
      </div></nav>`;
    }
    main.innerHTML = html;
  }

  boot(render);
})();
