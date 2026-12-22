/* 過去公演一覧（archive.html）の表示：ポスターのギャラリー・年度ごと・新しい順 */
(function () {
  "use strict";
  const { boot, posterTile } = window.Ashiato;
  const FILTER_FROM = 9;   // 公演がこの数以上になったら、絞り込みの欄を出す

  function render(m) {
    const main = document.getElementById("main");
    const all = m.past;
    const types = [...new Set(all.map((s) => s.tag || s.type).filter(Boolean))];
    const years = [...new Set(all.map((s) => s.year))].sort((a, b) => b - a);
    const useFilter = all.length >= FILTER_FROM;

    const draw = (yearSel, typeSel) => {
      const shown = all.filter((s) => (!yearSel || s.year === +yearSel) && (!typeSel || (s.tag || s.type) === typeSel));
      const byYear = {};
      shown.forEach((s) => (byYear[s.year] = byYear[s.year] || []).push(s));
      const ys = Object.keys(byYear).map(Number).sort((a, b) => b - a);
      return ys.length
        ? ys.map((y) => `<section class="year-block"><h2 class="year-title">${y ? y + "年度" : "年度不明"}<small>${byYear[y].length}公演</small></h2><div class="tile-grid tiles-4">${byYear[y].map(posterTile).join("")}</div></section>`).join("")
        : `<p class="muted">該当する公演はありません。</p>`;
    };

    main.innerHTML = `
    <section class="sec bg-ecru page-head">
      <div class="container">
        <p class="sec-en">Archive｜過去公演</p>
        <h1>これまでのあしあと</h1>
        <p class="page-sub">${all.length ? `これまでに上演した公演の記録です。ポスターを押すと、各公演のページが開きます。` : "過去公演の記録は、これから少しずつ増えていきます。"}</p>
        ${useFilter ? `<div class="filters">
          <label>年度 <select id="f-year"><option value="">すべて</option>${years.map((y) => `<option value="${y}">${y}年度</option>`).join("")}</select></label>
          <label>種類 <select id="f-type"><option value="">すべて</option>${types.map((t) => `<option>${t}</option>`).join("")}</select></label>
        </div>` : ""}
      </div>
    </section>
    <section class="sec bg-ecru archive-body"><div class="container" id="archive-list">${draw("", "")}</div></section>`;

    if (useFilter) {
      const apply = () => {
        document.getElementById("archive-list").innerHTML = draw(document.getElementById("f-year").value, document.getElementById("f-type").value);
        document.querySelectorAll("#archive-list .reveal").forEach((e) => e.classList.add("in"));
      };
      document.getElementById("f-year").addEventListener("change", apply);
      document.getElementById("f-type").addEventListener("change", apply);
    }
  }

  boot(render);
})();
