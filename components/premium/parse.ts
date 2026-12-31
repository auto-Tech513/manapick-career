// 有料本文（Markdown）を、買った後の画面で使える形に分ける。正本は ops/kit/premium（直すときは正本を直して deploy.py）。
// ここには本文を書かない（型と読み取り方だけ）。
export type Note = { label: string; text: string };
export type QuizItem = { id: string; group: string; source: string; q: string; choices: string[]; answer: number; notes: Note[]; mix: boolean };
export type WriteItem = { id: string; group: string; q: string; parts: string[]; model: string; notes: Note[] };
export type DictItem = { term: string; yomi: string; reading: string; example: string; source: string; group: string };
export type Table = { section: string; head: string[]; rows: string[][] };
export type Code = { section: string; text: string };
export type Check = { section: string; items: string[] };

export const clean = (s: string) => s.replace(/\*\*/g, "").replace(/`/g, "").trim();
const linesOf = (body: string) => body.replace(/\r\n/g, "\n").split("\n");
const cells = (line: string) => line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
const note = (line: string): Note | null => {
  const m = clean(line.replace(/^[-・]\s*/, "")).match(/^([^：]{1,24})：([\s\S]*)$/);
  return m ? { label: m[1], text: m[2] } : null;
};

/** 4択：「### Q1／### 問1」ごとに、問題・選択肢・答え・解説を取り出す */
export function parseQuiz(body: string): QuizItem[] {
  const out: QuizItem[] = [];
  let source = "";
  type Cur = { id: string; tail: string; lines: string[] };
  let cur: Cur | null = null;
  const close = (c: Cur | null) => {
    if (!c) return;
    const q: string[] = [], choices: string[] = [], notes: Note[] = [];
    let answer = -1;
    for (const raw of c.lines) {
      const t = raw.trim();
      if (!t || /^<\/?(details|summary)/.test(t) || t === "---" || t.startsWith("<!--")) continue;
      const m = t.match(/^(?:([1-9])|([A-H]))\.\s+(.*)$/);
      const plain = clean(t.replace(/^-\s*/, ""));
      const a = plain.match(/^(?:正解|答え)：\s*([0-9A-H])/);
      if (a) { answer = /[0-9]/.test(a[1]) ? Number(a[1]) - 1 : a[1].charCodeAt(0) - 65; continue; }
      if (m && answer < 0) { choices.push(clean(m[3])); continue; }
      if (answer >= 0) { const n = note(t); if (n) notes.push(n); else if (notes.length) notes[notes.length - 1].text += `\n${plain}`; continue; }
      if (!choices.length) q.push(clean(t));
    }
    if (choices.length > 1 && answer >= 0 && answer < choices.length) {
      const own = c.tail.replace(/^\d+[.．]\s*/, "").trim();
      out.push({ id: c.id, group: own ? own.replace(/（[^（）]*）$/, "") : source, source: own ? source : "", q: q.join("\n"), choices, answer, notes, mix: !own });
    }
  };
  for (const line of linesOf(body)) {
    const h2 = line.match(/^##\s+(.*)$/), h3 = line.match(/^###\s+(Q\d+|問\d+)\s*(.*)$/);
    if (h2) { close(cur); cur = null; source = clean(h2[1]).replace(/^第\d+章\s*/, "").replace(/（[^（）]*）$/, ""); continue; }
    if (h3) { close(cur); cur = { id: h3[1], tail: clean(h3[2]), lines: [] }; continue; }
    if (cur) cur.lines.push(line);
  }
  close(cur);
  return out;
}

/** 記述：「### 問1　民法（意思表示）」ごとに、問い・書く要素・解答例・ほかの説明を取り出す */
export function parseWrite(body: string): WriteItem[] {
  const out: WriteItem[] = [];
  const blocks = body.replace(/\r\n/g, "\n").split(/^###\s+(?=問\d+)/m).slice(1);
  for (const b of blocks) {
    const [head, ...rest] = b.split(/^#{1,3}\s/m)[0].split("\n");
    const m = clean(head).match(/^(問\d+)\s*(.*)$/);
    if (!m) continue;
    const q: string[] = [], notes: Note[] = [];
    let parts: string[] = [], model = "", open = false;
    for (const raw of rest) {
      const t = raw.trim();
      if (!t || t.startsWith("</") || t.startsWith("<!--") || t === "---") continue;
      if (t.startsWith("<details")) { open = true; continue; }
      const n = open || t.startsWith("- ") ? note(t) : null;
      if (!n) { if (!open) q.push(clean(t)); continue; }
      if (n.label === "書く要素") parts = n.text.split("／").map((x) => x.trim()).filter(Boolean);
      else if (n.label.startsWith("解答例")) model = n.text;
      else notes.push(n);
    }
    out.push({ id: m[1], group: m[2], q: q.join("\n"), parts, model, notes });
  }
  return out;
}

/** 辞典：「### 1. 語（よみ）」と 読み替え・用例・出典 */
export function parseDict(body: string): DictItem[] {
  const out: DictItem[] = [];
  let group = "";
  let cur: DictItem | null = null;
  let at: "reading" | "example" | "source" | "" = "";
  for (const line of linesOf(body)) {
    const h2 = line.match(/^##\s+(.*)$/), h3 = line.match(/^###\s+\d+\.\s*(.*)$/);
    if (h2) { group = clean(h2[1]); cur = null; continue; }
    if (h3) {
      const m = clean(h3[1]).match(/^(.*?)（([^（）]*)）$/);
      cur = { term: m ? m[1] : clean(h3[1]), yomi: m ? m[2] : "", reading: "", example: "", source: "", group };
      out.push(cur);
      continue;
    }
    const n = cur && line.trim().startsWith("-") ? note(line) : null;
    if (cur && n) {
      at = n.label === "読み替え" ? "reading" : n.label === "条文上の用例" ? "example" : n.label === "出典" ? "source" : "";
      if (at) cur[at] = n.text;
    } else if (cur && at && line.trim() && !/^(<!--|---)/.test(line.trim())) cur[at] += (cur[at] ? "\n" : "") + clean(line);
  }
  return out.filter((x) => x.reading);
}

/** 見出しごとの表・貼りつけ用の枠・チェック項目 */
export function parseParts(body: string): { tables: Table[]; codes: Code[]; checks: Check[] } {
  const tables: Table[] = [], codes: Code[] = [], checks: Check[] = [];
  const L = linesOf(body);
  let section = "";
  for (let i = 0; i < L.length; i += 1) {
    const t = L[i].trim();
    const h = t.match(/^#{1,4}\s+(.*)$/);
    if (h) { section = clean(h[1]); continue; }
    if (t.startsWith("```")) {
      const buf: string[] = [];
      for (i += 1; i < L.length && !L[i].trim().startsWith("```"); i += 1) buf.push(L[i]);
      codes.push({ section, text: buf.join("\n") });
      continue;
    }
    if (t.startsWith("|")) {
      const rows: string[][] = [];
      for (; i < L.length && L[i].trim().startsWith("|"); i += 1) rows.push(cells(L[i]));
      i -= 1;
      const [head, ...rest] = rows;
      tables.push({ section, head: head.map(clean), rows: rest.filter((r) => !r.every((c) => /^:?-{2,}:?$/.test(c))).map((r) => r.map(clean)) });
      continue;
    }
    const c = t.match(/^-\s*\[[ x]\]\s*(.*)$/);
    if (c) {
      const last = checks[checks.length - 1];
      if (last && last.section === section) last.items.push(clean(c[1]));
      else checks.push({ section, items: [clean(c[1])] });
    }
  }
  return { tables, codes, checks };
}

