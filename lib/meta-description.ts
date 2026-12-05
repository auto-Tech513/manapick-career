/**
 * テンプレートで作る meta description を、文の区切りで 160 字以内に収める。
 * 先頭の文から順に足し、160 字を超える文の手前で止める（文の途中では切らない）。
 * Bing の推奨（長すぎる・短すぎる説明文）への対応（strengthen ■1 T-24）。
 * 結果が min 字（既定 150 字）に届かないときだけ、fillers（ページに表示している事実の短い文）を
 * 上限を超えない範囲で順に足す。150 字以上になる説明文は fillers の有無で変わらない（seo-1205 項目5、2026-12-05）。
 */
export function sentencesWithin(sentences: string[], max = 160, fillers: string[] = [], min = 150): string {
  let out = "";
  for (const sentence of sentences) {
    if (!sentence) continue;
    if (out && (out + sentence).length > max) break;
    out += sentence;
  }
  for (const filler of fillers) {
    if (out.length >= min) break;
    if (!filler || (out + filler).length > max) continue;
    out += filler;
  }
  return out;
}
