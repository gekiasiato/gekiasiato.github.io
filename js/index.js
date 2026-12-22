/* トップページ（index.html）の表示 */
(function () {
  "use strict";
  const { boot, ext, img, list, footsteps, posterTile } = window.Ashiato;

  function hero(m) {
    const { site, next, afterglow, mode } = m;
    let panel = "";
    if (mode === "reservation" || mode === "announced") {
      panel = `
        <p class="np-label">Next Stage</p>
        <p class="np-type">${next.type || ""}</p>
        <h2 class="np-title">${next.title || ""}</h2>
        <dl class="np-info">
          <div><dt>日時</dt><dd>${next.dateLine || "未定"}</dd></div>
          <div><dt>会場</dt><dd>${next.placeName || "未定"}</dd></div>
        </dl>
        <div class="np-actions">
          <a class="btn btn-navy" href="${next.url}">公演詳細を見る</a>
          ${mode === "reservation" ? `<a class="btn btn-red" href="${next.reserveUrl}" ${ext}>チケット予約</a>` : ""}
        </div>`;
    } else if (mode === "afterglow") {
      panel = `
        <p class="np-label">Thank You</p>
        <p class="np-type">${afterglow.type || ""}</p>
        <h2 class="np-title">${afterglow.title || ""}</h2>
        <p class="np-text">終演しました。ご来場、ありがとうございました。</p>
        <div class="np-actions"><a class="btn btn-navy" href="${afterglow.url}">公演の記録を見る</a></div>`;
    } else {
      panel = `
        <p class="np-label">Next Stage</p>
        <h2 class="np-title np-title-sm">次回公演は準備中です</h2>
        <p class="np-text">決まりしだい、お知らせとSNSでお伝えします。</p>
        <div class="np-actions">
          ${m.past.length ? `<a class="btn btn-navy" href="archive.html">過去公演を見る</a>` : ""}
          <a class="btn btn-line" href="join.html">入団案内</a>
        </div>`;
    }
    const logo = site.heroPhoto
      ? `<img class="hero-photo" src="${img(site.heroPhoto)}" alt="劇団あしあとの活動の様子">`
      : `<img class="hero-logo" src="images/logo.webp" alt="" width="420" height="420">`;
    return `
    <section class="hero bg-sky">
      <div class="container hero-inner">
        <div class="hero-brand">
          <div class="hero-logo-wrap"${site.heroPhoto ? "" : ` aria-hidden="true"`}>${logo}</div>
          <div class="hero-text">
            <p class="hero-kicker">Tottori University Theater Club</p>
            <h1><span class="h1-small">鳥取大学演劇サークル</span><span class="h1-main">劇団あしあと</span></h1>
            <p class="hero-lead">${site.catchCopy || ""}</p>
          </div>
        </div>
        <aside class="hero-notice" aria-label="次回公演のお知らせ">${panel}</aside>
      </div>
      ${footsteps(16)}
    </section>`;
  }

  function nextSection(m) {
    const { next, afterglow, mode } = m;
    if (mode === "reservation" || mode === "announced") {
      const s = next;
      const poster = s.poster
        ? `<a class="next-poster" href="${s.url}"><img src="${img(s.poster)}" alt="${s.titlePlain || ""}のポスター"></a>`
        : `<a class="next-poster is-blank" href="${s.url}"><span>${s.title || ""}</span></a>`;
      return `
      <section class="sec bg-navy next-sec" id="next">
        <div class="container next-grid">
          ${poster}
          <div class="next-body reveal">
            <p class="sec-en">Next Stage</p>
            <p class="next-type">${s.type || ""}</p>
            <h2 class="next-title">${s.title || ""}</h2>
            ${s.catch ? `<p class="next-catch">${s.catch}</p>` : (s.quote ? `<p class="next-catch">${s.quote}</p>` : "")}
            <dl class="info-list">
              <div><dt>日時</dt><dd>${s.dateText || s.dateShort || "未定"}</dd></div>
              <div><dt>会場</dt><dd>${s.place || "未定"}</dd></div>
              ${s.price ? `<div><dt>料金</dt><dd>${s.price}</dd></div>` : ""}
              ${s.reserveNote ? `<div><dt>予約</dt><dd>${s.reserveNote}</dd></div>` : ""}
            </dl>
            <div class="actions">
              <a class="btn btn-light" href="${s.url}">公演の詳細を見る</a>
              ${mode === "reservation" ? `<a class="btn btn-red" href="${s.reserveUrl}" ${ext}>チケット予約</a>` : ""}
            </div>
          </div>
        </div>
      </section>`;
    }
    if (mode === "afterglow") {
      const s = afterglow;
      const pic = s.groupPhoto || list(s.photos)[0] || "";
      return `
      <section class="sec bg-navy next-sec" id="next">
        <div class="container next-grid">
          ${pic ? `<a class="next-photo" href="${s.url}"><img src="${img(pic)}" alt="${s.titlePlain || ""}の舞台写真"></a>` : `<a class="next-poster is-blank" href="${s.url}"><span>${s.title || ""}</span></a>`}
          <div class="next-body reveal">
            <p class="sec-en">Thank You</p>
            <h2 class="next-title">${s.title || ""}</h2>
            <p class="next-catch">${s.finishComment || "終演しました。ご来場、ありがとうございました。"}</p>
            <div class="actions"><a class="btn btn-light" href="${s.url}">公演の記録を見る</a></div>
          </div>
        </div>
      </section>`;
    }
    /* 公演未定：高さを抑えた帯だけ */
    return `
    <section class="next-compact bg-navy" id="next">
      <div class="container next-compact-inner">
        <p><b>NEXT STAGE</b>　次回公演は準備中です。決まりしだい、お知らせします。</p>
        <a href="join.html">入団案内へ →</a>
      </div>
    </section>`;
  }

  function newsSection(m) {
    const limit = +m.site.newsLimit || 5;
    const items = m.news;
    if (!items.length) return "";
    const li = (n) => `<li class="reveal"><time>${n.date || ""}</time><span class="chip">${n.category || "お知らせ"}</span><p>${n.link ? `<a href="${n.link}" ${ext}>${n.text}</a>` : n.text}</p></li>`;
    return `
    <section class="sec bg-cream" id="news">
      <div class="container">
        <header class="sec-head"><p class="sec-en">News</p><h2>お知らせ</h2></header>
        <ul class="news-list">${items.slice(0, limit).map(li).join("")}</ul>
        ${items.length > limit ? `<details class="more"><summary>これまでのお知らせ（${items.length - limit}件）</summary><ul class="news-list">${items.slice(limit).map(li).join("")}</ul></details>` : ""}
      </div>
    </section>`;
  }

  function aboutSection(m) {
    const { site } = m, a = site.about || {}, act = site.activity || {};
    const facts = [["活動日", act.day], ["時間", act.time], ["場所", act.place], ["団員数", act.members]].filter(([, v]) => v);
    return `
    <section class="sec bg-pale" id="about">
      <div class="container about-grid">
        <div class="reveal">
          <header class="sec-head"><p class="sec-en">About</p><h2>劇団あしあとについて</h2></header>
          <p class="lead">${a.lead || ""}</p>
          ${list(a.body).slice(0, 1).map((p) => `<p>${p}</p>`).join("")}
          <p class="more-link"><a href="about.html">劇団紹介を詳しく見る →</a></p>
        </div>
        <dl class="facts reveal">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
      </div>
    </section>`;
  }

  function pastSection(m) {
    const items = m.past.slice(0, 3);
    if (!items.length) return "";
    return `
    <section class="sec bg-ecru" id="archive">
      <div class="container">
        <header class="sec-head"><p class="sec-en">Archive</p><h2>これまでのあしあと</h2></header>
        <div class="tile-grid tiles-3">${items.map(posterTile).join("")}</div>
        <p class="more-link"><a href="archive.html">過去公演の一覧を見る →</a></p>
      </div>
    </section>`;
  }

  function joinSection(m) {
    const j = m.site.join || {}, dm = j.dmUrl;
    return `
    <section class="sec bg-blue2" id="join">
      <div class="container join-grid">
        <div class="reveal">
          <header class="sec-head"><p class="sec-en">Join Us</p><h2>一緒にあしあとを<br class="sp">残しませんか？</h2></header>
          <p>${j.notice || ""}</p>
          ${j.fee ? `<p class="fee"><b>団費</b>　${j.fee}</p>` : ""}
        </div>
        <div class="join-actions reveal">
          <a class="btn btn-navy" href="join.html">入団案内を見る</a>
          ${dm ? `<a class="btn btn-line" href="${dm}" ${ext}>${j.dmText || "InstagramのDMで見学を申し込む"}</a>` : ""}
        </div>
      </div>
    </section>`;
  }

  boot((m) => {
    $main().innerHTML = hero(m) + nextSection(m) + newsSection(m) + aboutSection(m) + pastSection(m) + joinSection(m);
  });
  function $main() { return document.getElementById("main"); }
})();
