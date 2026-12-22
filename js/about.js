/* 劇団紹介（about.html）の表示。data/site.json の about / activity / schedule から作ります。
   書いていない項目の欄は、自動で表示されません。 */
(function () {
  "use strict";
  const { boot, ext, img, list } = window.Ashiato;
  const DOTS = ["#43c943", "#f2c400", "#ff7a1a", "#e91e9b", "#4fc3f7"];

  function sec(cls, en, title, body, id) {
    return body ? `<section class="sec ${cls}"${id ? ` id="${id}"` : ""}><div class="container"><header class="sec-head reveal"><p class="sec-en">${en}</p><h2>${title}</h2></header>${body}</div></section>` : "";
  }

  function render(m) {
    const { site } = m, a = site.about || {}, act = site.activity || {};
    const main = document.getElementById("main");
    const facts = [["活動日", act.day], ["時間", act.time], ["場所", act.place], ["団員数", act.members]].filter(([, v]) => v);
    const fr = a.frequency || {};

    let html = `
    <section class="sec bg-pale page-head">
      <div class="container">
        <p class="sec-en">About｜劇団紹介</p>
        <h1>劇団あしあと、とは</h1>
        <p class="lead">${a.lead || ""}</p>
        <div class="columns-2 reveal">${list(a.body).map((p) => `<p>${p}</p>`).join("")}</div>
      </div>
    </section>`;

    html += sec("bg-ecru", "Points", "あしあとのいいところ",
      list(a.points).length ? `<ol class="points">${list(a.points).map((p, i) => `<li class="reveal"><span class="dot" style="background:${DOTS[i % DOTS.length]}"></span><div><h3>${p.title}</h3><p>${p.text}</p></div></li>`).join("")}</ol>` : "");

    html += sec("bg-cream", "Activity", "活動について",
      (facts.length ? `<dl class="facts facts-row reveal">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>` : "") +
      ((fr.normal || fr.beforeShow) ? `<div class="freq reveal">${fr.normal ? `<div><h3>ふだんの活動</h3><p>${fr.normal}</p></div>` : ""}${fr.beforeShow ? `<div><h3>公演前の活動</h3><p>${fr.beforeShow}</p></div>` : ""}</div>` : ""));

    html += sec("bg-pale", "Schedule", "1年の流れ",
      list(site.schedule).length ? `<ol class="timeline">${list(site.schedule).map((t, i) => `<li class="reveal"><span class="tl-dot" style="background:${DOTS[i % DOTS.length]}"></span><span class="tl-month">${t.month}</span><h3>${t.title}</h3><p>${t.text}</p></li>`).join("")}</ol>` : "");

    html += sec("bg-ecru", "History", "劇団の歩み",
      list(a.history).length ? `<ol class="history">${list(a.history).map((h) => `<li class="reveal"><span class="hy">${h.year}</span><p>${h.text}</p></li>`).join("")}</ol>` : "");

    html += sec("bg-cream", "Photos", "団員のあつまり・稽古のようす",
      (a.groupPhoto ? `<figure class="wide-photo reveal"><img src="${img(a.groupPhoto)}" alt="団員の集合写真" loading="lazy">${a.groupPhotoCaption ? `<figcaption>${a.groupPhotoCaption}</figcaption>` : ""}</figure>` : "") +
      (list(a.rehearsalPhotos).length ? `<div class="gallery">${list(a.rehearsalPhotos).map((p) => { const f = typeof p === "string" ? p : p.file; const c = typeof p === "string" ? "" : (p.caption || ""); return `<figure class="reveal"><img src="${img(f)}" alt="${c || "稽古のようす"}" loading="lazy">${c ? `<figcaption>${c}</figcaption>` : ""}</figure>`; }).join("")}</div>` : ""));

    html += sec("bg-ecru", "Roles", "いろいろな役割",
      list(a.roles).length ? `<ul class="roles">${list(a.roles).map((r) => `<li class="reveal"><h3>${r.name}</h3><p>${r.text}</p></li>`).join("")}</ul>` : "");

    html += sec("bg-pale", "Interview", "団員インタビュー",
      list(a.interviews).length ? `<div class="interviews">${list(a.interviews).map((iv) => `
        <article class="interview reveal">
          ${iv.photo ? `<img src="${img(iv.photo)}" alt="${iv.name || ""}" loading="lazy">` : ""}
          <div><p class="iv-name">${iv.name || ""}${iv.role ? `<small>${iv.role}</small>` : ""}</p>
          ${list(iv.qa).length ? list(iv.qa).map((x) => `<p class="iv-q">${x.q}</p><p class="iv-a">${x.a}</p>`).join("") : `<p class="iv-a">${iv.text || ""}</p>`}</div>
        </article>`).join("")}</div>` : "");

    html += sec("bg-cream", "note", "noteの記事",
      list(a.notes).length ? `<ul class="link-list">${list(a.notes).map((n) => `<li><a href="${n.url}" ${ext}>${n.title || n.url} ↗</a>${n.date ? `<small>${n.date}</small>` : ""}</li>`).join("")}</ul>` : "");

    main.innerHTML = html;
  }

  boot(render);
})();
