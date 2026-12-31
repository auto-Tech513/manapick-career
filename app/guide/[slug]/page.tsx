import BridgeLinks from "../../../components/BridgeLinks";
import { PhraseText } from "@/components/PhraseTitle";
import { PhraseChildren } from "@/components/PhraseChildren";
import "../../article.css";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Clock3 } from "@/components/LucideIcons";
import { EditorialArticle } from "@/components/EditorialArticle";
import StampMark from "@/components/StampMark";
import { AiDeepLinks } from "@/components/AiDeepLinks";
import { JsonLd } from "@/components/JsonLd";
import { ShareKit } from "@/components/ShareKit";
import { guideBySlug, guides } from "@/content/editorial";
import { relatedGuidesFor } from "@/lib/related-selection";
import { qualificationBundleForSlug } from "@/lib/qualification-bundles";
import searchTitles from "@/content/guide-search-titles.json"; // 検索結果に出す題名。実際に検索される言葉で書く（画面の見出しはそのまま。2026-12-31）
import sourceRegistry from "@/content/source-registry.json";
import { absoluteUrl, articleOgUrl, metaDescription, seoTitle } from "@/lib/site";
import "@/components/article-cover.css";

export const dynamicParams = false;
export function generateStaticParams() { return guides.map((guide) => ({ slug: guide.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> { const { slug } = await params; const guide = guideBySlug(slug); if (!guide) return {}; const description = metaDescription(`${guide.summary}${guide.answer}${guide.sections[0]?.paragraphs[0] ?? ""}${guide.sections[1]?.paragraphs[0] ?? ""}${guide.sections[2]?.paragraphs[0] ?? ""}`); const image = articleOgUrl("guide", slug, `${guide.title}|${guide.checkedAt}`); const searchTitle = (searchTitles as Record<string, string>)[slug] ?? guide.title; return { title: seoTitle(searchTitle), description: description, alternates: { canonical: `/guide/${slug}/`, types: { "application/rss+xml": "/feed.xml" } }, openGraph: { title: guide.title, description: description, type: "article", url: absoluteUrl(`/guide/${slug}/`), publishedTime: guide.publishedAt, modifiedTime: guide.checkedAt, images: [{ url: image, width: 1200, height: 675, alt: guide.title }] }, twitter: { card: "summary_large_image", title: guide.title, description: description, images: [image] } }; }

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = guideBySlug(slug);
  if (!guide) notFound();
  const sources = sourceRegistry.filter((source) => guide.sourceIds.includes(source.sourceId));
  const relatedGuides = relatedGuidesFor(slug);
  // 関連ガイドは同じカテゴリを優先し、候補が足りない場合だけ他カテゴリから補う（lib/related-selection）。
  // 他カテゴリが混ざった場合は「同じテーマ」とは言えないため、ニュース側と同じ考え方で見出しを汎用形にする。
  const relatedHeading = relatedGuides.every((g) => g.category === guide.category)
    ? guide.category === "職業の違い" ? "ほかの職業の違いも比べる" : "同じテーマのガイドを読む"
    : "ほかのガイドを読む";
  const relatedArticles = { heading: relatedHeading, links: relatedGuides.map((g) => ({ href: `/guide/${g.slug}/`, title: g.title, meta: `${g.category}・読む・試す目安 約${g.readMinutes}分` })) };
  const url = absoluteUrl(`/guide/${slug}/`);
  const graph = { "@context": "https://schema.org", "@graph": [
    { "@type": "Article", headline: guide.title, description: guide.summary, mainEntityOfPage: url, url, image: { "@type": "ImageObject", url: articleOgUrl("guide", slug, `${guide.title}|${guide.checkedAt}`), width: 1200, height: 675 }, datePublished: guide.publishedAt, dateModified: guide.checkedAt, inLanguage: "ja-JP", author: { "@type": "Organization", name: guide.author, url: absoluteUrl("/operator/") }, editor: { "@type": "Organization", name: guide.editor, url: absoluteUrl("/operator/") }, publisher: { "@id": absoluteUrl("/#organization") }, citation: sources.map((source) => source.url) },
    { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "トップ", item: absoluteUrl("/") }, { "@type": "ListItem", position: 2, name: "ガイド", item: absoluteUrl("/guide/") }, { "@type": "ListItem", position: 3, name: guide.title, item: url }] },
    { "@type": "HowTo", name: guide.title, description: guide.summary, url, inLanguage: "ja-JP", totalTime: `PT${guide.readMinutes}M`, step: guide.sections.map((section, index) => ({ "@type": "HowToStep", position: index + 1, name: section.heading.replace(/^\d+\.\s*/, ""), text: section.paragraphs.join(" "), url: `${url}#${section.id}` })) },
    ...(guide.faq && guide.faq.length > 0 ? [{ "@type": "FAQPage", mainEntity: guide.faq.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })) }] : []),
  ] };
  return <><JsonLd data={graph}/><div className="page-shell editorial-detail">
    <nav className="crumb" aria-label="パンくずリスト"><Link href="/">トップ</Link><span aria-hidden="true">／</span><Link href="/guide/">ガイド</Link><span aria-hidden="true">／</span><span aria-current="page">{guide.category}</span></nav>
    <header className="phead"><p className="phead-eyebrow"><span className="stn lg" aria-hidden="true">CA</span> CA-GUIDE · {guide.category}</p><h1 className="phrase-breaks"><PhraseText text={guide.title} /></h1><p className="phead-lead phrase-breaks"><PhraseChildren>{guide.summary}</PhraseChildren></p><div className="phead-meta"><span><Clock3 aria-hidden="true" />読む・試す目安 {guide.readMinutes}分</span><span><CalendarDays aria-hidden="true" />公開 {guide.publishedAt}</span><span>確認 {guide.checkedAt}</span></div></header>
    <figure className="article-cover"><img src={articleOgUrl("guide", slug, `${guide.title}|${guide.checkedAt}`)} alt={guide.title} width={1200} height={675} /></figure>
    <EditorialArticle {...guide} pathname={`/guide/${slug}/`} sources={sources} networkLinks={guide.networkLinks} relatedArticles={relatedArticles} bundleNav={qualificationBundleForSlug(slug)} guideFaq={guide.faq} estimateLabel="読む・試す目安"/>
    {slug === "nisa-guide" ? <div style={{ display: "flex", justifyContent: "center" }}><StampMark stampId="s2" /></div> : null}
    <BridgeLinks path={`/guide/${slug}/`} />
    <ShareKit title={guide.title} summary={guide.summary} url={url} kind="guide" />
    {/* メルマガはフッターに1つだけ置く（記事末と重複していた。独立監査 2026-11-18 M2） */}
    <AiDeepLinks path={`/guide/${slug}/`} />
  </div></>;
}
