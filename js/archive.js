/* 過去公演一覧（archive.html）の表示：公演名を選んで、各公演のページへ（年度ごと・新しい順） */
(function () {
  "use strict";
  const { boot, img } = window.Ashiato;
  const FILTER_FROM = 9;   // 公演がこの数以上になったら、絞り込みの欄を出す

  function row(s) {
    const pic = s.poster || s.groupPhoto || (s.photos && s.photos[0]) || "";
    return `<a class="arch-row" href="${s.url}">
      ${pic ? `<span class="arch-bg" style="background-image:url('${img(pic)}')"></span>` : ""}
      <span class="arch-date">${s.dateShort}</span>
      <span class="arch-title">${s.title || ""}</span>
      ${s.tag || s.type ? `<span class="arch-tag">${s.tag || s.type}</span>` : ""}
    </a>`;
  }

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
        ? ys.map((y) => `<p class="arch-year">${y ? y + "年度" : "年度不明"}</p><div class="arch-list">${byYear[y].map(row).join("")}</div>`).join("")
        : `<p class="muted">該当する公演はありません。</p>`;
    };

    main.innerHTML = `
    <section class="sec page-head">
      <div class="container">
        <p class="sec-en">Archive｜過去公演</p>
        <h1>これまでのあしあと</h1>
        <p class="page-sub">${all.length ? "見たい公演を選ぶと、その公演のページが開きます。" : "過去公演の記録は、これから少しずつ増えていきます。"}</p>
        ${useFilter ? `<div class="filters">
          <label>年度 <select id="f-year"><option value="">すべて</option>${years.map((y) => `<option value="${y}">${y}年度</option>`).join("")}</select></label>
          <label>種類 <select id="f-type"><option value="">すべて</option>${types.map((t) => `<option>${t}</option>`).join("")}</select></label>
        </div>` : ""}
      </div>
    </section>
    <section class="sec" style="padding-top:0"><div class="container" id="archive-list">${draw("", "")}</div></section>`;

    if (useFilter) {
      const apply = () => { document.getElementById("archive-list").innerHTML = draw(document.getElementById("f-year").value, document.getElementById("f-type").value); };
      document.getElementById("f-year").addEventListener("change", apply);
      document.getElementById("f-type").addEventListener("change", apply);
    }
  }

  boot(render);
})();
