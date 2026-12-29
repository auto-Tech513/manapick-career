import type { Metadata } from "next";
import { PhraseChildren } from "@/components/PhraseChildren";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays } from "@/components/LucideIcons";
import { JsonLd } from "@/components/JsonLd";
import { AiDeepLinks } from "@/components/AiDeepLinks";
import { PrOffers } from "@/components/PrOffers";
import { newsModifiedAt, newsNeedsRefresh, publishedNews } from "@/content/editorial";
import { NEWS_TOPIC_KEYS, NEWS_TOPICS, newsTopic, newsTopicByKey, type NewsTopic } from "@/lib/news-topics";
import { absoluteUrl } from "@/lib/site";
import { sentencesWithin } from "@/lib/meta-description";
import { PhraseText } from "@/components/PhraseTitle";
import "../../../article.css";
import "../../../employers/employers.css";

export const dynamicParams = false;
export function generateStaticParams() { return NEWS_TOPICS.map((topic) => ({ key: NEWS_TOPIC_KEYS[topic] })); }

// 分類の説明は、lib/news-topics.ts の振り分け規則（TOPIC_BY_KIND）が対象にする資料の範囲だけを言葉にしたもの。
const TOPIC_DESCRIPTIONS: Record<NewsTopic, string> = {
  "雇用・求人": "雇用統計や採用動向など、雇用と求人に関する公表資料を読み解く記事を集めた分類です",
  "賃金・物価": "賃金や労働時間、家計や物価に関する統計の公表資料を読み解く記事を集めた分類です",
  "働き方・制度": "働き方や労働安全、両立支援や雇用の制度に関する公表資料を読み解く記事を集めた分類です",
  "学び直し・資格": "人材育成やキャリア形成、医療系の資格に関する公表資料を読み解く記事を集めた分類です",
  "AI・デジタル": "AIやDX、デジタル人材に関する公表資料を読み解く記事を集めた分類です",
  "新卒・就職": "新卒採用や教育と採用に関する公表資料を読み解く記事を集めた分類です",
  "白書・産業動向": "白書や産業に関する統計の公表資料を読み解く記事を集めた分類です",
};

type TopicData = {
  topic: NewsTopic;
  items: typeof publishedNews;
  latestPublishedAt: string;
  latestModifiedAt: string;
};

function topicData(key: string): TopicData | null {
  const topic = newsTopicByKey(key);
  if (!topic) return null;
  const items = publishedNews.filter((item) => newsTopic(item) === topic);
  return {
    topic,
    items,
    latestPublishedAt: items.reduce((latest, item) => (item.publishedAt > latest ? item.publishedAt : latest), ""),
    latestModifiedAt: items.reduce((latest, item) => (newsModifiedAt(item) > latest ? newsModifiedAt(item) : latest), ""),
  };
}

// リード文は、分類の説明と、その分類の記事の実件数・最新日・記事名だけから組み立てる（A-1、2026-12-06）。
function leadSentences(data: TopicData): string[] {
  const { topic, items, latestPublishedAt } = data;
  const sentences = [
    `${TOPIC_DESCRIPTIONS[topic]}。`,
    `この分類には${items.length}件の記事があり、公開日の新しい順に並べています。`,
  ];
  if (items.length) {
    sentences.push(`最新の記事は${latestPublishedAt}公開の「${items[0].title}」です。`);
    sentences.push(`${items.slice(0, 3).map((item) => `「${item.title}」`).join("・")}などを掲載しています。`);
  }
  sentences.push("各記事では、一次資料の数字が示すことと示さないことを分けて解説し、出典と記録日を表示しています。");
  return sentences;
}

export async function generateMetadata({ params }: { params: Promise<{ key: string }> }): Promise<Metadata> {
  const { key } = await params;
  const data = topicData(key);
  if (!data) return {};
  const { topic, items, latestPublishedAt } = data;
  const title = `${topic}のニュース`;
  const description = sentencesWithin([
    `${TOPIC_DESCRIPTIONS[topic]}。`,
    `この分類には${items.length}件の記事があり、公開日の新しい順に並べています。`,
    items.length ? `最新の記事は${latestPublishedAt}公開の「${items[0].title}」です。` : "",
    "各記事では、一次資料の数字が示すことと示さないことを分けて解説し、出典と記録日を表示しています。",
  ], 160, [
    "新しい順に並べています。",
    "出典は各記事に記載。",
    "ニュース一覧では、ほかの分類の記事も確認できます。",
    "出典は各記事のページに記載しています。",
  ]);
  return {
    title, description,
    alternates: { canonical: `/news/topic/${key}/`, types: { "application/rss+xml": "/feed.xml" } },
    openGraph: { title: `${title} | manapick career`, description, url: absoluteUrl(`/news/topic/${key}/`), images: [{ url: absoluteUrl("/og.png"), width: 1200, height: 675 }] },
  };
}

