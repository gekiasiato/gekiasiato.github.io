/* 過去公演一覧（archive.html）の表示：公演を選んで、各公演のページへ（年度ごと・新しい順） */
(function () {
  "use strict";
  const { boot, img, mast } = window.Ashiato;
  const FILTER_FROM = 9;   // 公演がこの数以上になったら、絞り込みの欄を出す

  function row(s) {
    const pic = s.poster || s.groupPhoto || (s.photos && s.photos[0]) || "";
    const tag = s.tag || s.type || "";
    return `<a class="show reveal" href="${s.url}">
      ${pic ? `<span class="show-bg" style="background-image:url('${img(pic)}')"></span><img alt="${s.titlePlain}のポスター" src="${img(pic)}" loading="lazy">` : `<span class="show-blank">${s.title || ""}</span>`}
      <div><time>${s.dateShort}</time><h2>${s.title || ""}</h2>${tag ? `<b>${tag}</b>` : ""}</div>
      <span class="go" aria-hidden="true">→</span>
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
        ? ys.map((y) => `<div class="year">${y ? y + " 年度" : "年度不明"}</div>${byYear[y].map(row).join("")}`).join("")
        : `<p class="muted">該当する公演はありません。</p>`;
    };

    main.innerHTML = `<div class="wrap narrow">
      ${mast("ARCHIVE　／　過去公演", "これまでのあしあと", all.length ? "見たい公演を選ぶと、その公演のページが開きます。" : "過去公演の記録は、これから少しずつ増えていきます。")}
      ${useFilter ? `<div class="filters">
        <label>年度 <select id="f-year"><option value="">すべて</option>${years.map((y) => `<option value="${y}">${y}年度</option>`).join("")}</select></label>
        <label>種類 <select id="f-type"><option value="">すべて</option>${types.map((t) => `<option>${t}</option>`).join("")}</select></label>
      </div>` : ""}
      <div id="archive-list">${draw("", "")}</div></div>`;

    if (useFilter) {
      const apply = () => { document.getElementById("archive-list").innerHTML = draw(document.getElementById("f-year").value, document.getElementById("f-type").value); document.querySelectorAll("#archive-list .reveal").forEach((e) => e.classList.add("in")); };
      document.getElementById("f-year").addEventListener("change", apply);
      document.getElementById("f-type").addEventListener("change", apply);
    }
  }

  boot(render);
})();
