// IndexNow 送信用に、push 前後の差分から「変更のあった公開 URL」だけを組み立てる。
// seo-1205 項目9に基づく：全サイトを「変更したページだけ送る」自動送信にそろえる
// （本家 manapick の indexnow-diff.mjs と同じ構成。送るのは本番に出た後、変わった URL だけ）
// 使い方: node scripts/indexnow-diff.mjs <beforeSha> <afterSha>
// 出力: 対象 URL の JSON 配列を標準出力へ。判定の内訳とフォールバック理由は標準エラーへ出す。
//
// URL 化の規則（git diff の変更ファイルと、JSON はレコード単位の比較で判定する）:
//   a. content/news-expanded.json / content/news-publication.json:
//      slug が追加・変更されたレコード → /news/<slug>/
//   b. content/guides-expanded.json: 同方式 → /guide/<slug>/
//   c. content/editorial.ts: 差分行の slug 文字列を拾う。news 側の slug は /news/<slug>/、
//      それ以外は /guide/<slug>/。slug が拾えない変更はフォールバック。
//   d. content/career-dossiers.json: slug が追加・変更されたレコード → /career/<slug>/
//      content/career-publication.json（/career/ の公開日台帳）: 同方式 → /career/<slug>/
//      content/occupation-publication.json: slug を持たないため catalogId で比較し、
//      同ファイルの publicRoute 宣言どおり /occupation/<catalogId>/ にする。
//   e. content/shop-products.ts が変わったら /shop/
//   f. content/pr-links.json: 配置パス（placements）の集合を前後で比較し、
//      追加・削除された配置パス（/news/...・/guide/...）を対象にする。
//      （行単位の差分だと末尾カンマだけの変更も拾ってしまうため、意味単位で比較する）
//   g. app/ 配下の page.tsx（動的セグメント [ ] を含まないもの）: パスからルートを導く
//   h. 記事系（news/guide）の URL があれば所属する一覧（/news/・/guide/）とトップ（/）も加える。
//      職業・ドシエ系（/career/・/occupation/）があれば /all/ も加える。
//      content/occupation-employers.json が変わったら /employers/ も加える。
//   i. フォールバック（理由をログに明記して sitemap の全 URL を送る）:
//      components/・app/layout.tsx・app/ 配下の layout.tsx・lib/・*.css の変更がある場合、
//      規則で URL が 0 件なのに content/ か app/ の変更がある場合、
//      c で slug が拾えなかった場合、before が不正な場合。
//      content/ と app/ の変更が一切ない push では送信しない（空配列を返す）。
//   j. 手動の URL 一覧（scripts/indexnow-manual-urls.json）：その push で追加・変更された場合だけ、
//      一覧の URL（${SITE}/ で始まるもの）を送信対象に加え、i の「共有描画コードの変更」と
//      「規則で URL 化できない」フォールバックを行わない。共有部品（components/・lib/ 等）を直して
//      多数のページが変わるときに、変更前後のビルド出力の全数比較で列挙した「実際に変わった URL」だけを
//      1回送るための仕組み（seo-1205 項目9、2026-12-05）。一覧が変わらない push では使わない。
import { execFileSync } from "node:child_process";

const SITE = "https://career.manapick.app";
const before = process.argv[2];
const after = process.argv[3] || "HEAD";

const urls = new Set();
const notes = [];
let fallbackReason = null;

function git(args, opts = {}) {
  return execFileSync("git", args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, ...opts });
}

function readTextAt(rev, path) {
  try { return git(["show", `${rev}:${path}`]); } catch { return null; }
}

