/* お知らせのページ（news.html）の表示：data/news.json を新しい順に全部並べます。
   title があれば見出し、text が本文（改行は \n で書く）。title がなければ text を見出しとして表示します。
   category（お知らせ・募集など）があれば日付の下に表示、link があれば「くわしくはこちら」ボタンを出します。 */
(function () {
  "use strict";
  const { boot, ext, br, mast } = window.Ashiato;

  function render(m) {
    const main = document.getElementById("main");
    const items = m.news.map((n, i) => {
      const title = n.title || n.text || "";
      const body = n.title ? br(n.text) : "";
      return `<article class="news-article reveal" id="n${i}">
        <div><time>${n.date || ""}</time><small>${n.category || "お知らせ"}</small></div>
        <div>
          <h2>${title}</h2>
          ${body ? `<p class="prose">${body}</p>` : ""}
          ${n.link ? `<div class="actions"><a href="${n.link}" ${/^https?:/.test(n.link) ? ext : ""}>${n.linkText || "くわしくはこちら"}</a></div>` : ""}
        </div>
      </article>`;
    }).join("");
    main.innerHTML = `<div class="wrap narrow">${mast("NEWS", "お知らせ", "")}${items || '<p class="muted">お知らせはまだありません。</p>'}</div>`;
    if (location.hash) { const el = document.querySelector(location.hash); if (el) el.scrollIntoView(); }
  }

  boot(render);
})();
