/* 公演ページ（stage.html）の表示
   ・stage.html          … 次回公演の特設ページ（次回公演がないときは「次回公演は未定です」）
   ・stage.html?id=〇〇  … 指定した公演のページ（過去公演の詳細ページとしても使う）
   過去公演の並び順：タイトル・脚本演出 → あらすじ／フライヤー → ギャラリー → 公演日時／会場 */
(function () {
  "use strict";
  const { boot, ext, img, list, mast, esc, setCurrentNav } = window.Ashiato;

  function pickShow(m) {
    const id = new URLSearchParams(location.search).get("id");
    if (id) return m.shows.find((s) => s.id === id) || null;
    return m.next || m.afterglow || null;   // 次回公演がなければ「未定」ページ
  }

  /* 見出し付きのまとまり（label は英字、title は日本語の見出し） */
  const block = (label, title, body, cls) => body ? `<section class="${cls || "pg"} reveal"><div class="label">${label}</div><h2>${title}</h2>${body}</section>` : "";
  /* 2つ並べる（片方しかないときは1列） */
  const pair = (a, b, even) => (a || b) ? `<div class="book${even ? " even" : ""}${a && b ? "" : " single"}">${a}${b}</div>` : "";

  const lines = (arr) => list(arr).filter((r) => r && (r.name || r.label || r.role)).map((r) => `<p>${r.role || r.label ? `<b>${r.role || r.label}</b>` : ""}${r.name || r.time || ""}</p>`).join("");

  const story = (s) => block("STORY", "あらすじ",
    (s.quote ? `<blockquote>「${s.quote}」</blockquote>` : "") + (s.synopsis ? `<p class="prose">${s.synopsis}</p>` : ""), "");
  const flyer = (s, word) => block("FLYER", word, s.poster
    ? `<div class="flyers${s.posterBack ? "" : " one"}"><img src="${img(s.poster)}" alt="${esc(s.titlePlain)}の${word}">${s.posterBack ? `<div><img src="${img(s.posterBack)}" alt="${esc(s.titlePlain)}の${word}（裏面）">裏面</div>` : ""}</div>` : "", "");
  const date = (s) => block("DATE", "公演日時",
    (lines(s.schedule) || (s.dateText ? `<p>${s.dateText}</p>` : (s.dateShort ? `<p>${s.dateShort}</p>` : ""))) + (s.runtime ? `<p><small>上演時間：${s.runtime}</small></p>` : ""), "");
  const place = (s) => block("PLACE", "会場",
    s.place ? `<p>${s.place}</p>${s.access ? `<p>${s.access}</p>` : ""}${s.mapUrl ? `<div class="actions"><a href="${s.mapUrl}" ${ext}>Google マップで見る ↗</a></div>` : ""}` : "", "");
  const castStaff = (s) => {
    const c = lines(s.cast), t = lines(s.staff);
    return pair(block("CAST", "キャスト", c, ""), block("STAFF", "スタッフ", t, ""), true);
  };
  const comment = (s) => { const dc = s.directorComment || {}; return dc.text ? block("MESSAGE", "演出からのコメント", `<p class="prose">${dc.text}</p>${dc.name ? `<p><small>── ${dc.name}</small></p>` : ""}`) : ""; };

  function prevNext(m, s) {
    const sorted = m.shows.slice().sort((a, b) => a.dateKey.localeCompare(b.dateKey));
    const i = sorted.findIndex((x) => x.id === s.id);
    const prev = i > 0 ? sorted[i - 1] : null, nxt = i >= 0 && i < sorted.length - 1 ? sorted[i + 1] : null;
    if (!prev && !nxt) return "";
    return `<nav class="pn-grid" aria-label="前後の公演">
      ${prev ? `<a href="${prev.url}"><small>← 前の公演</small>${prev.title || ""}</a>` : "<span></span>"}
      ${nxt ? `<a class="pn-next" href="${nxt.url}"><small>次の公演 →</small>${nxt.title || ""}</a>` : "<span></span>"}
    </nav>`;
  }

  /* ギャラリー：ゆっくり自動で流れる。手でのスクロール・ドラッグ・左右ボタンもできる（触れている間は止まる） */
  function autoRail() {
    const el = document.querySelector(".rail");
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const items = Array.from(el.children);
    const many = items.length > 1;
    let W = 0, pos = 0, paused = reduce, timer = null, down = false, sx = 0, sl = 0;
    if (many && !reduce) {
      items.forEach((c) => { for (let k = 0; k < 2; k++) { const x = c.cloneNode(true); x.setAttribute("aria-hidden", "true"); el.appendChild(x); } });
    }
    const setup = () => { W = (many && !reduce && el.children[items.length]) ? el.children[items.length].offsetLeft - el.children[0].offsetLeft : el.scrollWidth; if (many && !reduce) { el.scrollLeft = pos = W; } };
    if (many && !reduce) { if (document.readyState === "complete") setup(); else window.addEventListener("load", setup); setTimeout(setup, 600); }
    const hold = () => { paused = true; clearTimeout(timer); };
    const free = (ms) => { if (reduce) return; clearTimeout(timer); timer = setTimeout(() => { pos = el.scrollLeft; paused = false; }, ms); };
    el.addEventListener("mouseenter", hold); el.addEventListener("mouseleave", () => free(600));
    el.addEventListener("touchstart", hold, { passive: true }); el.addEventListener("touchend", () => free(2500), { passive: true });
    el.addEventListener("wheel", () => { hold(); free(2500); }, { passive: true });
    el.addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse") { down = true; sx = e.clientX; sl = el.scrollLeft; hold(); } });
    window.addEventListener("pointerup", () => { if (down) { down = false; free(1500); } });
    el.addEventListener("pointermove", (e) => { if (down) el.scrollLeft = sl - (e.clientX - sx); });
    el.addEventListener("dragstart", (e) => e.preventDefault());
    el.addEventListener("scroll", () => {
      if (!many || reduce || !W) return;
      if (el.scrollLeft >= W * 2) { el.scrollLeft -= W; pos = el.scrollLeft; }
      else if (el.scrollLeft <= 0) { el.scrollLeft += W; pos = el.scrollLeft; }
    });
    document.querySelectorAll(".controls button").forEach((b, i) => b.addEventListener("click", () => {
      hold(); free(3000);
      const step = (items[0] ? items[0].getBoundingClientRect().width : 300) + 14;
      el.scrollBy({ left: i ? step : -step, behavior: reduce ? "auto" : "smooth" });
    }));
    if (many && !reduce) (function step() {
      if (!paused && W) { pos += 0.6; if (pos >= W * 2) pos -= W; el.scrollLeft = pos; }
      requestAnimationFrame(step);
    })();
  }

  /* 過去公演（終演後） */
  function renderRecord(m, s) {
    const photos = [s.groupPhoto].concat(list(s.photos)).filter(Boolean);
    const gallery = block("GALLERY", "舞台写真", photos.length
      ? `<div class="rail">${photos.map((p, i) => `<div><img src="${img(p)}" alt="${esc(s.titlePlain)}の${i === 0 && s.groupPhoto ? "集合写真" : "舞台写真"}" loading="lazy" draggable="false"></div>`).join("")}</div>${photos.length > 1 ? `<div class="controls"><button type="button" aria-label="前の写真">←</button><button type="button" aria-label="次の写真">→</button></div>` : ""}` : "");
    const report = block("REPORT", "終演のごあいさつ", s.finishComment ? `<p class="prose">${s.finishComment}</p>` : "");
    setTimeout(autoRail, 0);
    return `<div class="wrap narrow">
      ${mast(`ARCHIVE　／　${s.type || "過去公演"}`, s.title || "", s.credit || "")}
      ${pair(story(s), flyer(s, "公演チラシ"))}
      ${gallery}${report}
      ${pair(date(s), place(s), true)}
      ${castStaff(s)}${comment(s)}
      <div class="actions" style="margin:30px 0 20px"><a class="line" href="archive.html">過去公演の一覧へ</a></div>
      ${prevNext(m, s)}
    </div>`;
  }

  /* 次回公演（公演前）：チラシ・日時・予約 */
  function renderUpcoming(s) {
    const tk = s.reserveOpen
      ? `<aside class="ticket stage reveal"><div class="message"><div class="label">TICKET</div><h2>${s.price || "チケット予約受付中"}</h2>${s.reserveNote ? `<p>${s.reserveNote}</p>` : ""}</div><div class="actions"><a class="reserve" href="${s.reserveUrl}" ${ext}>チケット予約</a></div><div class="serial" aria-hidden="true">ASHIATO</div></aside>`
      : (s.price || s.reserveNote || s.state === "reservation")
        ? block("TICKET", "料金・ご予約", `${s.price ? `<p>${s.price}</p>` : ""}${s.reserveNote ? `<p>${s.reserveNote}</p>` : ""}<p class="muted">${s.state === "reservation" ? "予約の受付は終了しました。" : "予約の受付開始は、決まりしだいお知らせします。"}</p>`) : "";
    return `<div class="wrap narrow">
      ${mast(`STAGE　／　${s.type || "次回公演"}`, s.title || "", [s.credit, s.catch].filter(Boolean).join("<br>"))}
      ${tk}
      ${pair(story(s), flyer(s, "公演チラシ"))}
      ${pair(date(s), place(s), true)}
      ${castStaff(s)}${comment(s)}
      ${block("NOTE", "注意事項", s.notes ? `<p class="prose">${s.notes}</p>` : "")}
    </div>`;
  }

  function render(m) {
    const main = document.getElementById("main");
    const s = pickShow(m);
    if (!s) {
      main.innerHTML = `<div class="wrap narrow">${mast("STAGE", "次回公演", "")}
        <aside class="ticket stage reveal"><div class="message"><div class="label">NEXT STAGE</div><h2>次回公演は未定です</h2><p>決まりしだい、<a href="news.html">お知らせ</a>とSNSでお伝えします。</p></div>
        <div class="actions"><a href="archive.html">過去公演を見る</a><a href="about.html#join">入団案内</a></div><div class="serial" aria-hidden="true">ASHIATO</div></aside></div>`;
      return;
    }
    const record = s.state === "afterglow" || s.state === "finished";
    document.title = `${s.titlePlain || "公演"}｜劇団あしあと`;
    if (record) setCurrentNav("archive");
    main.innerHTML = record ? renderRecord(m, s) : renderUpcoming(s);
  }

  boot(render);
})();
