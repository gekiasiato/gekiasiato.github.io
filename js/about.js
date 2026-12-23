/* ABOUT US（about.html）の表示：劇団紹介 ＋ 入団案内（#join）
   data/site.json の about / activity / schedule / join から作ります。
   書いていない項目の欄は、自動で表示されません。 */
(function () {
  "use strict";
  const { boot, ext, img, list, mast, esc } = window.Ashiato;

  /* 役職のアイコン（役職名で対応させます。名前にこの言葉が入っていれば表示。追加した役職はアイコンなしで表示） */
  const ICON = {
    actor: '<svg aria-hidden="true" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round"><circle cx="34" cy="35" r="26" fill="#dfebf7" stroke="none"/><path d="M9 17Q31 25 53 17L51 39Q48 54 31 60Q14 54 11 39Z M16 32Q21 27 26 33Q21 36 16 32M36 33Q41 27 46 32Q41 36 36 33M21 42Q31 47 41 42Q31 59 21 42Z"/></svg>',
    director: '<svg aria-hidden="true" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round"><circle cx="34" cy="35" r="26" fill="#dfebf7" stroke="none"/><path d="M9 23H55V56H9Z M9 23L6 13L51 3L54 13Z M18 11L27 19M33 8L42 16M9 32H55M18 32L25 23M34 32L41 23M27 38V50L38 44Z"/></svg>',
    writer: '<svg aria-hidden="true" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round"><circle cx="34" cy="35" r="26" fill="#dfebf7" stroke="none"/><path d="M35 8H11V57H48V38M18 19H32M18 27H26M18 49H39M26 42L29 32L51 10Q54 7 57 10Q60 13 57 16L35 38Z M46 15L52 21M29 32L35 38"/></svg>',
    lighting: '<svg aria-hidden="true" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round"><circle cx="34" cy="35" r="26" fill="#dfebf7" stroke="none"/><path d="M7 22L16 8L43 24L32 42L5 26Z M13 13L38 29M40 29L54 28L42 48L35 37M12 31Q10 42 23 42H26V55M15 56H37M21 33A3 3 0 1 0 27 33A3 3 0 1 0 21 33"/></svg>',
    sound: '<svg aria-hidden="true" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round"><circle cx="34" cy="35" r="26" fill="#dfebf7" stroke="none"/><path d="M8 38V30A24 24 0 0 1 56 30V38M8 34Q4 34 4 42Q4 50 10 50H14V34ZM56 34Q60 34 60 42Q60 50 54 50H50V34ZM15 31H20V53H15ZM44 31H49V53H44ZM27 32V43M32 25V48M37 30V40"/></svg>',
    set: '<svg aria-hidden="true" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round"><circle cx="34" cy="35" r="26" fill="#dfebf7" stroke="none"/><path d="M5 55H59M8 55V9H56V55M9 10Q32 29 55 10M21 17Q19 32 9 36Q17 36 18 55M43 17Q45 32 55 36Q47 36 46 55M8 37L16 34M56 37L48 34M23 55V43L32 36L41 43V55M31 55V48H35V55"/></svg>',
    costume: '<svg aria-hidden="true" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round"><circle cx="34" cy="35" r="26" fill="#dfebf7" stroke="none"/><path d="M26 12A6 6 0 1 1 35 17Q32 19 32 22V25M32 25L6 42Q2 46 9 46H55Q62 46 58 42ZM21 32Q32 45 43 32M12 52H52"/></svg>',
    production: '<svg aria-hidden="true" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round"><circle cx="34" cy="35" r="26" fill="#dfebf7" stroke="none"/><path d="M6 16H58V25A7 7 0 0 0 58 39V48H6V39A7 7 0 0 0 6 25ZM42 17V21M42 26V30M42 35V39M42 44V47M25 22L28 29L35 30L30 35L31 42L25 38L18 42L20 35L15 30L22 29Z"/></svg>',
  };
  const ROLE_KEY = [["役者", "actor"], ["演出", "director"], ["脚本", "writer"], ["照明", "lighting"], ["音響", "sound"], ["美術", "set"], ["衣装", "costume"], ["制作", "production"]];
  const iconFor = (name) => { const f = ROLE_KEY.find(([k]) => String(name).includes(k)); return f ? ICON[f[1]] : ""; };

  const sec = (en, title, body, id) => body ? `<section class="about-sec reveal"${id ? ` id="${id}"` : ""}><div class="label">${en}</div><h2>${title}</h2>${body}</section>` : "";
  const num = (i) => String(i + 1).padStart(2, "0");

  function render(m) {
    const { site } = m, a = site.about || {}, act = site.activity || {}, j = site.join || {};
    const main = document.getElementById("main");
    const facts = [["活動日", act.day], ["時間", act.time], ["場所", act.place], ["団員数", act.members], ["部費", String(j.fee || "").split("（")[0]]].filter(([, v]) => v);
    const fr = a.frequency || {};

    let buttons = "";
    if (j.formUrl) buttons += `<a href="${j.formUrl}" ${ext}>${j.formText || "フォームで申し込む"}</a>`;
    if (j.dmUrl) buttons += `<a ${j.formUrl ? 'class="line" ' : ""}href="${j.dmUrl}" ${ext}>${j.dmText || "InstagramのDMで見学を申し込む"}</a>`;
    if (site.contact && site.contact.email) buttons += `<a class="line" href="mailto:${site.contact.email}">メールで申し込む</a>`;

    let html = `${mast("ABOUT US　／　劇団紹介・入団案内", "劇団あしあととは", a.lead || "")}
    <div class="intro"><div class="prose"><p>${list(a.body).join("")}</p></div><img class="intro-logo" src="images/logo-clear.webp" alt="" width="1000" height="1020"></div>`;

    html += sec("ACTIVITY", "活動について",
      (facts.length ? `<dl class="facts wide">${facts.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl>` : "") +
      ((fr.normal || fr.beforeShow) ? `<div class="grid">${fr.normal ? `<div><h3>ふだんの活動</h3><p>${fr.normal}</p></div>` : ""}${fr.beforeShow ? `<div><h3>公演前の活動</h3><p>${fr.beforeShow}</p></div>` : ""}</div>` : ""));

    html += sec("FEATURES", "あしあとの特徴",
      list(a.points).length ? `<div class="grid">${list(a.points).map((p, i) => `<div><h3><i>${num(i)}</i>${p.title}</h3><p>${p.text}</p></div>`).join("")}</div>` : "");

    const sch = list(site.schedule);
    html += sec("SCHEDULE", "1年の流れ",
      sch.length ? `<ol class="timeline${sch.length === 3 ? " n3" : sch.length === 5 ? " n5" : ""}">${sch.map((t, i) => `<li class="reveal" style="--order:${i}"><b>${t.month}</b><h3>${t.title}</h3><p>${t.text}</p></li>`).join("")}</ol>` : "");

    html += sec("HISTORY", "劇団の歩み",
      list(a.history).length ? `<ul class="hist">${list(a.history).map((h) => `<li><b>${h.year}</b><p>${h.text}</p></li>`).join("")}</ul>` : "");

    html += sec("PHOTOS", "団員のあつまり・稽古のようす",
      (a.groupPhoto ? `<figure class="photo-wide"><img src="${img(a.groupPhoto)}" alt="団員の集合写真" loading="lazy">${a.groupPhotoCaption ? `<figcaption>${a.groupPhotoCaption}</figcaption>` : ""}</figure>` : "") +
      (list(a.rehearsalPhotos).length ? `<div class="photos">${list(a.rehearsalPhotos).map((p) => { const f = typeof p === "string" ? p : p.file; const c = typeof p === "string" ? "" : (p.caption || ""); return `<figure><img src="${img(f)}" alt="${esc(c) || "稽古のようす"}" loading="lazy">${c ? `<figcaption>${c}</figcaption>` : ""}</figure>`; }).join("")}</div>` : ""));

    html += sec("ROLES", "いろいろな役割",
      list(a.roles).length ? `<ul class="roles">${list(a.roles).map((r, i) => `<li class="role"><div><h3><i>${num(i)}</i>${r.name}</h3><p>${r.text}</p></div>${iconFor(r.name)}</li>`).join("")}</ul>` : "");

    html += sec("INTERVIEW", "団員インタビュー",
      list(a.interviews).length ? list(a.interviews).map((iv) => `
        <article class="interview">
          ${iv.photo ? `<img src="${img(iv.photo)}" alt="${esc(iv.name)}" loading="lazy">` : "<span></span>"}
          <div><p class="iv-name">${iv.name || ""}${iv.role ? `<small>${iv.role}</small>` : ""}</p>
          ${list(iv.qa).length ? list(iv.qa).map((x) => `<p class="iv-q">${x.q}</p><p>${x.a}</p>`).join("") : `<p>${iv.text || ""}</p>`}</div>
        </article>`).join("") : "");

    html += sec("NOTE", "noteの記事",
      list(a.notes).length ? `<ul class="link-list">${list(a.notes).map((n) => `<li><a href="${n.url}" ${ext}>${n.title || n.url} ↗</a>${n.date ? `<small>${n.date}</small>` : ""}</li>`).join("")}</ul>` : "");

    /* ---- 入団案内（#join） ---- */
    html += sec("JOIN US　／　入団案内", "一緒にあしあとを<br class=\"sp\">残しませんか？",
      `${j.notice ? `<p class="prose">${j.notice}</p>` : ""}<div class="actions" style="margin-top:22px">${buttons}</div>` +
      (list(j.photos).length ? `<div class="photos" style="margin-top:24px">${list(j.photos).map((p) => `<figure><img src="${img(p)}" alt="活動のようす" loading="lazy"></figure>`).join("")}</div>` : ""), "join");
    html += sec("FLOW", "入団までの流れ",
      list(j.flow).length ? `<ol class="flow">${list(j.flow).map((f) => `<li><h3>${f.title}</h3><p>${f.text}</p></li>`).join("")}</ol>` : "");
    html += sec("VOICE", "団員の声",
      list(j.voices).length ? `<ul class="voice-list">${list(j.voices).map((v) => `<li><p>${v.text}</p><small>${v.name || ""}${v.note ? `（${v.note}）` : ""}</small></li>`).join("")}</ul>` : "");
    html += sec("Q &amp; A", "よくある質問",
      list(j.faq).length ? list(j.faq).map((f) => `<details><summary>${f.q}</summary><p>${f.a}</p></details>`).join("") : "");
    html += sec("APPLY", "まずは見学から", `<p>見るだけ、話を聞くだけでも大丈夫です。気軽に連絡してください。</p><div class="actions" style="margin-top:18px">${buttons}</div>`);

    main.innerHTML = `<div class="wrap narrow">${html}</div>`;
  }

  boot(render);
})();
