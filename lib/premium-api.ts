// 購入者配信の Worker（workers/members/、ai リポジトリ側が正本）の場所。本番は premium-api.manapick.app。
// public/_headers の CSP connect-src に同じホストが要る（適用手順のパッチP-5）。
// ローカルの確認だけ NEXT_PUBLIC_PREMIUM_API_ORIGIN で差し替える。
export const PREMIUM_API_ORIGIN = (process.env.NEXT_PUBLIC_PREMIUM_API_ORIGIN || "https://premium-api.manapick.app").replace(/\/+$/, "");

export type PremiumProduct = { slug: string; name: string; desc: string };

/** 購入者向けの本文（Markdown の一部）を、画面の部品に分ける。HTML は解釈しない（文字として出す）。ai の lib/premium-api.ts と同型 */
export type PaidBlock =
  | { type: "h2" | "h3" | "p"; text: string }
  | { type: "ul" | "ol"; items: string[] }
  | { type: "table"; head: string[]; rows: string[][] }
  | { type: "code"; text: string };

const splitRow = (line: string) =>
  line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());

export function parsePaidBody(body: string): PaidBlock[] {
  const lines = body.replace(/\r\n/g, "\n").split("\n");
  const blocks: PaidBlock[] = [];
  let para: string[] = [];
  const flush = () => {
    if (para.length) blocks.push({ type: "p", text: para.join("") });
    para = [];
  };
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const trimmed = line.trim();
    // HTML のコメント（取り込みの目印など）は表示しない
    if (/^<!--[\s\S]*-->$/.test(trimmed)) {
      flush();
      continue;
    }
    if (!trimmed) {
      flush();
      continue;
    }
    if (trimmed.startsWith("```")) {
      flush();
      const code: string[] = [];
      for (i += 1; i < lines.length && !lines[i].trim().startsWith("```"); i += 1) code.push(lines[i]);
      blocks.push({ type: "code", text: code.join("\n") });
      continue;
    }
    const heading = trimmed.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      flush();
      blocks.push({ type: heading[1].length <= 2 ? "h2" : "h3", text: heading[2] });
      continue;
    }
    if (trimmed.startsWith("|")) {
      flush();
      const rows: string[][] = [];
      for (; i < lines.length && lines[i].trim().startsWith("|"); i += 1) rows.push(splitRow(lines[i]));
      i -= 1;
      const [head = [], ...rest] = rows;
      const bodyRows = rest.filter((row) => !row.every((cell) => /^:?-{2,}:?$/.test(cell)));
      blocks.push({ type: "table", head, rows: bodyRows });
      continue;
    }
    const bullet = trimmed.match(/^[-*]\s+(.*)$/);
    const numbered = trimmed.match(/^\d+[.)]\s+(.*)$/);
    if (bullet || numbered) {
      flush();
      const type = bullet ? "ul" : "ol";
      const items: string[] = [];
      for (; i < lines.length; i += 1) {
        const t = lines[i].trim();
        const m = type === "ul" ? t.match(/^[-*]\s+(.*)$/) : t.match(/^\d+[.)]\s+(.*)$/);
        if (m) items.push(m[1]);
        else if (t && /^\s{2,}/.test(lines[i]) && items.length) items[items.length - 1] += ` ${t}`;
        else break;
      }
      i -= 1;
      blocks.push({ type, items });
      continue;
    }
    para.push(trimmed);
  }
  flush();
  return blocks;
}
