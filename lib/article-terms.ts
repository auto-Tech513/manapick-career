import commonJson from "../content/glossary-common.json";
import { careerGlossary } from "./career-glossary";

/**
 * 記事の文に実際に出てくる用語だけを、用語集から選ぶ（2026-12-30）。
 * 別の言葉の一部（「無配当」の中の「配当」など）を拾わないよう、前後の文字の種類で切れ目を確かめる。
 */
export type ArticleTerm = { term: string; def: string; href?: string };
/** どの記事にも出てくるありふれた語。ほかに候補がないときだけ出す */
const COMMON = new Set(commonJson as string[]);
const kind = (c: string | undefined) => (!c ? "" : /[\u4e00-\u9fff\u3005]/.test(c) ? "k" : /[\u30a1-\u30f6\u30fc]/.test(c) ? "t" : /[A-Za-z0-9]/.test(c) ? "a" : "");
export function pickTerms(title: string, body: string, all: ArticleTerm[], limit = 6): ArticleTerm[] {
  const text = `${title}\n${body}`;
  const hits: { t: ArticleTerm; first: number; score: number }[] = [];
  for (const t of all) {
    const w = t.term.replace(/（[^）]*）$/, "");
    if (w.length < 3) continue;
    let n = 0;
    let first = -1;
    for (let i = text.indexOf(w); i >= 0 && n < 5; i = text.indexOf(w, i + w.length)) {
      const before = kind(text[i - 1]);
      const after = kind(text[i + w.length]);
      if ((before && before === kind(w[0])) || (after && after === kind(w[w.length - 1]))) continue;
      if (first < 0) first = i;
      n++;
    }
    if (n) hits.push({ t, first, score: n + Math.min(w.length, 9) * 0.6 + (title.includes(w) ? 3 : 0) - (COMMON.has(t.term) ? 20 : 0) });
  }
  const chosen: typeof hits = [];
  for (const h of hits.sort((a, b) => b.score - a.score)) {
    if (h.score < 0 && chosen.length >= 3) break;
    if (chosen.some((c) => c.t.term.includes(h.t.term) || h.t.term.includes(c.t.term))) continue;
    chosen.push(h);
    if (chosen.length >= limit) break;
  }
  return chosen.sort((a, b) => a.first - b.first).map((h) => h.t);
}

const ALL: ArticleTerm[] = careerGlossary.flatMap((g) => g.terms.map((t) => ({ term: t.t, def: t.d })));
export const articleTerms = (title: string, body: string) => pickTerms(title, body, ALL);