/** 「### 1. 社名」ごとの「- 見出し：本文」 */
export function parseCards(body: string): { name: string; notes: Note[] }[] {
  const out: { name: string; notes: Note[] }[] = [];
  let cur: { name: string; notes: Note[] } | null = null;
  for (const line of linesOf(body)) {
    const h3 = line.match(/^###\s+\d+\.\s*(.*)$/);
    if (h3) { cur = { name: clean(h3[1]), notes: [] }; out.push(cur); continue; }
    if (/^#{1,2}\s/.test(line)) { cur = null; continue; }
    const n = cur && line.trim().startsWith("- ") ? note(line) : null;
    if (cur && n) cur.notes.push(n);
  }
  return out;
}

/** 「## 見出し」の下の番号つきの項目 */
export function parseList(body: string, heading: string): string[] {
  const i = body.indexOf(`## ${heading}`);
  if (i < 0) return [];
  const block = body.slice(i).split("\n").slice(1).join("\n").split(/^##?\s/m)[0];
  return Array.from(block.matchAll(/^\d+\.\s+(.*)$/gm)).map((m) => clean(m[1]));
}

export function parseJson<T>(body: string): T | null {
  const m = body.match(/```json\n([\s\S]*?)\n```/);
  if (!m) return null;
  try { return JSON.parse(m[1]) as T; } catch { return null; }
}
