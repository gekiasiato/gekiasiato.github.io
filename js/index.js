/* トップページ（index.html）の表示 */
(function () {
  "use strict";
  const { boot, ext, img, list, stripItem, esc } = window.Ashiato;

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

  /* トップの大きな写真：集合写真・舞台写真から最大6枚を、順にゆっくり切り替える */
  function heroPhotos(m) {
    const list = [];
    if (m.site.heroPhoto) list.push(m.site.heroPhoto);
    m.past.forEach((s) => { if (s.groupPhoto) list.push(s.groupPhoto); });
    m.past.forEach((s) => (s.photos || []).forEach((p) => list.push(p)));
    return list.filter((p, i) => p && list.indexOf(p) === i).slice(0, 6);
  }
  function hero(m) {
    const ph = heroPhotos(m);
    return `
    <div class="cover${ph.length ? "" : " no-photo"}" id="cover">
      ${ph.map((p, i) => `<div class="slide${i === 0 ? " on" : ""}"><img src="${img(p)}" alt="" ${i ? 'loading="lazy"' : ""}></div>`).join("")}
      <div class="copy">
        <img class="badge" src="images/logo-clear.webp" alt="" width="1000" height="1020">
        <div class="label">TOTTORI UNIVERSITY THEATER CLUB</div>
        <h1><small>鳥取大学演劇サークル</small>劇団あしあと</h1>
        <p>${m.site.catchCopy || ""}</p>
      </div>
      <a class="scroll" href="#main-start" aria-label="下へスクロール"><span>SCROLL</span><i></i></a>
      ${ph.length > 1 ? `<div class="ctrl"><div class="bars">${ph.map((_, i) => `<button type="button" aria-label="${i + 1}枚目の写真"><i></i></button>`).join("")}</div><button type="button" class="pause" aria-label="自動で切り替えるのを止める">ⅠⅠ</button></div>` : ""}
    </div>`;
  }
  /* 切り替え：約6秒ごと。バーを押すとその写真へ、右の ⅠⅠ で停止（「動きを減らす」設定のときは自動で動かない） */
  function slideshow() {
    const box = document.getElementById("cover");
    if (!box) return;
    const slides = box.querySelectorAll(".slide"), bars = box.querySelectorAll(".bars button"), pb = box.querySelector(".pause");
    if (slides.length < 2) return;
    const DUR = 6000, reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cur = 0, timer = null, playing = !reduce;
    box.style.setProperty("--dur", DUR + "ms");
    if (reduce) box.classList.add("still");
    const show = (n) => {
      cur = (n + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle("on", i === cur));
      bars.forEach((b, i) => { b.classList.remove("on"); b.classList.toggle("done", i < cur || (!playing && i === cur)); });
      if (playing) { void box.offsetWidth; bars[cur].classList.add("on"); }
    };
    const loop = () => { clearTimeout(timer); if (playing) timer = setTimeout(() => { show(cur + 1); loop(); }, DUR); };
    bars.forEach((b, i) => b.addEventListener("click", () => { show(i); loop(); }));
    pb.addEventListener("click", () => {
      playing = !playing;
      pb.textContent = playing ? "ⅠⅠ" : "▶";
      pb.setAttribute("aria-label", playing ? "自動で切り替えるのを止める" : "自動で切り替える");
      show(cur); loop();
    });
    if (reduce) { pb.textContent = "▶"; }
    show(0); loop();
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

  /* 過去公演：ポスターが順に現れて並ぶ */
  function archiveSection(m) {
    if (!m.past.length) return "";
    return `<section class="sec reveal" id="archive"><div class="label">ARCHIVE</div><h2>これまでのあしあと</h2>
      <div class="strip" aria-label="過去公演"><div class="strip-track">${m.past.map(stripItem).join("")}</div></div>
      <a class="more" href="archive.html">過去公演の一覧を見る</a></section>`;
  }

  boot((m) => {
    document.getElementById("main").innerHTML = `${hero(m)}<div class="wrap" id="main-start">${ticket(m)}${newsSection(m)}${aboutSection(m)}${archiveSection(m)}</div>`;
    slideshow();
  });
})();
