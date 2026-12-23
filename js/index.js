/* トップページ（index.html）の表示 */
(function () {
  "use strict";
  const { boot, ext, img, list, waves, STAR, TRAIL, stripItem, esc } = window.Ashiato;

  /* 右に出す集合写真：site.json の heroPhoto。空なら、直近の過去公演の集合写真 */
  function heroPhotoFile(m) {
    if (m.site.heroPhoto) return m.site.heroPhoto;
    const s = m.past.find((x) => x.groupPhoto);
    return s ? s.groupPhoto : "";
  }
  /* 写真の下の小さな文字（site.json の heroCaption。なければ直近の公演の日付） */
  function heroCaption(m) {
    if (m.site.heroCaption) return m.site.heroCaption;
    const s = m.past[0];
    if (!s || !s.dateShort) return "";
    const found = (s.type || "").match(/春季|夏季|秋季|冬季|新歓/);
    const season = found ? { 春季: "SPRING", 夏季: "SUMMER", 秋季: "AUTUMN", 冬季: "WINTER", 新歓: "WELCOME" }[found[0]] : "STAGE";
    return `${season} &nbsp; ${s.dateShort}`;
  }

  /* 青いチケット風のお知らせ（公演の状態によって中身が変わる） */
  function ticket(m) {
    const { next, afterglow, mode } = m;
    if (mode === "reservation" || mode === "announced") {
      const poster = next.poster ? `<a class="tk-poster" href="${next.url}"><img src="${img(next.poster)}" alt="${esc(next.titlePlain)}のポスター"></a>` : "";
      return `<aside class="ticket reveal" aria-label="次回公演のお知らせ">
        ${poster}
        <div class="message">
          <div class="label">NEXT STAGE</div>
          ${next.type ? `<p class="tk-type">${next.type}</p>` : ""}
          <h2>${next.title || ""}</h2>
          <p class="tk-info">${next.dateLine || "日時未定"}　／　${next.placeName || "会場未定"}</p>
        </div>
        <div class="actions"><a href="${next.url}">公演詳細を見る</a>${mode === "reservation" ? `<a class="reserve" href="${next.reserveUrl}" ${ext}>チケット予約</a>` : ""}</div>
        <div class="serial" aria-hidden="true">ASHIATO</div>
      </aside>`;
    }
    if (mode === "afterglow") {
      return `<aside class="ticket reveal" aria-label="公演のお知らせ">
        <div class="message"><div class="label">THANK YOU</div><h2>${afterglow.title || ""}</h2><p>終演しました。ご来場、ありがとうございました。</p></div>
        <div class="actions"><a href="${afterglow.url}">公演の記録を見る</a></div>
        <div class="serial" aria-hidden="true">ASHIATO</div>
      </aside>`;
    }
    return `<aside class="ticket reveal" aria-label="次回公演のお知らせ">
      <div class="message"><div class="label">NEXT STAGE</div><h2>次回公演は未定です</h2><p>決まりしだい、<a href="news.html">お知らせ</a>とSNSでお伝えします。</p></div>
      <div class="actions">${m.past.length ? `<a href="archive.html">過去公演を見る</a>` : ""}<a href="about.html#join">入団案内</a></div>
      <div class="serial" aria-hidden="true">ASHIATO</div>
    </aside>`;
  }

  /* 左にロゴ・劇団名、右に白い縁とテープ付きの集合写真 */
  function hero(m) {
    const photo = heroPhotoFile(m), cap = heroCaption(m);
    return `
    <div class="hero${photo ? "" : " no-photo"}">
      ${waves()}
      <div class="title">
        <img class="logo" src="images/logo.webp" alt="" width="420" height="420">
        <div class="label">TOTTORI UNIVERSITY THEATER CLUB</div>
        <h1><small>鳥取大学演劇サークル</small>劇団あしあと</h1>
        <p>${m.site.catchCopy || ""}</p>
      </div>
      ${photo ? `<figure><img src="${img(photo)}" alt="劇団あしあとの集合写真"><figcaption><span>GEKIDAN ASHIATO</span><span>${cap}</span></figcaption>${STAR}${TRAIL}</figure>` : ""}
    </div>`;
  }

  /* お知らせ：日付と見出しの一覧。くわしくは news.html */
  function newsSection(m) {
    if (!m.news.length) return "";
    const rows = m.news.slice(0, 5).map((n, i) => {
      const title = n.title || n.text || "";
      const href = n.title ? `news.html#n${i}` : (n.link || "");
      return `<a class="row" href="${href || "news.html"}"${href && !n.title ? ` ${ext}` : ""}><time>${n.date || ""}</time><span>${title}</span></a>`;
    }).join("");
    return `<section class="sec reveal" id="news"><div class="label">NEWS</div><h2>お知らせ</h2>${rows}<a class="more" href="news.html">お知らせの詳細を見る</a></section>`;
  }

  /* ABOUT US（劇団紹介と入団案内の入口） */
  function aboutSection(m) {
    const { site } = m, a = site.about || {}, act = site.activity || {}, j = site.join || {};
    const facts = [["活動日", act.day], ["時間", act.time], ["場所", act.place], ["団員数", act.members], ["部費", String(j.fee || "").split("（")[0]]].filter(([, v]) => v);
    return `<section class="sec reveal" id="about"><div class="label">ABOUT US</div><h2>劇団あしあとについて</h2>
      <div class="split">
        <div class="copy">
          <p>${a.lead || ""}</p>
          ${list(a.body).length ? `<p>${list(a.body).join("")}</p>` : ""}
          <div class="actions"><a href="about.html">劇団紹介を見る</a><a class="line" href="about.html#join">入団案内・見学の申し込み</a></div>
        </div>
        <dl class="facts">${facts.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl>
      </div></section>`;
  }

  /* 過去公演：ポスターが並ぶ（数が多いと、ゆっくり横に流れる） */
  function archiveSection(m) {
    if (!m.past.length) return "";
    return `<section class="sec reveal" id="archive"><div class="label">ARCHIVE</div><h2>これまでのあしあと</h2>
      <div class="strip" id="strip" aria-label="過去公演"><div class="strip-track">${m.past.map(stripItem).join("")}</div></div>
      <a class="more" href="archive.html">過去公演の一覧を見る</a></section>`;
  }

  /* ポスターが横幅を超えるときだけ、ゆっくり流す（触れる・指で動かすと止まる） */
  function flowStrip() {
    const strip = document.getElementById("strip");
    if (!strip || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const track = strip.querySelector(".strip-track");
    if (track.scrollWidth <= strip.clientWidth + 8) return;
    strip.classList.add("flowing");
    const clone = track.cloneNode(true);
    clone.querySelectorAll("a").forEach((a) => { a.tabIndex = -1; });
    track.setAttribute("data-orig", "1");
    track.insertAdjacentHTML("beforeend", clone.innerHTML);
    let paused = false, last = 0, pos = 0;
    const stop = () => { paused = true; }, go = () => { pos = strip.scrollLeft; paused = false; };
    ["pointerenter", "touchstart", "focusin", "wheel"].forEach((ev) => strip.addEventListener(ev, stop, { passive: true }));
    ["pointerleave", "touchend", "focusout"].forEach((ev) => strip.addEventListener(ev, () => setTimeout(go, 1500), { passive: true }));
    const tick = (t) => {
      if (!paused) {
        const half = track.scrollWidth / 2;
        pos += ((t - last) || 16) * 0.03;
        if (pos >= half) pos -= half;
        strip.scrollLeft = pos;
      }
      last = t;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  boot((m) => {
    document.getElementById("main").innerHTML = `<div class="wrap">${hero(m)}${ticket(m)}${newsSection(m)}${aboutSection(m)}${archiveSection(m)}</div>`;
    flowStrip();
  });
})();
