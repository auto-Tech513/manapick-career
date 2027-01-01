import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: ["Googlebot", "bingbot"],
        allow: "/",
        // Googlebot だけに向けた指定（2026-12-30）。画面の検索や並べ替えが使うデータで、中身はHTMLにもある。Search Console の実測で
        // 巡回の約15%がこの種のファイルに使われ、約1万ページが「検出 - インデックス未登録」のまま待っていたため、ページの巡回へ回す。AIのクローラーは止めない
        disallow: ["/home-search.json", "/search-index.json", "/data/occupation-briefs/", "/*?_rsc="],
      },
      { userAgent: "*", allow: "/" },
    ],
    sitemap: [`${SITE_URL}/sitemap.xml`, `${SITE_URL}/news-sitemap.xml`, `${SITE_URL}/feed.xml`],
  };
}
