// 文字ばかりの記事を読みやすく見せるための、表示だけの整形（2026-12-31 オーナー指示「図やグラフ、カードで視覚的に」）。
// 文章・数字は一切変えない。長い段落を文の切れ目で分け、箇条書きを「年表・○×・グラフ・見出しつきカード」に見せ替える。
// 6サイト共通（正本は Mac の ~/llm-work/ops/kit/zukai。直すときは正本を直して各サイトへ配る）。

/** 長い段落を、文の切れ目で2〜3文ずつに分ける。かっこの中では切らない。つなげれば元の文章と完全に同じ */
export function readable(text: string, limit = 130, target = 78): string[] {
  if (!text || text.length <= limit) return [text];
  const sentences: string[] = [];
  let depth = 0, cur = "";
  for (const ch of text) {
    cur += ch;
    if ("「『（(【".includes(ch)) depth++;
    else if ("」』）)】".includes(ch)) depth = Math.max(0, depth - 1);
    else if (ch === "。" && depth === 0) { sentences.push(cur); cur = ""; }
  }
  if (cur) sentences.push(cur);
  const out: string[] = [];
  for (const s of sentences) {
    const last = out[out.length - 1];
    if (last !== undefined && (last.length < target || s.length < 18) && last.length + s.length <= limit + 20) out[out.length - 1] = last + s;
    else out.push(s);
  }
  return out;
}

export type SmartList =
  | { kind: "line"; items: { d: string; h: string }[] }
  | { kind: "yesno"; yes: string[]; no: string[]; yesLabel: string; noLabel: string }
  | { kind: "bars"; unit: string; items: { l: string; v: number; s: string; rest: string }[] }
  | { kind: "cards"; items: { l: string; b: string }[] }
  | { kind: "list"; items: string[] };

const DATE = /^((?:(?:20\d\d|令和\d+)年(?:度)?(?:（[^）]{2,12}）)?)?(?:の?(?:\d{1,2}月(?:\d{1,2}日)?(?:（.）)?(?:上旬|中旬|下旬|末|ごろ|頃)?|春|夏|秋|冬))?(?:[〜～](?:\d{1,2}月)?(?:\d{1,2}日)?)?)\s*(?:：|:|—|―|–|\s-\s|、|に|から|は|まで)\s*(.+)$/;
const LABEL = /^([^：:。]{2,30}?)\s*(?:：|:\s|\s?—\s?|\s?―\s?|\s–\s)\s*(.{4,})$/;
const PAIRS: [RegExp, RegExp, string, string][] = [
  [/^(?:実績に)?なる(?:もの|活動)?$/, /^(?:実績に)?ならない(?:もの|活動)?$/, "なる", "ならない"],
  [/^対象(?:になる.*)?$/, /^対象(?:外|に?ならない.*)$/, "対象", "対象外"],
  [/^できる(?:こと)?$/, /^できない(?:こと)?$/, "できる", "できない"],
  [/^含む(?:もの)?$|^含まれる(?:もの)?$/, /^含まない(?:もの)?$|^含まれない(?:もの)?$/, "含む", "含まない"],
  [/^(?:OK|よい例|良い例)$/, /^(?:NG|悪い例|わるい例)$/, "よい例", "わるい例"],
  [/^やること$|^する(?:こと)?$/, /^やらないこと$|^しない(?:こと)?$/, "やること", "やらないこと"]
];

export function smartList(items: string[]): SmartList {
  if (!items || items.length < 2) return { kind: "list", items };
  const lab = items.map((x) => x.match(LABEL));
  // ○×：「なる：…」「ならない：…」の2つだけ
  if (items.length === 2 && lab[0] && lab[1]) {
    for (const [y, n, yl, nl] of PAIRS) {
      const s = (t: string) => t.split(/[／、]/).map((v) => v.trim()).filter(Boolean);
      if (y.test(lab[0][1].trim()) && n.test(lab[1][1].trim())) return { kind: "yesno", yes: s(lab[0][2]), no: s(lab[1][2]), yesLabel: yl, noLabel: nl };
    }
  }
  if (items.length >= 3) {
    const dates = items.map((x) => { const m = x.match(DATE); return m && /[年月春夏秋冬]/.test(m[1]) && m[1].length >= 2 ? { d: m[1], h: x.slice(m[1].length).replace(/^\s*(?:：|:|—|―|–|\s-\s|、)\s*/, "") } : null; });
    if (dates.every(Boolean)) return { kind: "line", items: dates as { d: string; h: string }[] };
    // 割合が1つずつ入った項目だけの一覧 → 棒グラフ
    if (lab.every(Boolean)) {
      const val = lab.map((m) => { const nums = m![2].match(/[\d,]+(?:\.\d+)?\s*[%％]/g); return nums && nums.length === 1 && /^\s*(?:約)?[\d,.]+\s*[%％]/.test(m![2]) ? { l: m![1], v: parseFloat(nums[0].replace(/,/g, "")), s: nums[0], rest: m![2].replace(nums[0], "").trim() } : null; });
      if (val.every((v) => v && v.v <= 100)) return { kind: "bars", unit: "%", items: val as { l: string; v: number; s: string; rest: string }[] };
    }
  }
  // 「言葉：説明」「【見出し】説明」→ 見出しつきカード。見出しの無い項目が少し混ざるときは、その項目だけ説明のみのカードにする
  const head = items.map((x, i) => { const k = x.match(/^【([^】]{2,40})】\s*(.{4,})$/); return k ? { l: k[1].trim(), b: k[2].trim() } : lab[i] ? { l: lab[i]![1].trim(), b: lab[i]![2].trim() } : { l: "", b: x }; });
  const named = head.filter((x) => x.l).length;
  if (named === items.length || (items.length >= 3 && named / items.length >= 0.6)) return { kind: "cards", items: head };
  return { kind: "list", items };
}

/** 記事ごとの図解（content/zukai.json）の型。数字と言葉は、必ず記事の本文にあるものだけを使う（scripts/check-zukai.mjs で照合） */
export type Zukai =
  | { t: "nums"; title: string; items: { v: string; l: string; d?: string }[] }
  | { t: "bars"; title: string; items: { l: string; v: number; s: string }[]; note?: string }
  | { t: "goal"; title: string; unit: string; items: { l: string; now: number; goal: number; s?: string }[] }
  | { t: "flow"; title: string; items: { h: string; s?: string }[] }
  | { t: "line"; title: string; items: { d: string; h: string }[] }
  | { t: "vs"; title: string; cols: { h: string; items: string[] }[] }
  | { t: "yesno"; title: string; yesLabel: string; noLabel: string; yes: string[]; no: string[] }
  | { t: "tool"; title: string; note: string; href: string }
  | { t: "branch"; title: string; items: { if: string; then: string }[] };

export type ZukaiEntry = { at: number; z: Zukai };
