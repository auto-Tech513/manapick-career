// IndexNow へ URL リストを送信する（seo-1205 項目9：変更したページだけ送る）。
// URL は標準入力の JSON 配列で受け取る（scripts/indexnow-diff.mjs の出力を渡す）。
// 使い方: node scripts/indexnow-diff.mjs <before> <after> | node scripts/indexnow-submit.mjs
// INDEXNOW_DRY_RUN=1 のときは送信せず、対象 URL の一覧と件数を標準出力に出して終了する。
// 前提: public/<key>.txt が本番に配信されていること（keyLocation で検証される）
import fs from "node:fs";

const host = "career.manapick.app";
const keyFile = fs.readdirSync("public").find((name) => /^[0-9a-f]{32}\.txt$/.test(name));
if (!keyFile) { console.error("IndexNow key file (public/<32hex>.txt) が見つかりません"); process.exit(1); }
const key = keyFile.replace(/\.txt$/, "");

const chunks = [];
for await (const c of process.stdin) chunks.push(c);
const raw = Buffer.concat(chunks).toString("utf8").trim();
const urls = raw ? JSON.parse(raw) : [];
if (!Array.isArray(urls) || urls.length === 0) { console.log("indexnow: no urls, skip"); process.exit(0); }

const urlList = [...new Set(urls)].sort();
if (process.env.INDEXNOW_DRY_RUN === "1") {
  console.log(`indexnow dry-run: ${urlList.length} urls (送信しません)`);
  for (const u of urlList) console.log(u);
  process.exit(0);
}

const response = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host, key, keyLocation: `https://${host}/${keyFile}`, urlList: urlList.slice(0, 10000) }),
});
console.log(`IndexNow submission: ${Math.min(urlList.length, 10000)} URLs -> HTTP ${response.status}`);
if (response.status !== 200 && response.status !== 202) process.exit(1);
