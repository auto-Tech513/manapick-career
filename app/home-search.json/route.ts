import { guides } from "@/content/editorial";
import { humanReviewedSlugByOccupation, occupationCatalogCategories, occupationDirectory, publishedOccupationCatalog } from "@/content/catalog";
import profiles from "@/content/professional-careers.json";
import type { HomeSearchGuide, HomeSearchItem } from "@/components/HomeSearch";

/**
 * トップの検索欄（components/HomeSearch.tsx）が候補に使うデータ（ビルド時に静的ファイルとして書き出す）。
 * 以前はトップの HTML に props として埋め込んでいた（約184KB）。中身・行き先・表記は同じ（perf-1205）。
 */
export const dynamic = "force-static";

export function GET() {
  const detailedLinks: Record<string, string> = { ...humanReviewedSlugByOccupation, ...Object.fromEntries(profiles.items.map(item => [item.name, item.slug])) };
  const publishedIdSet = new Set(publishedOccupationCatalog.map(item => item.catalogId));
  const items: HomeSearchItem[] = occupationDirectory.map((occupation) => {
    const detail = detailedLinks[occupation.name];
    const hasPage = publishedIdSet.has(occupation.catalogId);
    return {
      name: occupation.name,
      aliases: occupation.aliases,
      category: occupationCatalogCategories.find(item => item.key === occupation.categoryKey)?.label ?? "",
      href: detail ? `/career/${detail}/` : hasPage ? `/occupation/${occupation.catalogId}/` : `/all/?q=${encodeURIComponent(occupation.name)}#catalog-title`,
      note: detail ? "career解説あり" : hasPage ? "個別ページあり" : "職業一覧で見る",
    };
  });
  const guideItems: HomeSearchGuide[] = guides.map((guide) => ({
    title: guide.title,
    category: guide.category,
    href: `/guide/${guide.slug}/`,
  }));
  return Response.json({ items, guides: guideItems });
}
