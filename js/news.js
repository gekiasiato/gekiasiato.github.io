/* お知らせのページ（news.html）の表示：data/news.json を新しい順に全部並べます。
   title があれば見出し、text が本文（改行は \n で書く）。title がなければ text を見出しとして表示します。 */
(function () {
  "use strict";
  const { boot, ext, br } = window.Ashiato;

  function render(m) {
    const main = document.getElementById("main");
    const items = m.news.map((n, i) => {
      const title = n.title || n.text || "";
      const body = n.title ? br(n.text) : "";
      return `<article class="news-article" id="n${i}">
        <time>${n.date || ""}</time>
        <h2>${n.link ? `<a href="${n.link}" ${ext}>${title}</a>` : title}</h2>
        ${body ? `<p>${body}</p>` : ""}
      </article>`;
    }).join("");
    main.innerHTML = `
    <section class="sec page-head news-page">
      <div class="container">
        <p class="sec-en">News｜お知らせ</p>
        <h1>お知らせ</h1>
        <div style="margin-top:24px">${items || '<p class="muted">お知らせはまだありません。</p>'}</div>
      </div>
    </section>`;
    if (location.hash) { const el = document.querySelector(location.hash); if (el) el.scrollIntoView(); }
  }

  boot(render);
})();
