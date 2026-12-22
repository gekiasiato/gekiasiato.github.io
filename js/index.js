/* トップページ（index.html）の表示 */
(function () {
  "use strict";
  const { boot, ext, img, list, footsteps, stripItem } = window.Ashiato;

  /* 一番上に大きく出す集合写真：site.json の heroPhoto。空なら、直近の過去公演の集合写真 */
  function heroPhotoFile(m) {
    if (m.site.heroPhoto) return m.site.heroPhoto;
    const s = m.past.find((x) => x.groupPhoto);
    return s ? s.groupPhoto : "";
  }

  function noticePanel(m) {
    const { next, afterglow, mode } = m;
    if (mode === "reservation" || mode === "announced") {
      const poster = next.poster
        ? `<a class="np-poster" href="${next.url}"><img src="${img(next.poster)}" alt="${next.titlePlain}のポスター"></a>`
        : `<a class="np-poster is-blank" href="${next.url}"><span>${next.title || ""}</span></a>`;
      return `<aside class="hero-notice has-poster" aria-label="次回公演のお知らせ">
        ${poster}
        <div>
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
          </div>
        </div>
      </aside>`;
    }
    if (mode === "afterglow") {
      return `<aside class="hero-notice" aria-label="公演のお知らせ">
        <p class="np-label">Thank You</p>
        <p class="np-type">${afterglow.type || ""}</p>
        <h2 class="np-title">${afterglow.title || ""}</h2>
        <p class="np-text">終演しました。ご来場、ありがとうございました。</p>
        <div class="np-actions"><a class="btn btn-navy" href="${afterglow.url}">公演の記録を見る</a></div>
      </aside>`;
    }
    return `<aside class="hero-notice" aria-label="次回公演のお知らせ">
      <p class="np-label">Next Stage</p>
      <h2 class="np-title np-title-sm">次回公演は未定です</h2>
      <p class="np-text">決まりしだい、お知らせとSNSでお伝えします。</p>
      <div class="np-actions">
        ${m.past.length ? `<a class="btn btn-navy" href="archive.html">過去公演を見る</a>` : ""}
        <a class="btn btn-line" href="about.html#join">入団案内</a>
      </div>
    </aside>`;
  }

  /* 左にロゴ・劇団名、右に集合写真（切り取らず全体）、その下に次回公演。あしあとは写真のまわりと下を歩く */
  function hero(m) {
    const photo = heroPhotoFile(m);
    return `
    <section class="hero">
      <div class="container">
        <div class="hero-top${photo ? "" : " no-photo"}">
          <div class="hero-brand">
            <img class="hero-logo" src="images/logo.webp" alt="" width="420" height="420">
            <div>
              <p class="hero-kicker">Tottori University Theater Club</p>
              <h1><span class="h1-small">鳥取大学演劇サークル</span><span class="h1-main">劇団あしあと</span></h1>
              <p class="hero-lead">${m.site.catchCopy || ""}</p>
            </div>
          </div>
          ${photo ? `<div class="hero-photo">${footsteps(9, "photo-steps top")}<div class="photo-frame"><img src="${img(photo)}" alt="劇団あしあとの集合写真"></div>${footsteps(9, "photo-steps bottom")}</div>` : ""}
        </div>
        ${noticePanel(m)}
        ${footsteps(16, "hero-steps")}
      </div>
    </section>`;
  }

  /* お知らせ：枠なしの「■ 日付 本文」の一覧。増えたら、この中だけスクロールできる */
  function newsSection(m) {
    if (!m.news.length) return "";
    const li = (n, i) => {
      const title = n.title || n.text || "";
      const href = n.title ? `news.html#n${i}` : (n.link || "");
      const inner = href ? `<a href="${href}"${n.title ? "" : ` ${ext}`}>${title}</a>` : title;
      return `<li><span class="sq" aria-hidden="true"></span><time>${n.date || ""}</time><p>${inner}</p></li>`;
    };
    return `
    <section class="sec" id="news">
      <div class="container">
        <header class="sec-head reveal"><p class="sec-en">News</p><h2>お知らせ</h2></header>
        <div class="news-box reveal" tabindex="0" role="region" aria-label="お知らせの一覧（スクロールできます）"><ul class="news-list">${m.news.map(li).join("")}</ul></div>
        <p class="more-link"><a href="news.html">お知らせの詳細を見る →</a></p>
      </div>
    </section>`;
  }

  /* ABOUT US（劇団紹介と入団案内をまとめた簡易版） */
  function aboutSection(m) {
    const { site } = m, a = site.about || {}, act = site.activity || {}, j = site.join || {};
    const facts = [["活動日", act.day], ["時間", act.time], ["場所", act.place], ["団員数", act.members], ["部費", String(j.fee || "").split("（")[0]]].filter(([, v]) => v);
    return `
    <section class="sec" id="about">
      <div class="container about-grid">
        <div class="reveal">
          <header class="sec-head"><p class="sec-en">About Us</p><h2>劇団あしあとについて</h2></header>
          <p class="lead">${a.lead || ""}</p>
          ${list(a.body).slice(0, 1).map((p) => `<p>${p}</p>`).join("")}
          <div class="actions">
            <a class="btn btn-navy" href="about.html">劇団紹介を見る</a>
            <a class="btn btn-line" href="about.html#join">入団案内・見学の申し込み</a>
          </div>
        </div>
        <dl class="facts reveal">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
      </div>
    </section>`;
  }

  /* 過去公演：小さなポスターが横に流れる */
  function archiveSection(m) {
    if (!m.past.length) return "";
    return `
    <section class="sec" id="archive">
      <div class="container">
        <header class="sec-head reveal"><p class="sec-en">Archive</p><h2>これまでのあしあと</h2></header>
        <div class="strip" id="strip" aria-label="過去公演（横にスクロールできます）"><div class="strip-track">${m.past.map(stripItem).join("")}</div></div>
        <p class="more-link"><a href="archive.html">過去公演の一覧を見る →</a></p>
      </div>
    </section>`;
  }

  /* 小さなポスターをゆっくり横に流す（数が少ないときは流さない。触れる・指で動かすと止まる） */
  function flowStrip() {
    const strip = document.getElementById("strip");
    if (!strip || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const track = strip.querySelector(".strip-track");
    if (track.scrollWidth <= strip.clientWidth + 8) return;
    const clone = track.cloneNode(true);
    clone.querySelectorAll("a").forEach((a) => { a.tabIndex = -1; });
    clone.setAttribute("aria-hidden", "true");
    track.insertAdjacentHTML("beforeend", clone.innerHTML);
    let paused = false, last = 0;
    const stop = () => { paused = true; }, go = () => { paused = false; };
    ["pointerenter", "touchstart", "focusin", "wheel"].forEach((ev) => strip.addEventListener(ev, stop, { passive: true }));
    ["pointerleave", "touchend", "focusout"].forEach((ev) => strip.addEventListener(ev, () => setTimeout(go, 1500), { passive: true }));
    const tick = (t) => {
      if (!paused) {
        const half = track.scrollWidth / 2;
        strip.scrollLeft += ((t - last) || 16) * 0.03;
        if (strip.scrollLeft >= half) strip.scrollLeft -= half;
      }
      last = t;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  boot((m) => {
    document.getElementById("main").innerHTML = hero(m) + newsSection(m) + aboutSection(m) + archiveSection(m);
    flowStrip();
  });
})();
