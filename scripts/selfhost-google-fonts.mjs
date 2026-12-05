#!/usr/bin/env node
// Google Fonts の同じフォントファイルを、同じ unicode-range の分割のまま自サイト（/fonts/）から配信するための生成スクリプト（perf-1205）。
// - 文字を削るサブセット化はしない（Google が返す分割ファイルをそのまま保存する）。
// - 使っていない family は FAMILIES から外す（Cormorant Garamond は .it クラスが使われておらず、全ページで描かれないため外した）。
// - font-display は元の URL と同じ swap。
// 使い方: node scripts/selfhost-google-fonts.mjs   （public/fonts/ と lib/font-stylesheet.ts を作り直す。ビルドでは実行しない）
import { createHash } from "node:crypto";
import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const FAMILIES = "family=Barlow+Condensed:wght@500;600;700&family=Zen+Kaku+Gothic+New:wght@400;500;700;900&family=Zen+Old+Mincho:wght@500;700;900&display=swap";
// woff2 と unicode-range の分割を返す UA（Chrome・Safari とも同じファイルが返ることを 2026-12-05 に確認）
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36";
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const outDir = path.join(root, "public", "fonts");

const css = await (await fetch(`https://fonts.googleapis.com/css2?${FAMILIES}`, { headers: { "user-agent": UA } })).text();
const faces = [...css.matchAll(/@font-face\s*\{([^}]*)\}/g)].map((m) => {
  const body = m[1];
  const get = (key) => body.match(new RegExp(`${key}:\\s*([^;]+);`))?.[1].trim();
  const url = body.match(/url\((https:\/\/fonts\.gstatic\.com\/s\/[^)]+)\)/)?.[1];
  return { family: get("font-family"), style: get("font-style"), weight: get("font-weight"), display: get("font-display"), url, range: get("unicode-range") };
});
if (!faces.length || faces.some((f) => !f.url || !f.family)) throw new Error("unexpected Google Fonts CSS");

await rm(outDir, { recursive: true, force: true });
let bytes = 0;
const rules = [];
const sources = [];
for (let i = 0; i < faces.length; i += 16) {
  await Promise.all(faces.slice(i, i + 16).map(async (face, j) => {
    const res = await fetch(face.url);
    if (!res.ok) throw new Error(`${res.status} ${face.url}`);
    const buf = Buffer.from(await res.arrayBuffer());
    // ファイルの中身は Google と同じ。名前だけ中身のハッシュにする（CSS が短くなり、immutable で配信しても中身と名前が必ず対応する）
    const rel = `f/${createHash("sha256").update(buf).digest("hex").slice(0, 12)}.woff2`;
    const file = path.join(outDir, rel);
    await mkdir(path.dirname(file), { recursive: true });
    bytes += buf.length;
    await writeFile(file, buf);
    sources.push(`${rel}\t${face.url}`);
    rules[i + j] = `@font-face{font-family:${face.family};font-style:${face.style};font-weight:${face.weight};font-display:${face.display};src:url(/fonts/${rel}) format('woff2');${face.range ? `unicode-range:${face.range.replace(/,\s+/g, ",")};` : ""}}`;
  }));
}
const sheet = rules.join("\n") + "\n";
const hash = createHash("sha256").update(sheet).digest("hex").slice(0, 12);
const sheetName = `gf-${hash}.css`;
await writeFile(path.join(outDir, sheetName), sheet);
// 出どころの記録（どの Google のファイルを保存したか）とライセンス（SIL Open Font License 1.1）
await writeFile(path.join(outDir, "SOURCES.tsv"), sources.sort().join("\n") + "\n");
for (const dir of ["barlowcondensed", "zenkakugothicnew", "zenoldmincho"]) {
  const res = await fetch(`https://raw.githubusercontent.com/google/fonts/main/ofl/${dir}/OFL.txt`);
  if (!res.ok) throw new Error(`OFL ${dir} ${res.status}`);
  await writeFile(path.join(outDir, `OFL-${dir}.txt`), await res.text());
}
await writeFile(path.join(root, "lib", "font-stylesheet.ts"), `// scripts/selfhost-google-fonts.mjs が生成（手で編集しない）。自サイト配信のフォント CSS（${faces.length} 個の @font-face、Google Fonts と同じ分割）\nexport const fontStylesheetHref = "/fonts/${sheetName}";\n`);
const dirs = await readdir(outDir);
console.log(`faces=${faces.length} woff2_bytes=${bytes} css=${sheetName} css_bytes=${Buffer.byteLength(sheet)} dirs=${dirs.join(",")}`);