function readJsonAt(rev, path) {
  const raw = readTextAt(rev, path);
  if (raw == null) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

function recordsOf(json) {
  if (Array.isArray(json)) return json;
  if (json && Array.isArray(json.records)) return json.records;
  if (json && Array.isArray(json.items)) return json.items;
  return [];
}

// keyField で索引化し、追加・変更されたレコードのキー一覧を返す（削除は対象外）。
function diffRecordKeys(path, keyField) {
  const bJson = readJsonAt(before, path);
  const aJson = readJsonAt(after, path);
  if (bJson == null || aJson == null) return [];
  const bMap = new Map();
  for (const r of recordsOf(bJson)) {
    if (r && r[keyField] != null) bMap.set(String(r[keyField]), JSON.stringify(r));
  }
  const out = [];
  for (const r of recordsOf(aJson)) {
    if (r && r[keyField] != null && bMap.get(String(r[keyField])) !== JSON.stringify(r)) {
      out.push(String(r[keyField]));
    }
  }
  return out;
}

function diffLines(path) {
  try {
    return git(["diff", "--unified=0", before, after, "--", path]).split("\n");
  } catch { return []; }
}

async function sitemapUrls() {
  const res = await fetch(`${SITE}/sitemap.xml`);
  const xml = await res.text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}

let beforeValid = false;
if (before && !/^0+$/.test(before)) {
  try { git(["cat-file", "-e", `${before}^{commit}`]); beforeValid = true; } catch { beforeValid = false; }
}

if (!beforeValid) {
  fallbackReason = `before (${before ?? "未指定"}) が不正なため全 URL を送信`;
} else {
  const changedFiles = git(["diff", "--name-only", before, after]).split("\n").filter(Boolean);
  notes.push(`changed files: ${changedFiles.length}`);

  // j. 手動の URL 一覧（この push で追加・変更されたときだけ使う）
  const MANUAL_PATH = "scripts/indexnow-manual-urls.json";
  let manualUsed = false;
  if (changedFiles.includes(MANUAL_PATH)) {
    const manual = readJsonAt(after, MANUAL_PATH);
    const list = Array.isArray(manual?.urls) ? manual.urls.filter((u) => typeof u === "string" && u.startsWith(`${SITE}/`)) : [];
    if (list.length > 0) {
      for (const u of list) urls.add(u);
      manualUsed = true;
      notes.push(`manual list: ${list.length} urls (${MANUAL_PATH}${manual?.reason ? `: ${manual.reason}` : ""})`);
    }
  }

  // i. 共有描画コードの変更は全ページに影響しうるためフォールバック（j の手動一覧がある push は除く）。
  const sharedHit = changedFiles.find((f) =>
    f.startsWith("components/") ||
    f === "app/layout.tsx" ||
    /^app\/(?:.+\/)?layout\.tsx$/.test(f) ||
    f.startsWith("lib/") ||
    f.endsWith(".css"));
  if (sharedHit && !manualUsed) fallbackReason = `共有描画コードの変更 (${sharedHit}) があるため全 URL を送信`;
  if (sharedHit && manualUsed) notes.push(`共有描画コードの変更 (${sharedHit}) は手動一覧で送信対象を指定済み`);

  if (!fallbackReason) {
    let hasNews = false;
    let hasGuide = false;
    let hasCareer = false;

    // a. ニュース
    const newsSlugs = new Set([
      ...diffRecordKeys("content/news-expanded.json", "slug"),
      ...diffRecordKeys("content/news-publication.json", "slug"),
    ]);
    for (const slug of newsSlugs) { urls.add(`${SITE}/news/${slug}/`); hasNews = true; }

    // b. ガイド
    for (const slug of diffRecordKeys("content/guides-expanded.json", "slug")) {
      urls.add(`${SITE}/guide/${slug}/`); hasGuide = true;
    }

    // c. editorial.ts（基本ガイドとニュース種データの定義）
    if (changedFiles.includes("content/editorial.ts")) {
      const slugLines = diffLines("content/editorial.ts")
        .filter((l) => (l.startsWith("+") || l.startsWith("-")) && !l.startsWith("+++") && !l.startsWith("---"));
      const slugs = new Set();
      for (const l of slugLines) {
        for (const m of l.matchAll(/slug:\s*"([^"]+)"/g)) slugs.add(m[1]);
      }
      if (slugs.size === 0) {
        fallbackReason = "content/editorial.ts の変更から slug を拾えなかったため全 URL を送信";
      } else {
        const newsSlugSet = new Set([
          ...recordsOf(readJsonAt(after, "content/news-expanded.json")).map((r) => r?.slug),
          ...recordsOf(readJsonAt(after, "content/news-publication.json")).map((r) => r?.slug),
        ]);
        const guideSlugSet = new Set(recordsOf(readJsonAt(after, "content/guides-expanded.json")).map((r) => r?.slug));
        for (const slug of slugs) {
          if (guideSlugSet.has(slug)) { urls.add(`${SITE}/guide/${slug}/`); hasGuide = true; }
          else if (newsSlugSet.has(slug)) { urls.add(`${SITE}/news/${slug}/`); hasNews = true; }
          else { urls.add(`${SITE}/guide/${slug}/`); hasGuide = true; }
        }
      }
    }

    // d. 職業・ドシエ
    if (!fallbackReason) {
      for (const slug of diffRecordKeys("content/career-dossiers.json", "slug")) {
        urls.add(`${SITE}/career/${slug}/`); hasCareer = true;
      }
      for (const slug of diffRecordKeys("content/career-publication.json", "slug")) {
        urls.add(`${SITE}/career/${slug}/`); hasCareer = true;
      }
      for (const id of diffRecordKeys("content/occupation-publication.json", "catalogId")) {
        urls.add(`${SITE}/occupation/${id}/`); hasCareer = true;
      }
    }

    // e. 商店
    if (changedFiles.includes("content/shop-products.ts")) urls.add(`${SITE}/shop/`);

    // f. pr-links の配置パス（placements の集合の差分）
    if (changedFiles.includes("content/pr-links.json")) {
      const placementsOf = (json) => {
        const s = new Set();
        for (const item of recordsOf(json)) {
          for (const p of item?.placements ?? []) if (typeof p === "string") s.add(p);
        }
        return s;
      };
      const bP = placementsOf(readJsonAt(before, "content/pr-links.json"));
      const aP = placementsOf(readJsonAt(after, "content/pr-links.json"));
      const changedPaths = new Set([...aP].filter((p) => !bP.has(p)).concat([...bP].filter((p) => !aP.has(p))));
      for (const p of changedPaths) {
        const m = p.match(/^\/(news|guide)\/([a-z0-9-]+)\/$/);
        if (!m) continue;
        urls.add(`${SITE}/${m[1]}/${m[2]}/`);
        if (m[1] === "news") hasNews = true; else hasGuide = true;
      }
    }

    // g. app/ 配下の page.tsx
    for (const f of changedFiles) {
      if (!f.startsWith("app/") || !f.endsWith("page.tsx") || f.includes("[")) continue;
      const route = f.slice("app".length, -"page.tsx".length); // 例: "/news/" / "" 
      urls.add(SITE + (route === "" ? "/" : route));
      if (route.startsWith("/news/") || route === "/news/") hasNews = true;
      if (route.startsWith("/guide/") || route === "/guide/") hasGuide = true;
    }

    // h. 一覧・トップの追随
    if (hasNews) { urls.add(`${SITE}/news/`); urls.add(`${SITE}/`); }
    if (hasGuide) { urls.add(`${SITE}/guide/`); urls.add(`${SITE}/`); }
    if (hasCareer) urls.add(`${SITE}/all/`);
    if (changedFiles.includes("content/occupation-employers.json")) urls.add(`${SITE}/employers/`);

    // i. 規則で拾えなかった content/・app/ の変更はフォールバック。
    if (!fallbackReason && !manualUsed && urls.size === 0 && changedFiles.some((f) => f.startsWith("content/") || f.startsWith("app/"))) {
      fallbackReason = "content/ または app/ の変更があるが規則で URL 化できなかったため全 URL を送信";
    }
    if (!fallbackReason && urls.size === 0) {
      notes.push("content/ と app/ の変更がないため送信対象なし");
    }
  }
}

let out;
if (fallbackReason) {
  out = await sitemapUrls();
  console.error(`indexnow-diff: fallback: ${fallbackReason}`);
} else {
  out = [...urls];
}
out = [...new Set(out)].sort();
console.error(`indexnow-diff: ${out.length} urls (fallback: ${fallbackReason ? "yes" : "no"})`);
for (const n of notes) console.error(`indexnow-diff: ${n}`);
console.log(JSON.stringify(out));
