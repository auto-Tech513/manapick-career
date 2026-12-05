import fs from "node:fs";
import path from "node:path";

// components/JsonLd.tsx が本番ビルドで描いた目印（<script type="application/ld+json" data-jsonld="<hash>"></script>）に、
// .next/jsonld/<hash>.json の中身を入れて目印を外す（HTML の JSON-LD は従来と同じ。RSC には写しを入れない。perf-1205）。
// 目印が残る・中身が見つからないときはビルドを失敗させる（JSON-LD が黙って消えないように）。
const root = process.cwd();
const outDir = path.join(root, "out");
const store = path.join(root, ".next", "jsonld");
const marker = /<script type="application\/ld\+json" data-jsonld="([0-9a-f]{20})"><\/script>/g;

function* htmlFiles(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) { if (entry.name !== "_next") yield* htmlFiles(full); }
    else if (entry.name.endsWith(".html")) yield full;
  }
}

let files = 0;
let blocks = 0;
for (const file of htmlFiles(outDir)) {
  const html = fs.readFileSync(file, "utf8");
  if (!html.includes("data-jsonld=")) continue;
  const next = html.replace(marker, (_, hash) => {
    const json = path.join(store, `${hash}.json`);
    if (!fs.existsSync(json)) throw new Error(`JSON-LD not found for ${hash} in ${path.relative(root, file)}`);
    blocks += 1;
    return `<script type="application/ld+json">${fs.readFileSync(json, "utf8")}</script>`;
  });
  if (/<script[^>]*data-jsonld=/.test(next)) throw new Error(`unreplaced JSON-LD marker in ${path.relative(root, file)}`);
  fs.writeFileSync(file, next);
  files += 1;
}
if (!files) throw new Error("no JSON-LD markers found in out/ (expected at least one page)");
console.log(`jsonld inject: ${blocks} blocks in ${files} html files`);
