/* 入団案内（join.html）の表示。data/site.json の join / activity / schedule から作ります。 */
(function () {
  "use strict";
  const { boot, ext, img, list } = window.Ashiato;
  const DOTS = ["#43c943", "#f2c400", "#ff7a1a", "#e91e9b", "#4fc3f7"];

  function sec(cls, en, title, body, id) {
    return body ? `<section class="sec ${cls}"${id ? ` id="${id}"` : ""}><div class="container"><header class="sec-head reveal"><p class="sec-en">${en}</p><h2>${title}</h2></header>${body}</div></section>` : "";
  }

  function render(m) {
    const { site } = m, j = site.join || {}, act = site.activity || {};
    const main = document.getElementById("main");
    const facts = [["活動日", act.day], ["時間", act.time], ["場所", act.place], ["団員数", act.members], ["団費", j.fee]].filter(([, v]) => v);

    let buttons = "";
    if (j.formUrl) buttons += `<a class="btn btn-red" href="${j.formUrl}" ${ext}>${j.formText || "フォームで申し込む"}</a>`;
    if (j.dmUrl) buttons += `<a class="btn ${j.formUrl ? "btn-line" : "btn-red"}" href="${j.dmUrl}" ${ext}>${j.dmText || "InstagramのDMで見学を申し込む"}</a>`;
    if (site.contact && site.contact.email) buttons += `<a class="btn btn-line" href="mailto:${site.contact.email}">メールで申し込む</a>`;

    let html = `
    <section class="sec bg-blue2 page-head">
      <div class="container">
        <p class="sec-en">Join Us｜入団案内</p>
        <h1>一緒にあしあとを<br class="sp">残しませんか？</h1>
        <p class="prose">${j.notice || ""}</p>
        <div class="actions">${buttons}</div>
      </div>
    </section>`;

    html += sec("bg-pale", "Activity", "活動のようす",
      (facts.length ? `<dl class="facts facts-row reveal">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>` : "") +
      (list(j.photos).length ? `<div class="gallery">${list(j.photos).map((p) => `<figure class="reveal"><img src="${img(p)}" alt="活動のようす" loading="lazy"></figure>`).join("")}</div>` : ""));

    html += sec("bg-cream", "Flow", "入団までの流れ",
      list(j.flow).length ? `<ol class="flow">${list(j.flow).map((f, i) => `<li class="reveal"><span class="flow-n">${i + 1}</span><div><h3>${f.title}</h3><p>${f.text}</p></div></li>`).join("")}</ol>` : "");

    html += sec("bg-ecru", "Schedule", "1年の流れ",
      list(site.schedule).length ? `<ol class="timeline">${list(site.schedule).map((t, i) => `<li class="reveal"><span class="tl-dot" style="background:${DOTS[i % DOTS.length]}"></span><span class="tl-month">${t.month}</span><h3>${t.title}</h3><p>${t.text}</p></li>`).join("")}</ol>` : "");

    html += sec("bg-pale", "Voice", "団員の声",
      list(j.voices).length ? `<ul class="voices">${list(j.voices).map((v) => `<li class="reveal"><p>${v.text}</p><small>${v.name || ""}${v.note ? `（${v.note}）` : ""}</small></li>`).join("")}</ul>` : "");

    html += sec("bg-blue2", "Q&A", "よくある質問",
      list(j.faq).length ? `<dl class="faq">${list(j.faq).map((f) => `<div class="reveal"><dt>${f.q}</dt><dd>${f.a}</dd></div>`).join("")}</dl>` : "");

    html += `
    <section class="sec bg-ecru apply"><div class="container">
      <header class="sec-head reveal"><p class="sec-en">Apply</p><h2>まずは見学から</h2></header>
      <p>見るだけ、話を聞くだけでも大丈夫です。気軽に連絡してください。</p>
      <div class="actions">${buttons}</div>
    </div></section>`;

    main.innerHTML = html;
  }

  boot(render);
})();
