/* ABOUT US（about.html）の表示：劇団紹介 ＋ 入団案内（#join）
   data/site.json の about / activity / schedule / join から作ります。
   書いていない項目の欄は、自動で表示されません。 */
(function () {
  "use strict";
  const { boot, ext, img, list } = window.Ashiato;
  const DOTS = ["#192D40"];   // 点の色（紺色）

  function sec(en, title, body, id) {
    return body ? `<section class="sec"${id ? ` id="${id}"` : ""}><div class="container"><header class="sec-head reveal"><p class="sec-en">${en}</p><h2>${title}</h2></header>${body}</div></section>` : "";
  }
  const timeline = (items) => `<ol class="timeline">${list(items).map((t, i) => `<li class="reveal"><span class="tl-dot" style="background:${DOTS[i % DOTS.length]}"></span><span class="tl-month">${t.month}</span><h3>${t.title}</h3><p>${t.text}</p></li>`).join("")}</ol>`;

  function render(m) {
    const { site } = m, a = site.about || {}, act = site.activity || {}, j = site.join || {};
    const main = document.getElementById("main");
    const facts = [["活動日", act.day], ["時間", act.time], ["場所", act.place], ["団員数", act.members], ["部費", String(j.fee || "").split("（")[0]]].filter(([, v]) => v);
    const fr = a.frequency || {};

    let buttons = "";
    if (j.formUrl) buttons += `<a class="btn btn-red" href="${j.formUrl}" ${ext}>${j.formText || "フォームで申し込む"}</a>`;
    if (j.dmUrl) buttons += `<a class="btn ${j.formUrl ? "btn-line" : "btn-red"}" href="${j.dmUrl}" ${ext}>${j.dmText || "InstagramのDMで見学を申し込む"}</a>`;
    if (site.contact && site.contact.email) buttons += `<a class="btn btn-line" href="mailto:${site.contact.email}">メールで申し込む</a>`;

    let html = `
    <section class="sec page-head">
      <div class="container">
        <p class="sec-en">About Us｜劇団紹介・入団案内</p>
        <h1>劇団あしあと<span class="h1-sub">　とは</span></h1>
        <p class="lead">${a.lead || ""}</p>
        <div class="intro-grid"><div class="intro reveal"><p>${list(a.body).join("")}</p></div><img class="intro-logo" src="images/logo.webp" alt="" width="420" height="420"></div>
      </div>
    </section>`;

    html += sec("Activity", "活動について",
      (facts.length ? `<dl class="facts facts-row reveal">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>` : "") +
      ((fr.normal || fr.beforeShow) ? `<div class="freq reveal">${fr.normal ? `<div><h3>ふだんの活動</h3><p>${fr.normal}</p></div>` : ""}${fr.beforeShow ? `<div><h3>公演前の活動</h3><p>${fr.beforeShow}</p></div>` : ""}</div>` : ""));

    html += sec("Features", "あしあとの特徴",
      list(a.points).length ? `<ol class="points">${list(a.points).map((p, i) => `<li class="reveal"><span class="dot" style="background:${DOTS[i % DOTS.length]}"></span><div><h3>${p.title}</h3><p>${p.text}</p></div></li>`).join("")}</ol>` : "");

    html += sec("Schedule", "1年の流れ", list(site.schedule).length ? timeline(site.schedule) : "");

    html += sec("History", "劇団の歩み",
      list(a.history).length ? `<ol class="history">${list(a.history).map((h) => `<li class="reveal"><span class="hy">${h.year}</span><p>${h.text}</p></li>`).join("")}</ol>` : "");

    html += sec("Photos", "団員のあつまり・稽古のようす",
      (a.groupPhoto ? `<figure class="wide-photo reveal"><img src="${img(a.groupPhoto)}" alt="団員の集合写真" loading="lazy">${a.groupPhotoCaption ? `<figcaption>${a.groupPhotoCaption}</figcaption>` : ""}</figure>` : "") +
      (list(a.rehearsalPhotos).length ? `<div class="gallery">${list(a.rehearsalPhotos).map((p) => { const f = typeof p === "string" ? p : p.file; const c = typeof p === "string" ? "" : (p.caption || ""); return `<figure class="reveal"><img src="${img(f)}" alt="${c || "稽古のようす"}" loading="lazy">${c ? `<figcaption>${c}</figcaption>` : ""}</figure>`; }).join("")}</div>` : ""));

    html += sec("Roles", "いろいろな役割",
      list(a.roles).length ? `<ul class="roles">${list(a.roles).map((r) => `<li class="reveal"><h3>${r.name}</h3><p>${r.text}</p></li>`).join("")}</ul>` : "");

    html += sec("Interview", "団員インタビュー",
      list(a.interviews).length ? `<div class="interviews">${list(a.interviews).map((iv) => `
        <article class="interview reveal">
          ${iv.photo ? `<img src="${img(iv.photo)}" alt="${iv.name || ""}" loading="lazy">` : ""}
          <div><p class="iv-name">${iv.name || ""}${iv.role ? `<small>${iv.role}</small>` : ""}</p>
          ${list(iv.qa).length ? list(iv.qa).map((x) => `<p class="iv-q">${x.q}</p><p class="iv-a">${x.a}</p>`).join("") : `<p class="iv-a">${iv.text || ""}</p>`}</div>
        </article>`).join("")}</div>` : "");

    html += sec("note", "noteの記事",
      list(a.notes).length ? `<ul class="link-list">${list(a.notes).map((n) => `<li><a href="${n.url}" ${ext}>${n.title || n.url} ↗</a>${n.date ? `<small>${n.date}</small>` : ""}</li>`).join("")}</ul>` : "");

    /* ---- 入団案内（#join） ---- */
    html += `
    <section class="sec" id="join">
      <div class="container">
        <header class="sec-head reveal"><p class="sec-en">Join Us｜入団案内</p><h2>一緒にあしあとを<br class="sp">残しませんか？</h2></header>
        <p class="prose reveal">${j.notice || ""}</p>
        <div class="actions">${buttons}</div>
        ${list(j.photos).length ? `<div class="gallery" style="margin-top:24px">${list(j.photos).map((p) => `<figure class="reveal"><img src="${img(p)}" alt="活動のようす" loading="lazy"></figure>`).join("")}</div>` : ""}
      </div>
    </section>`;
    html += sec("Flow", "入団までの流れ",
      list(j.flow).length ? `<ol class="flow">${list(j.flow).map((f, i) => `<li class="reveal"><span class="flow-n">${i + 1}</span><div><h3>${f.title}</h3><p>${f.text}</p></div></li>`).join("")}</ol>` : "");
    html += sec("Voice", "団員の声",
      list(j.voices).length ? `<ul class="voices">${list(j.voices).map((v) => `<li class="reveal"><p>${v.text}</p><small>${v.name || ""}${v.note ? `（${v.note}）` : ""}</small></li>`).join("")}</ul>` : "");
    html += sec("Q&A", "よくある質問",
      list(j.faq).length ? `<dl class="faq">${list(j.faq).map((f) => `<div class="reveal"><dt>${f.q}</dt><dd>${f.a}</dd></div>`).join("")}</dl>` : "");
    html += `<section class="sec"><div class="container"><header class="sec-head reveal"><p class="sec-en">Apply</p><h2>まずは見学から</h2></header>
      <p>見るだけ、話を聞くだけでも大丈夫です。気軽に連絡してください。</p><div class="actions">${buttons}</div></div></section>`;

    main.innerHTML = html;
  }

  boot(render);
})();
