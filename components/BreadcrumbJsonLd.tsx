import { JsonLd } from "@/components/JsonLd";
import { absoluteUrl } from "@/lib/site";

type Crumb = { name: string; path: string };

// 画面に表示しているパンくず（nav.crumb）と同じ並びの BreadcrumbList を出す。
// 画面にパンくずがあるのに BreadcrumbList が無かった固定ページ・一覧ページ用（seo-1205 項目4、2026-12-05）。
export function BreadcrumbJsonLd({ trail }: { trail: Crumb[] }) {
  return <JsonLd data={{
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.name, item: absoluteUrl(item.path) })),
  }} />;
}
