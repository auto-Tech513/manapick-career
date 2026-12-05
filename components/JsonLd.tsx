import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { safeJson } from "@/lib/site";

/**
 * 構造化データ（JSON-LD）。
 * 本番ビルドでは、React の描画結果（RSC）に JSON-LD の写しが入らないよう、ここでは中身を .next/jsonld/<hash>.json に書き出して
 * 目印（data-jsonld）だけの空の script を描き、ビルド後に scripts/inject-jsonld.mjs が同じ位置へ同じ中身を入れて目印を外す
 * （HTML の JSON-LD は従来と同じ。perf-1205）。開発時（next dev）は従来どおりその場で描く。
 */
export function JsonLd({ data }: { data: unknown }) {
  const json = safeJson(data);
  if (process.env.NODE_ENV !== "production") return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
  const hash = createHash("sha256").update(json).digest("hex").slice(0, 20);
  const dir = path.join(process.cwd(), ".next", "jsonld");
  const file = path.join(dir, `${hash}.json`);
  if (!fs.existsSync(file)) {
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(file, json);
  }
  // dangerouslySetInnerHTML を空で持たせ、ハイドレーションで中身（後から入れた JSON）を比べたり消したりしないようにする
  return <script type="application/ld+json" data-jsonld={hash} dangerouslySetInnerHTML={{ __html: "" }} />;
}
