import type { MetadataRoute } from "next";
import { categories, publishedJobs } from "@/content/jobs";
import { guides, newsItems, newsModifiedAt, publishedNews } from "@/content/editorial";
import { NEWS_TOPIC_KEYS, NEWS_TOPICS, newsTopic } from "@/lib/news-topics";
import { occupationCatalogCategories, occupationCatalogSource, publishedOccupationCatalog, publishedOccupationRecord } from "@/content/catalog";
import { employerCategories } from "@/lib/employers";
import { guideTopics, topicForCategory } from "@/lib/guide-topics";
import { absoluteUrl } from "@/lib/site";
import profiles from '@/content/professional-careers.json';
import { careerUpdatedAtBySlug } from "@/lib/career-dossiers";
import { publishedDataArticles } from "@/lib/data-room";
import { careerShopPolicy } from "@/content/shop-products";
import { incomeLists } from "@/lib/income-lists";
export const dynamic="force-static";

const latest = (...dates: string[]) => dates.filter(Boolean).sort().at(-1);

export default function sitemap(): MetadataRoute.Sitemap {
  const latestJobCheck = latest(...publishedJobs.map((job) => job.checkedAt), ...profiles.items.map(job=>job.researchedAt));
  const latestGuideCheck = latest(...guides.map((guide) => guide.checkedAt));
  const latestNewsCheck = latest(...newsItems.map(newsModifiedAt));
  const latestEditorialCheck = latest(latestGuideCheck ?? "", latestNewsCheck ?? "");
  const latestSiteCheck = latest(latestJobCheck ?? "", latestEditorialCheck ?? "", occupationCatalogSource.datasetUpdatedAt);
  // lastModified は、コンテンツ由来の日付を引けるページにはその日付を付ける。
  // 固定ページには、そのページ自体が最後に変わった日（リポジトリ履歴の実測）を付ける。
  const staticPageDates: Record<string, string> = {
    "/calendar/": "2027-01-01",
    "/tools/net-income/": "2026-12-05",
    "/tools/": "2026-12-31",
    "/tools/bonus-net/": "2027-01-01",
    "/tools/childcare-leave/": "2027-01-01",
    "/tools/maternity-pay/": "2027-01-01",
    "/tools/sick-pay/": "2027-01-01",
    "/tools/retirement-pay/": "2027-01-01",
    "/tools/unemployment/": "2026-12-31",
    "/tools/overtime/": "2026-12-31",
    "/tools/paid-leave/": "2026-12-31",
    "/tools/minimum-wage/": "2026-12-31",
    "/tools/school-years/": "2026-12-31",
    "/tools/resignation/": "2026-12-31",
    "/tools/solo-work/": "2026-12-31",
    "/premium/": "2026-12-31",
    "/premium/career-shokumu-keirekisho-kit/": "2026-12-31",
    "/premium/career-taishoku-nyusha-checklist/": "2026-12-31",
    "/glossary/": "2026-12-06",
    "/points/": "2026-12-19",
    "/faq/": "2026-12-05",
    "/about-method/": "2026-12-05",
    "/operator/": "2026-12-05",
    "/privacy/": "2026-12-05",
    "/affiliate/": "2026-12-05",
    "/disclaimer/": "2026-12-05",
    "/tokushoho/": "2026-12-19",
    "/contact/": "2026-12-05",
    "/business/": "2026-12-06",
  };
  const contentDerivedDates: Record<string, string | undefined> = {
    "/": latestSiteCheck,
    "/route/": latestJobCheck,
    "/compare/": latestJobCheck,
    "/ranking/": latestJobCheck,
    "/skills/": latestJobCheck,
    "/guide/": latestGuideCheck,
    "/news/": latestNewsCheck,
    "/research/": latestNewsCheck,
    "/employers/": latest(latestJobCheck ?? "", occupationCatalogSource.datasetUpdatedAt),
    "/all/": latest(latestJobCheck ?? "", occupationCatalogSource.datasetUpdatedAt),
    // /shop/ はページに表示している掲載内容の確認日（careerShopPolicy.checkedAt）を使う。
    "/shop/": careerShopPolicy.checkedAt,
  };
  const fixed = ["/", "/route/", "/compare/", "/ranking/", "/skills/", "/guide/", "/news/", "/research/", "/shop/", "/employers/", "/tools/net-income/", "/tools/", "/tools/bonus-net/", "/tools/childcare-leave/", "/tools/maternity-pay/", "/tools/sick-pay/", "/tools/retirement-pay/", "/tools/unemployment/", "/tools/overtime/", "/tools/paid-leave/", "/tools/minimum-wage/", "/tools/school-years/", "/tools/resignation/", "/tools/solo-work/", "/premium/", "/premium/career-shokumu-keirekisho-kit/", "/premium/career-taishoku-nyusha-checklist/", "/glossary/", "/points/", "/faq/", "/about-method/", "/operator/", "/privacy/", "/affiliate/", "/disclaimer/", "/tokushoho/", "/contact/", "/business/", "/all/"];

  return [
    ...fixed.map((path) => {
      const date = contentDerivedDates[path] ?? staticPageDates[path];
      return {
        url: absoluteUrl(path),
        ...(date ? { lastModified: new Date(date) } : {}),
      };
    }),
    // 条件で絞った職業の一覧（2027-01-02）
    ...incomeLists.map((item) => ({ url: absoluteUrl(`/ranking/${item.slug}/`), lastModified: new Date("2027-01-02") })),
    ...categories.map((category) => {
      const categoryCheck = latest(...publishedJobs.filter((job) => job.category === category.key).map((job) => job.checkedAt));
      return {
        url: absoluteUrl(`/category/${category.key}/`),
        ...(categoryCheck ? { lastModified: new Date(categoryCheck) } : {}),
      };
    }),
    ...guideTopics.map((topic) => {
      const topicCheck = latest(...guides.filter((guide) => topicForCategory(guide.category) === topic.id).map((guide) => guide.checkedAt));
      return {
        url: absoluteUrl(`/guide/topic/${topic.id}/`),
        ...(topicCheck ? { lastModified: new Date(topicCheck) } : {}),
      };
    }),
    ...employerCategories.map((category) => ({
      url: absoluteUrl(`/employers/${category.key}/`),
      lastModified: new Date(latest(latestJobCheck ?? "", occupationCatalogSource.datasetUpdatedAt) as string),
    })),
    // 職業分類の分野ページ（A-1、2026-12-06）。lastModified は企業例ページと同じ日付根拠を使う。
    ...occupationCatalogCategories.map((category) => ({
      url: absoluteUrl(`/fields/${category.key}/`),
      lastModified: new Date(latest(latestJobCheck ?? "", occupationCatalogSource.datasetUpdatedAt) as string),
    })),
    ...publishedOccupationCatalog.map((occupation) => ({
      url: absoluteUrl(`/occupation/${occupation.catalogId}/`),
      lastModified: new Date(publishedOccupationRecord(occupation.catalogId)?.verifiedAt ?? occupationCatalogSource.datasetUpdatedAt),
    })),
    ...profiles.items.map(job=>({url:absoluteUrl(`/career/${job.slug}/`),lastModified:new Date(careerUpdatedAtBySlug.get(job.slug) ?? job.researchedAt)})),
    ...publishedJobs.map((job) => ({ url: absoluteUrl(`/career/${job.slug}/`), lastModified: new Date(careerUpdatedAtBySlug.get(job.slug) ?? latest(job.checkedAt, ...profiles.items.map(item=>item.researchedAt))!) })),
    ...guides.map((guide) => ({ url: absoluteUrl(`/guide/${guide.slug}/`), lastModified: new Date(guide.checkedAt) })),
    ...newsItems.map((x) => ({ url: absoluteUrl(`/news/${x.slug}/`), lastModified: new Date(newsModifiedAt(x)) })),
    // ニュースの分類ページ（A-1、2026-12-06）。lastModified はその分類の記事の最新 newsModifiedAt を使う。
    ...NEWS_TOPICS.map((topic) => {
      const topicLatest = latest(...publishedNews.filter((item) => newsTopic(item) === topic).map(newsModifiedAt));
      return {
        url: absoluteUrl(`/news/topic/${NEWS_TOPIC_KEYS[topic]}/`),
        ...(topicLatest ? { lastModified: new Date(topicLatest) } : {}),
      };
    }),
    // データ室の記事は status が "published" のものだけ載せる（下書き・見本は載せない）
    ...publishedDataArticles.map((article) => ({ url: absoluteUrl(`/data/${article.slug}/`), lastModified: new Date(article.checkedAt) })),
  ];
}
