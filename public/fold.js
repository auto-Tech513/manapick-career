/* スマホで長すぎる一覧を、最初の分だけ見せて「もっと見る」で開く（8サイト共通。正本は ops/kit/fold）。
   リンクは最初から全部 HTML にあり、消さない。JavaScript が動かないときは、これまでどおり全部見える。 */
(() => {
  if (window.__fold) return; window.__fold = 1;
  const M = matchMedia("(max-width: 767px)");
  // [一覧の入れ物, 最初に見せる数]
  const L = [
    [".guide-index-list", 16], [".mp-shop-grid", 3], [".news-index-grid", 12], [".genre-hub-grid", 8], [".guide-pr-grid", 4],
    [".use-blocks", 3], [".hub-cards", 6], [".directory-link-list", 20],
    [".license-directory__list", 8], [".feature-grid", 12], [".guide-index-grid", 8], [".category-grid", 6], [".lb-res", 2], [".use-explorer-grid", 3], [".resource-card-grid", 3],
    [".jobs", 10], [".catalog-grid", 8], [".job-grid", 4], [".article-grid", 12],
    [".news-explorer", 12], [".news-group__list", 8], [".column-feed .grid", 8], [".glossary-grid", 8], [".cat-groups", 5], [".grid--three", 4], [".grid--two", 4],
    [".compare-index-table.is-major > tbody", 6], [".compare-index-table > tbody", 3],
    [".nboard__rows", 16], [".idx-list", 16], [".trows", 16],
    ['nav[class*="_wrap"] > ul[class*="_list"]', 8], ['nav[class*="PopularPages_"] > ul', 8], ['ul[class*="_any"]', 14], ['section[class*="_sec"] > ul[class*="_list"]', 10]
  ];
  const ad = (e) => e.matches("ins, .ad-shell, [data-ad-slot], [class*='ad-slot'], [class*='AdSlot'], script, style, template");
  const state = new WeakMap();
  const css = document.createElement("style");
  css.textContent = `@media (max-width:767px){[data-fd]{display:none!important}.fd-more{display:flex;align-items:center;justify-content:center;width:100%;min-height:50px;margin:14px 0 4px;padding:8px 16px;border:2px solid #15171d;border-radius:26px;background:#fff;color:#15171d;font-family:inherit;font-size:15.5px;font-weight:700;line-height:1.4;cursor:pointer}.fd-more:focus-visible{outline:3px solid #1b57e0;outline-offset:2px}}@media (min-width:768px){.fd-more{display:none}}`;
  document.head.append(css);

  function apply(g, s) {
    const kids = [...g.children].filter((e) => !ad(e)); kids.forEach((e) => e.removeAttribute("data-fd"));
    const show = kids.filter((e) => !e.hidden && e.getClientRects().length); const rest = show.slice(s.n);
    // 残りが少しだけなら、畳まずに全部見せる
    const few = !rest.length || rest.reduce((a, e) => a + e.getBoundingClientRect().height, 0) < 520 && !s.b; if (!few) rest.forEach((e) => e.setAttribute("data-fd", ""));
    if (few) { s.b?.remove(); s.b = null; return; }
    if (!s.b) { s.b = document.createElement("button"); s.b.type = "button"; s.b.className = "fd-more"; s.b.addEventListener("click", () => { const first = s.rest[0]; s.n += Math.max(s.n0 * 2, 16); run(g, s); const f = first?.matches("a,button") ? first : first?.querySelector("a,button"); f?.focus({ preventScroll: true }); }); }
    s.rest = rest; s.b.textContent = `もっと見る（あと${rest.length.toLocaleString()}件）`; if (s.b.previousElementSibling !== g) g.after(s.b);
  }
  function run(g, s) { s.o?.disconnect(); apply(g, s); s.o?.observe(g, { childList: true, subtree: false, attributes: false }); }
  function scan() {
    if (!M.matches) return;
    document.querySelectorAll(".fd-more").forEach((b) => { const g = b.previousElementSibling; if (!g || state.get(g)?.b !== b) b.remove(); });
    for (const [q, n] of L) for (const g of document.querySelectorAll(q)) {
      if (state.has(g) || g.closest("article, footer, [class*=drawer]") || !g.getClientRects().length) continue;
      const kids = [...g.children].filter((e) => !ad(e) && e.getClientRects().length); if (kids.length <= n) continue;
      const r = kids[n].getBoundingClientRect(); if (r.top < innerHeight && g.getBoundingClientRect().bottom > 0) continue;   // いま見ている所は動かさない
      if (r.top < 0) continue;
      const s = { n, n0: n, b: null, rest: [] }; state.set(g, s); let t = 0; s.o = new MutationObserver(() => { clearTimeout(t); t = setTimeout(() => run(g, s), 60); }); run(g, s);
      // しぼりこみで中身の表示が変わったとき（hidden の付け外し）も数え直す
      new MutationObserver((m) => { if (m.some((x) => x.target.parentElement === g)) { clearTimeout(t); t = setTimeout(() => run(g, s), 60); } }).observe(g, { subtree: true, attributes: true, attributeFilter: ["hidden"] });
    }
  }
  // 目次などから、畳んだ中の場所へ移るときは開く
  function reveal(id) {
    const e = id && document.getElementById(id); if (!e) return; let x = e.closest("[data-fd]"); if (!x) return;
    while (x) { const g = x.parentElement, s = state.get(g); if (!s) break; s.n = 1e6; run(g, s); x = e.closest("[data-fd]"); } e.scrollIntoView();
  }
  addEventListener("click", (e) => { const a = e.target.closest?.('a[href*="#"]'); if (a && a.pathname === location.pathname) { const id = decodeURIComponent(a.hash.slice(1)); setTimeout(() => reveal(id), 0); } }, true);
  addEventListener("hashchange", () => reveal(decodeURIComponent(location.hash.slice(1))));
  const later = () => { setTimeout(scan, 500); setTimeout(scan, 1800); };
  const push = history.pushState; history.pushState = function () { const r = push.apply(this, arguments); later(); return r; }; addEventListener("popstate", later);
  // 折りたたみ（details）を開いたとき
  addEventListener("toggle", () => setTimeout(scan, 30), true);
  const start = () => setTimeout(() => { if (location.hash) { const e = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (e && e.getBoundingClientRect().top + scrollY > innerHeight) return; } scan(); }, 350);
  if (document.readyState === "complete") start(); else addEventListener("load", start);
  M.addEventListener?.("change", scan);
})();
