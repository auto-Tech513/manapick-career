/* 計算・作成ツールの共通の型と、日付・お金の部品（6サイト共通。正本は ops/kit/tools） */
export type Vals = Record<string, string>;
export type Field = {
  id: string; label: string; kind: "num" | "pick" | "select" | "date" | "text"; def: string;
  unit?: string; help?: string; min?: number; max?: number; step?: number; chips?: [string, string][];
  options?: [string, string][]; show?: (v: Vals) => boolean; half?: boolean;
};
export type Out = {
  label: string; main: string; sub?: string;
  bars?: { label: string; value: number; text: string; tone?: 1 | 2 | 3 | 4 }[]; barsTitle?: string;
  rows?: [string, string][]; line?: { when: string; what: string }[]; lineTitle?: string; warn?: string; ics?: { title: string; date: string; note: string }[];
};
export type Calc = { fields: Field[]; compute: (v: Vals, today: string) => Out };
export type ToolText = {
  slug: string; name: string; title: string; h1: string; lead: string; short: string; gains: [string, string][];
  tables?: { caption: string; head: string[]; rows: string[][]; note?: string }[];
  how: [string, string][]; example?: string; faq: [string, string][]; sources: [string, string][]; links: [string, string][]; checked: string;
};

export const n = (s: string | undefined) => { const x = Number(String(s ?? "").normalize("NFKC").replace(/[,，\s円]/g, "")); return Number.isFinite(x) ? x : 0; };
export const yen = (x: number) => `${Math.round(x).toLocaleString("ja-JP")}円`;
export const man = (x: number) => (Math.abs(x) >= 1e8 ? `${+(x / 1e8).toFixed(2)}億円` : Math.abs(x) >= 1e4 ? `${(+(x / 1e4).toFixed(1)).toLocaleString("ja-JP")}万円` : yen(x));
export type D = { y: number; m: number; d: number };
export const parse = (s: string): D | null => { const m = /^(\d{4})-(\d\d?)-(\d\d?)$/.exec(s || ""); if (!m) return null; const r = { y: +m[1], m: +m[2], d: +m[3] }; const t = new Date(Date.UTC(r.y, r.m - 1, r.d)); return t.getUTCMonth() === r.m - 1 && t.getUTCDate() === r.d ? r : null; };
const utc = (a: D) => Date.UTC(a.y, a.m - 1, a.d);
const back = (t: number): D => { const x = new Date(t); return { y: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate() }; };
export const addDays = (a: D, k: number) => back(utc(a) + k * 864e5);
export const diffDays = (a: D, b: D) => Math.round((utc(b) - utc(a)) / 864e5);
export const lastDay = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();
export const addMonths = (a: D, k: number): D & { short: boolean } => { const t = a.y * 12 + a.m - 1 + k; const y = Math.floor(t / 12), m = (t % 12) + 1; const e = lastDay(y, m); return { y, m, d: Math.min(a.d, e), short: a.d > e }; };
export const iso = (a: D) => `${a.y}-${String(a.m).padStart(2, "0")}-${String(a.d).padStart(2, "0")}`;
const W = "日月火水木金土";
export const dow = (a: D) => new Date(utc(a)).getUTCDay();
export const jp = (a: D, w = true) => `${a.y}年${a.m}月${a.d}日${w ? `（${W[dow(a)]}）` : ""}`;
/** 西暦の年月から元号の年 */
export const era = (y: number, m = 12, d = 31) => {
  const v = y * 1e4 + m * 100 + d;
  const [name, from] = v >= 20190501 ? ["令和", 2018] : v >= 19890108 ? ["平成", 1988] : v >= 19261225 ? ["昭和", 1925] : ["大正", 1911];
  const k = y - (from as number); return `${name}${k === 1 ? "元" : k}年`;
};
/** 日本の祝日（祝日法の決まりから計算。春分・秋分は天文計算の近似で、正式には前年2月の官報で決まる） */
export function holiday(a: D): string | null {
  const { y, m, d } = a, mon = (k: number) => { const f = dow({ y, m, d: 1 }); return 1 + ((8 - f) % 7) + (k - 1) * 7; };
  const eq = (base: number) => Math.floor(base + 0.242194 * (y - 1980) - Math.floor((y - 1980) / 4));
  const base = (x: D): string | null => {
    const { m: M, d: Q } = x;
    if (M === 1 && Q === 1) return "元日"; if (M === 1 && Q === mon(2)) return "成人の日"; if (M === 2 && Q === 11) return "建国記念の日"; if (M === 2 && Q === 23) return "天皇誕生日";
    if (M === 3 && Q === eq(20.8431)) return "春分の日"; if (M === 4 && Q === 29) return "昭和の日"; if (M === 5 && Q === 3) return "憲法記念日"; if (M === 5 && Q === 4) return "みどりの日"; if (M === 5 && Q === 5) return "こどもの日";
    if (M === 7 && Q === mon(3)) return "海の日"; if (M === 8 && Q === 11) return "山の日"; if (M === 9 && Q === mon(3)) return "敬老の日"; if (M === 9 && Q === eq(23.2488)) return "秋分の日";
    if (M === 10 && Q === mon(2)) return "スポーツの日"; if (M === 11 && Q === 3) return "文化の日"; if (M === 11 && Q === 23) return "勤労感謝の日"; return null;
  };
  const own = base(a); if (own) return own;
  let p = addDays(a, -1); // 振替休日：直前の祝日の連続の中に日曜があるとき
  while (p.m === m && base(p)) { if (dow(p) === 0) return "振替休日"; p = addDays(p, -1); }
  if (m === 9 && dow(a) !== 0 && base({ y, m, d: d - 1 }) && base({ y, m, d: d + 1 })) return "国民の休日";
  return null;
}