export default async function NewsTopicPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const data = topicData(key);
  if (!data) notFound();
  const { topic, items, latestPublishedAt, latestModifiedAt } = data;
  const url = absoluteUrl(`/news/topic/${key}/`);
  const graph = { "@context": "https://schema.org", "@graph": [
    { "@type": "CollectionPage", "@id": `${url}#page`, url, name: `${topic}のニュース`, description: TOPIC_DESCRIPTIONS[topic], inLanguage: "ja-JP", isPartOf: { "@id": absoluteUrl("/#website") },
      ...(items.length ? { mainEntity: { "@type": "ItemList", numberOfItems: items.length, itemListElement: items.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.title, url: absoluteUrl(`/news/${item.slug}/`) })) } } : {}) },
    { "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "トップ", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "ニュース", item: absoluteUrl("/news/") },
      { "@type": "ListItem", position: 3, name: topic, item: url },
    ] },
  ] };
  const siblings = NEWS_TOPICS.filter((item) => item !== topic)
    .map((item) => ({ topic: item, key: NEWS_TOPIC_KEYS[item], count: publishedNews.filter((news) => newsTopic(news) === item).length }));
  return <><JsonLd data={graph} /><div className="page-shell editorial-index news-topic-page">
    <nav className="crumb" aria-label="パンくずリスト"><Link href="/">トップ</Link><span aria-hidden="true">／</span><Link href="/news/">ニュース</Link><span aria-hidden="true">／</span><span aria-current="page">{topic}</span></nav>
    <header className="phead"><p className="phead-eyebrow"><span className="stn lg" aria-hidden="true">CA</span> CA-NEWS · ニュースの分類</p>
      <h1 className="phrase-breaks"><PhraseText text={`${topic}のニュース`} /></h1>
      <p className="phead-lead phrase-breaks"><PhraseChildren>{leadSentences(data).join("")}</PhraseChildren></p>
      <div className="phead-meta"><span><b>この分類の記事</b>{items.length}件</span>{latestPublishedAt ? <span><b>最新の公開日</b>{latestPublishedAt}</span> : null}{latestModifiedAt ? <span><b>掲載データの最終記録日</b>{latestModifiedAt}</span> : null}</div></header>
    <section aria-label={`${topic}の記事一覧`} className="article-explorer">
      <div className="article-grid">{items.map((item) => (
        <Link key={item.slug} className="article-card" href={`/news/${item.slug}/`}>
          <span className="article-card-media">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/card/news/${item.slug}.webp`} alt={item.title} loading="lazy" width={800} height={420} />
          </span>
          <span className="article-card-body">
            <span className="article-card-tag">{topic}</span>
            {newsNeedsRefresh(item) ? <span className="archive-badge">過去資料・更新確認期限超過</span> : null}
            <h3 className="phrase-breaks"><PhraseText text={item.title} /></h3>
            <p>{item.summary}</p>
            <span className="article-card-meta">
              <span className="article-card-dates"><CalendarDays aria-hidden="true" />掲載 {item.publishedAt}{item.sourcePublishedAt && item.sourcePublishedAt !== item.publishedAt ? `（${Number(item.sourcePublishedAt.slice(5, 7))}/${Number(item.sourcePublishedAt.slice(8, 10))}公表）` : ""}</span>
              <span className="article-card-more">全文を読む <ArrowRight aria-hidden="true" /></span>
            </span>
          </span>
        </Link>
      ))}</div>
    </section>
    <PrOffers pathname={`/news/topic/${key}/`} />
    <nav aria-label="他の分類のニュース" className="employers-siblings">
      <div className="sh"><div><p className="sh-k">TOPICS — 分類</p><h2 className="phrase-breaks"><PhraseText text="他の分類のニュース" /></h2></div></div>
      <ul>{siblings.map((item) => <li key={item.key}><Link href={`/news/topic/${item.key}/`}>{item.topic}<small>{item.count}件</small></Link></li>)}</ul>
    </nav>
    <AiDeepLinks path={`/news/topic/${key}/`} />
    <p><Link className="text-link" href="/news/"><ArrowLeft aria-hidden="true" /> ニュース一覧へ戻る</Link></p>
  </div></>;
}
