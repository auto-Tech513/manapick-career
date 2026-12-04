/**
 * 追加の手動広告枠（AdSlot の guard 付き）を出すかどうかを、描画後の実際の位置で決める（rev-1204、2026-12-05）。
 *
 * 記事・職業ページは節の数と高さが記事ごと・画面の幅ごとに違うため、ビルド時の条件だけでは
 * 「広告どうしの間隔」と「ボタン・リンクのすぐ隣に置かない」を守れない。そこで guard 付きの枠は、
 * ページと書体の読み込みが終わってから、文書の上から順に次の条件をすべて満たすものだけを残し、
 * 満たさないものは広告を要求せずに枠ごと消す（company の lib/ad-guard.ts と同じ考え方。リンクの近さの条件を足した）。
 *  - ほかの広告枠（既存の枠と、先に残した guard 付きの枠）との上下の間隔：幅 1024px 以上は 900px 以上、それ未満は 812px 以上
 *  - 最初の画面（ページ上端から画面の高さぶん）に入らない（ヘッダー直下のファーストビューには置かない）
 *  - 同じ列の上下 56px 以内に、リンク・ボタン・折りたたみ・入力欄が無い（誤クリックを誘う配置にしない。
 *    固定表示のヘッダー・下部ナビの中のものは数えない）。判定は広告が入る前（高さ 0）の位置で行う。広告が入ると枠の上に
 *    12〜24px の余白が付くため、上側の距離は表示後に 64px 以上になる（rev-1204 の調査の基準「上下 64px 以内に操作要素が無い」。
 *    表示後の距離は 7 幅の測定で確かめる）
 * 既存の枠（guard なし）の出し方・位置・数は変えない。間隔は枠の予約高さを含まない「枠と枠の間の本文の高さ」で測る。
 */

type Candidate = { el: HTMLElement; decide: (keep: boolean) => void };

const pending: Candidate[] = [];
let settled = false;
let waiting = false;

const NEAR_PX = 56;
const INTERACTIVE = "a[href], button, summary, input, select, textarea, [role='button']";

function minGap() {
  return window.innerWidth >= 1024 ? 900 : 812;
}

function docRange(el: Element) {
  const r = el.getBoundingClientRect();
  return { top: r.top + window.scrollY, bottom: r.bottom + window.scrollY, left: r.left, right: r.right };
}

function inFixedLayer(el: Element) {
  for (let node: Element | null = el; node && node !== document.body; node = node.parentElement) {
    const position = getComputedStyle(node).position;
    if (position === "fixed" || position === "sticky") return true;
  }
  return false;
}

function nearInteractive(el: HTMLElement) {
  const me = docRange(el);
  for (const target of document.querySelectorAll(INTERACTIVE)) {
    if (el.contains(target) || target.closest(".ad-shell")) continue;
    if (target.getClientRects().length === 0) continue;
    const r = docRange(target);
    if (r.right <= me.left || r.left >= me.right) continue;
    const d = me.top >= r.bottom ? me.top - r.bottom : r.top >= me.bottom ? r.top - me.bottom : 0;
    if (d >= NEAR_PX) continue;
    if (inFixedLayer(target)) continue;
    return true;
  }
  return false;
}

function canKeep(el: HTMLElement) {
  if (el.getClientRects().length === 0) return false;
  const me = docRange(el);
  if (me.top < window.innerHeight) return false;
  const gap = minGap();
  for (const o of document.querySelectorAll<HTMLElement>(".ad-shell")) {
    if (o === el || o.dataset.adGuard === "candidate" || o.dataset.adGuard === "dropped") continue;
    if (o.getClientRects().length === 0) continue;
    const r = docRange(o);
    const d = me.top >= r.bottom ? me.top - r.bottom : r.top >= me.bottom ? r.top - me.bottom : 0;
    if (d < gap) return false;
  }
  return !nearInteractive(el);
}

function flush() {
  const list = pending.splice(0).filter((c) => c.el.isConnected);
  list.sort((a, b) => (a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  for (const c of list) {
    let keep = false;
    try {
      keep = canKeep(c.el);
    } catch {
      keep = false;
    }
    c.el.dataset.adGuard = keep ? "kept" : "dropped";
    c.decide(keep);
  }
}

function waitSettled() {
  if (waiting) return;
  waiting = true;
  let started = false;
  const afterLoad = () => {
    if (started) return;
    started = true;
    const fonts = (document as Document & { fonts?: { ready: Promise<unknown> } }).fonts;
    // 書体の読み込みが終わらない環境でも止まらないよう、待つのは最大 1.5 秒
    const fontsReady = fonts ? Promise.race([fonts.ready, new Promise((r) => window.setTimeout(r, 1500))]) : Promise.resolve();
    // 描画が落ち着くのを少し待つ（requestAnimationFrame は裏のタブで止まるため使わない）
    fontsReady.then(() => {
      window.setTimeout(() => {
        settled = true;
        flush();
      }, 150);
    });
  };
  if (document.readyState === "complete") afterLoad();
  else {
    window.addEventListener("load", afterLoad, { once: true });
    // 画像などの読み込みが長引いて load が遅れても、5 秒で判定に進む（広告の要求を遅らせすぎない）
    window.setTimeout(afterLoad, 5000);
  }
}

/** guard 付きの枠を登録する。decide(true) なら広告を要求し、decide(false) なら枠を消す */
export function registerGuardedAd(el: HTMLElement, decide: (keep: boolean) => void) {
  let active = true;
  pending.push({ el, decide: (keep) => active && decide(keep) });
  if (settled) flush();
  else waitSettled();
  return () => {
    active = false;
  };
}
