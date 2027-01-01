/* 8サイト横断検索（manapick 8サイト＋サ印帳で同じもの。正本は ops/kit/netsearch）。
   最初の1回押されたときだけ読み込まれる。索引は manapick.app/x/ から、いまのサイトの分を先に、残りを続けて読む。 */
(() => {
  if (window.manapickSearch) return;
  const BASE = "https://manapick.app/x/";
  const SITES = {
    manapick: ["学ぶ", "#5b82f0", "https://manapick.app"], "manapick-ai": ["AI", "#ff4b3a", "https://ai.manapick.app"], "manapick-license": ["資格", "#1fa04a", "https://license.manapick.app"],
    "manapick-career": ["仕事", "#e9b800", "https://career.manapick.app"], "manapick-company": ["企業", "#d0246c", "https://company.manapick.app"], "manapick-politics": ["法律・政治", "#7c4ae8", "https://politics.manapick.app"], "manapick-psych": ["心理", "#1fb2c8", "https://psych.manapick.app"], saincho: ["サウナ", "#c3392b", "https://saincho.jp"]
  };
  const HERE = Object.keys(SITES).find((id) => location.host === SITES[id][2].slice(8)) || document.documentElement.dataset.netSite || "manapick";
  const ORDER = [HERE, ...Object.keys(SITES).filter((id) => id !== HERE)];
  const norm = (s) => String(s || "").normalize("NFKC").toLowerCase().replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96)).replace(/[\s・，、。「」『』【】（）()|｜\-‐–—:：!！?？]/g, "");
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const store = { get: () => { try { return JSON.parse(localStorage.getItem("net-search-recent") || "[]"); } catch { return []; } }, set: (v) => { try { localStorage.setItem("net-search-recent", JSON.stringify(v.slice(0, 6))); } catch { /* 保存できない環境では履歴を出さない */ } } };
  let rows = [], lists = {}, loaded = {}, meta = { syn: [], pin: [], try: [], hot: [] }, started = false, shown = null, flip = false, host, root, el = {}, site = "", limit = 24, from = null, timer = 0;

  async function load() {
    if (started) return; started = true;
    fetch(BASE + "meta.json").then((r) => r.json()).then((m) => { meta = m; meta.synN = m.syn.map((g) => g.map(norm)); meta.pinR = m.pin.map((p) => [new RegExp(p[0], "i"), ...p.slice(1)]); render(); }).catch(() => {});
    const one = async (id) => {
      try {
        const res = await fetch(BASE + id + ".json"); if (!res.ok) throw 0; const data = await res.json();
        const add = []; lists[id] = [];
        data.g.forEach(([pre, label, items], gi) => {
          lists[id].push([pre, label, items.length, items.some((x) => x[0] === "")]);
          items.forEach(([p, n, x]) => add.push({ s: id, u: pre + p, n, k: label, g: gi, a: norm(n), b: x ? norm(x) : "", x: x || "" }));
        });
        rows = rows.concat(add); loaded[id] = 1;
      } catch { loaded[id] = -1; }
      render();
    };
    await one(ORDER[0]); await Promise.all(ORDER.slice(1).map(one));
  }
  function words(q) {
    return q.normalize("NFKC").trim().split(/[\s　]+/).filter(Boolean).slice(0, 6).map((w) => { const n = norm(w); const group = (meta.synN || []).find((g) => g.includes(n)); return n ? [n, ...(group || []).filter((x) => x !== n)] : null; }).filter(Boolean);
  }
  // 「そのもの」のページ（資格・職業・企業・AI・法律・施設）を先に、動画は後ろに
  const WEIGHT = { 資格: 26, 職業: 26, 企業: 24, AIツール: 26, 法律: 24, サウナ施設: 20, "計算・道具": 26, 職業くわしく: 18, 用語: 5, 心理学の話: 24, 実験してみる: 22, ジャンル: 5, 動画: -16 };
  function find(q) {
    const W = words(q); if (!W.length) return []; const whole = norm(q), out = [];
    for (const r of rows) {
      let s = 0, miss = 0;
      for (const alts of W) {
        let best = 0;
        for (let i = 0; i < alts.length; i++) {
          const w = alts[i], at = r.a.indexOf(w); let v = 0;
          if (at === 0) v = 46; else if (at > 0) v = 34 - Math.min(10, at / 3); else if (r.b && r.b.includes(w)) v = 14;
          if (v && i) v *= .82; if (v > best) best = v;
        }
        if (!best) miss++; s += best;
      }
      if (!s || (miss && (miss > W.length / 2 || r.k === "動画"))) continue;
      s /= W.length; if (miss) s -= 60; if (r.a === whole) s += 60; else if (r.a.startsWith(whole)) s += 18;
      s += Math.max(0, 14 - r.a.length / 3) + Math.max(0, 9 - r.g * 1.6) + (r.s === HERE ? 7 : 0) + (WEIGHT[r.k] || 0); if (r.u.split("/").length > 4) s -= 3;
      out.push([s, r, miss]);
    }
    const full = out.filter((x) => !x[2]); if (full.length >= 12) out.splice(0, out.length, ...full); out.full = full.length;
    if (!out.length && whole.length >= 3) { // 1つも無いとき：2文字ずつの重なりで近いものを出す
      const G = [...new Set(Array.from({ length: whole.length - 1 }, (_, i) => whole.slice(i, i + 2)))];
      for (const r of rows) { const c = G.filter((g) => r.a.includes(g)).length / G.length; if (c >= .5) out.push([c * 30 + (r.s === HERE ? 2 : 0), r]); }
      out.near = true;
    }
    const near = out.near, n = out.full; out.sort((a, b) => (a[2] || 0) - (b[2] || 0) || b[0] - a[0]); const res = out.slice(0, near ? 40 : n >= 12 ? 9999 : n + 40).map((x) => x[1]); res.near = near; res.full = n; return res;
  }
  function mark(text, W) { // 打った言葉に印を付ける（ひらがな・カタカナの違いもそろえて探す）
    const chars = [...text], map = []; let flat = "";
    chars.forEach((c, i) => { for (const ch of norm(c)) { flat += ch; map.push(i); } });
    const on = new Set(); for (const alts of W) for (const w of alts) { let i = flat.indexOf(w); while (i >= 0 && w) { for (let j = i; j < i + w.length; j++) on.add(map[j]); i = flat.indexOf(w, i + w.length); } }
    let html = "", open = false; chars.forEach((c, i) => { const m = on.has(i); if (m !== open) { html += m ? "<mark>" : "</mark>"; open = m; } html += esc(c); }); return html + (open ? "</mark>" : "");
  }
  const href = (id, u) => (id === HERE ? "" : SITES[id][2]) + u.split("/").map(encodeURIComponent).join("/");
  const dot = (id) => `<i class="dot" style="--c:${SITES[id][1]}"></i>`;
  const row = (r, W) => `<a class="row" href="${href(r.s, r.u)}">${dot(r.s)}<span><b>${W ? mark(r.n, W) : esc(r.n)}</b><small>${esc(SITES[r.s][0])}${r.k === SITES[r.s][0] ? "" : "・" + esc(r.k)}${r.k === "サウナ施設" && r.x ? "・" + esc(r.x) : ""}</small></span></a>`;
  function render() {
    if (!root || host.hidden) return; shown = el.input.value;
    try { draw(); flip = !flip; el.body.style.transform = flip ? "translateZ(0)" : ""; /* iPhone で描き直されないことがあるため、描画をうながす */ } catch (error) {
      el.body.innerHTML = '<p class="note">結果を出せませんでした。ページを開き直して、もう一度試してください。</p>'; el.status.textContent = "";
      try { window.gtag?.("event", "net_search_error", { message: String(error && error.message).slice(0, 90) }); } catch { /* 計測は無くてもよい */ }
    }
  }
  function draw() {
    const q = el.input.value.trim(); el.clear.hidden = !el.input.value;
    const wait = Object.keys(loaded).length < ORDER.length, bad = ORDER.filter((id) => loaded[id] === -1);
    if (!q) {
      el.tabs.hidden = true; const rec = store.get(); const own = (lists[HERE] || []).filter((x) => x[3]);
      el.body.innerHTML = (rec.length ? `<section><h2>最近調べた言葉<button type="button" data-forget>消す</button></h2><div class="chips">${rec.map((w) => `<button type="button" data-word="${esc(w)}">${esc(w)}</button>`).join("")}</div></section>` : "")
        + (own.length ? `<section><h2>このサイトの一覧から探す</h2><div class="links">${own.map(([p, l, n]) => `<a href="${p}">${esc(l)}<small>${n.toLocaleString()}</small></a>`).join("")}</div></section>` : "")
        + `<section><h2>よく調べられている言葉</h2><div class="chips">${meta.try.map((w) => `<button type="button" data-word="${esc(w)}">${esc(w)}</button>`).join("")}</div></section>`
        + (meta.hot.length ? `<section><h2>8サイトでいま見られているページ</h2>${[...meta.hot].sort((a, b) => (b[0] === HERE) - (a[0] === HERE)).slice(0, 8).map(([s, u, n]) => row({ s, u, n, k: "人気" })).join("")}</section>` : "");
      el.status.textContent = ""; return;
    }
    const W = words(q), all = find(q), by = {}; all.forEach((r) => { by[r.s] = (by[r.s] || 0) + 1; }); if (site && !by[site]) site = "";
    const hit = site ? all.filter((r) => r.s === site) : all, show = hit.slice(0, limit);
    const pins = site ? [] : (meta.pinR || []).filter((p) => p[0].test(q.normalize("NFKC"))).slice(0, 2);
    el.tabs.hidden = !all.length; el.tabs.innerHTML = [["", "すべて", all.length], ...ORDER.filter((id) => by[id]).map((id) => [id, SITES[id][0], by[id]])].map(([id, l, n]) => `<button type="button" data-site="${id}" aria-pressed="${id === site}">${id ? dot(id) : ""}${l}<small>${n.toLocaleString()}</small></button>`).join("");
    el.body.innerHTML = pins.map((p) => `<a class="pin" href="${esc(p[2])}"><b>${esc(p[1])}</b><small>${esc(p[3])}</small></a>`).join("")
      + (all.near ? `<p class="note">「${esc(q)}」を含む題名は見つかりませんでした。言葉の近いページを出しています。</p>` : "")
      + show.map((r, i) => (!all.near && !site && W.length > 1 && i === all.full && i < show.length ? `<p class="note part">${i ? "言葉の一部が合うページ" : "すべての言葉を含む題名は無かったので、一部が合うページを出しています"}</p>` : "") + row(r, W)).join("")
      + (hit.length > show.length ? `<button type="button" class="more" data-more>つづきを見る（あと${(hit.length - show.length).toLocaleString()}件）</button>` : "")
      + (!all.length && !wait ? `<div class="none"><b>「${esc(q)}」は見つかりませんでした</b><p>言葉を短くするか、2つに分けて試してください。例：「宅建の合格率」→「宅建 合格率」</p><div class="chips">${meta.try.map((w) => `<button type="button" data-word="${esc(w)}">${esc(w)}</button>`).join("")}</div></div>` : "");
    el.status.textContent = wait ? "ほかのサイトも調べています" : bad.length ? `${bad.map((id) => SITES[id][0]).join("・")}の一覧を読み込めませんでした` : `${all.length.toLocaleString()}件`;
  }
  const CSS = `:host{all:initial}:host([hidden]){display:none!important}*{box-sizing:border-box}[hidden]{display:none!important}
.back{position:fixed;inset:0;z-index:2147483000;background:rgb(12 13 18/.62);font-family:"Zen Kaku Gothic New","Hiragino Sans","Noto Sans JP",system-ui,sans-serif;color:#17181d;font-size:16px;line-height:1.6;line-break:strict;-webkit-text-size-adjust:100%}
.box{display:flex;flex-direction:column;width:min(760px,100%);height:min(780px,calc(100dvh - 72px));margin:36px auto;background:#fff;border-radius:16px;overflow:hidden}
.top{flex:none;display:flex;align-items:center;gap:8px;padding:12px;background:#121218;color:#fff}
.field{flex:1;min-width:0;display:flex;align-items:center;gap:10px;height:52px;padding:0 6px 0 16px;border-radius:12px;background:#fff;color:#17181d}
.go{flex:none;display:grid;place-items:center;width:44px;height:40px;border:0;border-radius:9px;background:#121218;color:#fff}.go svg{width:20px;height:20px}.field:focus-within{outline:3px solid #ffd800;outline-offset:2px}
input{flex:1;min-width:0;height:100%;border:0;outline:0;background:none;font:inherit;font-size:17px;font-weight:600;color:inherit}input::placeholder{color:#62646e;font-weight:400}input::-webkit-search-cancel-button{display:none}
button{font:inherit;color:inherit;cursor:pointer}.x{flex:none;height:44px;padding:0 12px;border:0;background:none;font-size:15px;font-weight:700}.field .x{color:#4d4f59;font-size:14px}
.tabs{flex:none;display:flex;gap:8px;padding:12px 16px;overflow-x:auto;border-bottom:1px solid #e3e3e8;scrollbar-width:none}.tabs button{flex:none;display:flex;align-items:center;gap:7px;min-height:40px;padding:0 14px;border:1px solid #cfd0d7;border-radius:20px;background:#fff;font-size:15px;font-weight:700}.tabs small{font-size:13px;font-weight:500;color:#5a5c66}.tabs button[aria-pressed=true]{background:#121218;border-color:#121218;color:#fff}.tabs button[aria-pressed=true] small{color:#d5d6dd}
.body{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:6px 16px 28px}section{margin-top:20px}h2{display:flex;align-items:center;justify-content:space-between;margin:0 0 10px;font-size:15px;font-weight:800;line-height:1.5}h2 button{min-height:36px;padding:0 8px;border:0;background:none;font-size:14px;color:#4d4f59;text-decoration:underline;text-underline-offset:3px}
.chips{display:flex;flex-wrap:wrap;gap:8px}.chips button{min-height:44px;padding:0 16px;border:0;border-radius:22px;background:#f0f0f4;font-size:15px;font-weight:700}
.links{display:grid;grid-template-columns:repeat(auto-fill,minmax(148px,1fr));gap:8px}.links a{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:48px;padding:8px 14px;border:1px solid #d9dae0;border-radius:10px;color:inherit;font-size:15px;font-weight:700;text-decoration:none}.links small{font-size:13px;font-weight:500;color:#5a5c66}
.dot{flex:none;width:12px;height:12px;border:3px solid var(--c);border-radius:50%;background:#fff}
.row{display:grid;grid-template-columns:12px minmax(0,1fr);gap:14px;align-items:start;padding:13px 4px;border-bottom:1px solid #e9e9ee;color:inherit;text-decoration:none}.row .dot{margin-top:7px}.row b{display:block;font-size:16px;font-weight:700;line-height:1.55;overflow-wrap:anywhere}.row small{display:block;margin-top:2px;font-size:13.5px;color:#5a5c66}
mark{background:linear-gradient(transparent 58%,#ffe27a 58%);color:inherit}
.pin{display:block;margin-top:12px;padding:14px 18px;border-radius:12px;background:#121218;color:#fff;text-decoration:none}.pin b{display:block;font-size:17px;font-weight:800}.pin small{font-size:14px;color:#d5d6dd}
.row:hover b,.links a:hover{text-decoration:underline;text-underline-offset:4px}a:focus-visible,button:focus-visible{outline:3px solid #1b57e0;outline-offset:2px;border-radius:8px}
.more{display:block;width:100%;min-height:52px;margin-top:16px;border:2px solid #121218;border-radius:12px;background:#fff;font-size:16px;font-weight:800}.note{margin:14px 0 4px;font-size:15px}.part{margin:26px 0 6px;font-weight:800}.none{padding:26px 0}.none b{font-size:17px}.none p{margin:6px 0 16px;font-size:15px}
.foot{flex:none;display:flex;justify-content:space-between;gap:12px;padding:9px 16px;border-top:1px solid #e3e3e8;font-size:13.5px;color:#4d4f59}
@media(max-width:700px){.back{background:#fff}.box{width:100%;height:100%;margin:0;border-radius:0}.top{padding:10px;padding-top:max(10px,env(safe-area-inset-top))}.foot span:last-child{display:none}}`;
  function build() {
    host = document.createElement("div"); host.id = "net-search"; host.hidden = true; root = host.attachShadow({ mode: "open" });
    root.innerHTML = `<style>${CSS}</style><div class="back"><div class="box" role="dialog" aria-modal="true" aria-label="8サイトをまとめて検索"><div class="top" role="search"><div class="field"><slot name="q"></slot><button type="button" class="x" data-clear hidden>消す</button><button type="button" class="go" data-go aria-label="検索する"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/></svg></button></div><button type="button" class="x" data-close>閉じる</button></div><div class="tabs" role="group" aria-label="サイトでしぼる" hidden></div><div class="body"></div><div class="foot"><span role="status"></span><span>↑↓で選ぶ　Enterで開く　Escで閉じる</span></div></div></div>`;
    const form = document.createElement("form"); form.slot = "q"; form.action = "#"; form.autocomplete = "off"; form.innerHTML = '<input type="text" inputmode="search" enterkeyhint="search" name="net-search-q" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="調べたい言葉" placeholder="職業・資格・企業・AI・心理" maxlength="60">';
    const put = (node, css) => css.split(";").forEach((d) => { const i = d.indexOf(":"); if (i > 0) node.style.setProperty(d.slice(0, i).trim(), d.slice(i + 1).trim(), "important"); });
    put(form, "display:block;flex:1;min-width:0;height:100%;margin:0;padding:0;border:0;background:none;box-shadow:none;position:static;width:auto;max-width:none");
    put(form.firstChild, 'display:block;box-sizing:border-box;width:100%;height:100%;min-height:0;margin:0;padding:0;border:0;border-radius:0;outline:0;background:none;box-shadow:none;color:#17181d;font:600 17px/1.4 "Zen Kaku Gothic New","Hiragino Sans","Noto Sans JP",system-ui,sans-serif;letter-spacing:0;text-align:left;appearance:none;-webkit-appearance:none');
    host.append(form);
    const $ = (s) => root.querySelector(s); el = { back: $(".back"), box: $(".box"), input: form.firstChild, clear: $("[data-clear]"), tabs: $(".tabs"), body: $(".body"), status: $("[role=status]") };
    const remember = () => { const q = el.input.value.trim(); if (q.length > 1) store.set([q, ...store.get().filter((w) => w !== q)]); };
    const changed = () => { if (el.input.value === shown) return; limit = 24; render(); el.body.scrollTop = 0; };
    ["input", "keyup", "change", "compositionend", "paste"].forEach((t) => el.input.addEventListener(t, () => { clearTimeout(timer); timer = setTimeout(changed, 60); }));
    setInterval(() => { if (!host.hidden && el.input.value !== shown) { try { window.gtag?.("event", "net_search_poll"); } catch { /* 計測は無くてもよい */ } changed(); } }, 220);
    const go = () => { clearTimeout(timer); limit = 24; render(); el.body.scrollTop = 0; remember(); el.input.blur(); };
    form.addEventListener("submit", (e) => { e.preventDefault(); go(); });
    root.addEventListener("click", (e) => {
      const t = e.target.closest("button,a"); if (e.target === el.back) return close(); if (!t) return;
      if (t.tagName === "A") { remember(); const same = t.origin === location.origin && t.pathname === location.pathname; if (same) { e.preventDefault(); close(); } return; }
      if ("go" in t.dataset) go(); else if ("close" in t.dataset) close(); else if ("clear" in t.dataset) { el.input.value = ""; site = ""; render(); el.input.focus(); } else if ("word" in t.dataset) { el.input.value = t.dataset.word; limit = 24; site = ""; render(); el.body.scrollTop = 0; remember(); }
      else if ("site" in t.dataset) { site = t.dataset.site; limit = 24; render(); el.body.scrollTop = 0; el.tabs.querySelector(`[data-site="${site}"]`)?.focus(); } else if ("more" in t.dataset) { const n = limit; limit += 40; render(); el.body.querySelectorAll(".row")[n]?.focus(); } else if ("forget" in t.dataset) { store.set([]); render(); el.input.focus(); }
    });
    host.addEventListener("keydown", (e) => {
      if (e.isComposing) { e.stopPropagation(); return; } if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); return close(); }
      const L = [...el.body.querySelectorAll("a")], now = root.activeElement || document.activeElement, i = L.indexOf(now);
      if (e.key === "ArrowDown" && L.length) { e.preventDefault(); L[Math.min(L.length - 1, i + 1)].focus(); } else if (e.key === "ArrowUp" && L.length) { e.preventDefault(); if (i <= 0) el.input.focus(); else L[i - 1].focus(); }
      else if (e.key === "Enter" && now === el.input) { e.preventDefault(); go(); }
      else if (e.key === "Tab") { const F = [el.input, ...root.querySelectorAll("button,a")].filter((x) => x.getClientRects().length); const a = now; if (e.shiftKey && a === F[0]) { e.preventDefault(); F[F.length - 1].focus(); } else if (!e.shiftKey && a === F[F.length - 1]) { e.preventDefault(); F[0].focus(); } }
      if (e.key !== "Tab") e.stopPropagation();
    });
    document.body.append(host);
  }
  let over = "";
  // スマホ：キーボードが出ている間は、見えている高さに合わせる（結果がキーボードの下に隠れないように）
  const V = window.visualViewport;
  function fit() { if (!host || host.hidden || !V) return; const m = innerWidth <= 700; el.box.style.height = m && V.height < innerHeight - 90 ? `${Math.round(V.height)}px` : ""; el.box.style.transform = m && V.offsetTop > 1 ? `translateY(${Math.round(V.offsetTop)}px)` : ""; }
  V?.addEventListener("resize", fit); V?.addEventListener("scroll", fit);
  function open(query) {
    if (!host) build(); from = document.activeElement; host.hidden = false; over = document.documentElement.style.overflow; document.documentElement.style.overflow = "hidden";
    if (query) el.input.value = query; load(); render(); el.input.focus(); fit(); setTimeout(fit, 400); if (!query) el.input.select();
    try { window.gtag?.("event", "net_search_open"); } catch { /* 計測できなくても検索は動く */ }
  }
  function close() { if (!host || host.hidden) return; host.hidden = true; document.documentElement.style.overflow = over; from?.focus?.(); }
  window.manapickSearch = { open, close };
})();
