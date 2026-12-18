import type { Metadata } from "next";
import { PhraseChildren } from "@/components/PhraseChildren";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Clock3 } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import { PhraseText } from "@/components/PhraseTitle";
import { AiDeepLinks } from "@/components/AiDeepLinks";
import { PrOffers } from "@/components/PrOffers";
import { guides } from "@/content/editorial";
import { guideTopics, topicForCategory, type GuideTopicId } from "@/lib/guide-topics";
import { absoluteUrl, pageOgUrl } from "@/lib/site";
import { sentencesWithin } from "@/lib/meta-description";
import "../../../employers/employers.css";

export const dynamicParams = false;
export function generateStaticParams() { return guideTopics.map((topic) => ({ key: topic.id })); }

type Guide = (typeof guides)[number];

function topicGuides(key: GuideTopicId): Guide[] {
  return guides.filter((guide) => topicForCategory(guide.category) === key);
}
function latestCheck(list: Guide[]): string {
  return list.map((guide) => guide.checkedAt).sort().at(-1) ?? "";
}
// 説明文が 150 字に届かないときだけ足す文。ページ見出し下（phead-meta）に表示している件数と最新の確認日だけを使う（seo-1205 項目5）。
function topicDescriptionFillers(key: GuideTopicId) {
  const list = topicGuides(key);
  const latest = latestCheck(list);
  return [latest ? `最新の確認日は${latest}です。` : "", `ガイドは${list.length}本です。`];
}

export async function generateMetadata({ params }: { params: Promise<{ key: string }> }): Promise<Metadata> {
  const { key } = await params;
  const topic = guideTopics.find((item) => item.id === key);
  if (!topic) return {};
  const list = topicGuides(topic.id);
  const title = `${topic.label}のガイド`;
  const description = sentencesWithin([
    `${topic.description}。`,
    `このテーマでは、${list.length}本のガイドを公開しています。`,
    "いずれも公式出典を確認し、確認日を表示しています。",
    "各ガイドは、要点、本文、確認に使った出典の順で読めます。",
    "テーマごとにガイドを並べ、知りたいことから順にたどれます。",
    "ガイド一覧では、ほかのテーマのガイドも並べて確認できます。",
  ], 160, topicDescriptionFillers(topic.id));
  const image = pageOgUrl(`guide-topic-${topic.id}`);
  return {
    title,
    description,
    alternates: { canonical: `/guide/topic/${topic.id}/`, types: { "application/rss+xml": "/feed.xml" } },
    openGraph: { title, description, url: absoluteUrl(`/guide/topic/${topic.id}/`), type: "website", siteName: "manapick career", locale: "ja_JP", images: [{ url: image, width: 1200, height: 675, alt: title }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

// 索引ページ（components/GuideExplorer）の GuideCard と同一のクラス構成をサーバー側で描画する。
function freshLevel(checkedAt: string): number {
  const days = Math.max(0, Math.floor((Date.now() - new Date(`${checkedAt}T00:00:00+09:00`).getTime()) / 86400000));
  if (days <= 45) return 3;
  if (days <= 120) return 2;
  return 1;
}

function Freshness({ level, checkedAt }: { level: number; checkedAt: string }) {
  return (
    <span className="freshness" title={`出典の最終確認日 ${checkedAt}`}>
      <span className="freshness-dots" aria-hidden="true">
        {[1, 2, 3].map((n) => (
          <span key={n} className={n <= level ? "dot on" : "dot"} />
        ))}
      </span>
      出典確認 {checkedAt}
    </span>
  );
}

function GuideTopicCard({ guide }: { guide: Guide }) {
  return (
    <Link className="article-card" href={`/guide/${guide.slug}/`}>
      <span className="article-card-media">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/card/guide/${guide.slug}.png`} alt="" loading="lazy" width={800} height={420} />
      </span>
      <span className="article-card-body">
        <span className="article-card-tag">{guide.category}</span>
        <h3 className="phrase-breaks">
          <PhraseText text={guide.title} />
        </h3>
        <p>{guide.summary}</p>
        <span className="article-card-meta">
          <Freshness level={freshLevel(guide.checkedAt)} checkedAt={guide.checkedAt} />
          <span className="article-card-minutes">
            <Clock3 aria-hidden="true" />
            約{guide.readMinutes}分
          </span>
          <span className="article-card-more">
            読む <ArrowRight aria-hidden="true" />
          </span>
        </span>
      </span>
    </Link>
  );
}

export default async function GuideTopicPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const topic = guideTopics.find((item) => item.id === key);
  if (!topic) notFound();
  const list = topicGuides(topic.id);
  const latest = latestCheck(list);
  const siblings = guideTopics.filter((item) => item.id !== topic.id).map((item) => ({ ...item, count: topicGuides(item.id).length }));
  const url = absoluteUrl(`/guide/topic/${topic.id}/`);
  const lead = `${topic.description}。このテーマでは、${list.slice(0, 3).map((guide) => guide.title).join("・")}など${list.length}本のガイドを公開しています。いずれも公式出典を確認し、確認日を表示しています（最新の確認日は${latest}）。各ガイドは、要点、本文、確認に使った出典の順で読めます。`;
  const graph = { "@context": "https://schema.org", "@graph": [
    { "@type": "CollectionPage", name: `${topic.label}のガイド`, description: topic.description, url, inLanguage: "ja-JP", mainEntity: { "@type": "ItemList", numberOfItems: list.length, itemListElement: list.map((guide, index) => ({ "@type": "ListItem", position: index + 1, name: guide.title, url: absoluteUrl(`/guide/${guide.slug}/`) })) } },
    { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "トップ", item: absoluteUrl("/") }, { "@type": "ListItem", position: 2, name: "ガイド", item: absoluteUrl("/guide/") }, { "@type": "ListItem", position: 3, name: topic.label, item: url }] },
  ] };

  return <><JsonLd data={graph} /><div className="page-shell">
    <nav className="crumb" aria-label="パンくずリスト"><Link href="/">トップ</Link><span aria-hidden="true">／</span><Link href="/guide/">ガイド</Link><span aria-hidden="true">／</span><span aria-current="page">{topic.label}</span></nav>
    <header className="phead">
      <p className="phead-eyebrow"><span className="stn lg" aria-hidden="true">CA</span> CA-GUIDE · テーマ</p>
      <h1>{topic.label}のガイド</h1>
      <p className="phead-lead phrase-breaks"><PhraseChildren>{lead}</PhraseChildren></p>
      <div className="phead-meta"><span><b>このテーマのガイド</b>{list.length}件</span>{latest ? <span><b>最新の確認日</b>{latest}</span> : null}</div>
    </header>
    <div className="article-grid">{list.map((guide) => <GuideTopicCard key={guide.slug} guide={guide} />)}</div>
    <PrOffers pathname={`/guide/topic/${topic.id}/`} />
    <nav aria-label="他のテーマのガイド" className="employers-siblings">
      <div className="sh"><div><p className="sh-k">TOPICS — テーマ</p><h2 className="phrase-breaks"><PhraseText text="他のテーマのガイド" /></h2></div></div>
      <ul>{siblings.map((item) => <li key={item.id}><Link href={`/guide/topic/${item.id}/`}>{item.label}<small>{item.count}件</small></Link></li>)}</ul>
    </nav>
    <AiDeepLinks path={`/guide/topic/${topic.id}/`} />
    <Link className="text-link" href="/guide/">すべてのガイドを見る</Link>
  </div></>;
}
