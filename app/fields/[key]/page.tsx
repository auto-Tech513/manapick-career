import { FieldPay } from "@/components/PayMap";
import type { Metadata } from "next";
import { ShareKit } from "@/components/ShareKit";
import { PhraseChildren } from "@/components/PhraseChildren";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import { AiDeepLinks } from "@/components/AiDeepLinks";
import { PrOffers } from "@/components/PrOffers";
import { occupationCatalog, occupationCatalogCategories, publishedOccupationCatalog } from "@/content/catalog";
import { employerCategories } from "@/lib/employers";
import { absoluteUrl } from "@/lib/site";
import { sentencesWithin } from "@/lib/meta-description";
import { PhraseText } from "@/components/PhraseTitle";
import "../../employers/employers.css";

export const dynamicParams = false;
export function generateStaticParams() { return occupationCatalogCategories.map((category) => ({ key: category.key })); }

type FieldData = {
  category: (typeof occupationCatalogCategories)[number];
  all: typeof occupationCatalog;
  published: typeof publishedOccupationCatalog;
  employerCount: number;
};

function fieldData(key: string): FieldData | null {
  const category = occupationCatalogCategories.find((item) => item.key === key);
  if (!category) return null;
  return {
    category,
    all: occupationCatalog.filter((item) => item.categoryKey === key),
    published: publishedOccupationCatalog.filter((item) => item.categoryKey === key),
    employerCount: employerCategories.find((item) => item.key === key)?.items.length ?? 0,
  };
}

// リード文は、分類の説明文と名録・個別ページの実件数だけから組み立てる（A-1、2026-12-06）。
function leadSentences(data: FieldData): string[] {
  const { category, all, published } = data;
  const sentences = [
    `${category.description}。`,
    `このページは、職業情報提供サイト（job tag）の職業分類で「${category.label}」に分類される仕事をまとめた分野ページです。`,
  ];
  if (published.length) {
    sentences.push(`職業名録に載る${all.length}職業のうち、${published.length}職業には個別ページがあり、仕事内容・就くには・労働条件を出典つきで読めます。`);
    sentences.push(`${published.slice(0, 3).map((item) => item.name).join("・")}などがこの分野の職業です。`);
    sentences.push("個別ページのない職業も、職業一覧で仕事内容の概要を確認できます。");
  } else {
    sentences.push(`職業名録に載る${all.length}職業は、職業一覧で仕事内容の概要を確認できます。`);
    sentences.push("この分野の職業の個別ページはまだありません。");
    sentences.push("企業・法人・公的機関の例がある職業は、企業例のページにまとめています。");
  }
  return sentences;
}

export async function generateMetadata({ params }: { params: Promise<{ key: string }> }): Promise<Metadata> {
  const { key } = await params;
  const data = fieldData(key);
  if (!data) return {};
  const { category, all, published, employerCount } = data;
  const title = `${category.label}の職業一覧`;
  const description = sentencesWithin([
    `${category.description}。`,
    published.length
      ? `職業名録に載る${all.length}職業のうち、${published.length}職業には個別ページがあり、仕事内容・就くには・労働条件を出典つきで確認できます。`
      : `職業名録に載る${all.length}職業の概要を、職業一覧で確認できます。`,
    employerCount ? `企業・法人・公的機関の例がある職業（${employerCount}職業）も、分野別にまとめています。` : "",
    "他の分野の職業一覧へも、このページから進めます。",
  ], 160, [
    "職業は名前や分野から探せます。",
    "出典は各職業の個別ページに記載しています。",
  ]);
  return {
    title, description,
    alternates: { canonical: `/fields/${key}/`, types: { "application/rss+xml": "/feed.xml" } },
    openGraph: { title: `${title} | manapick career`, description, url: absoluteUrl(`/fields/${key}/`), images: [{ url: absoluteUrl("/og.png"), width: 1200, height: 675 }] },
  };
}

export default async function FieldPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const data = fieldData(key);
  if (!data) notFound();
  const { category, all, published, employerCount } = data;
  const url = absoluteUrl(`/fields/${key}/`);
  const graph = { "@context": "https://schema.org", "@graph": [
    { "@type": "CollectionPage", "@id": `${url}#page`, url, name: `${category.label}の職業一覧`, description: category.description, inLanguage: "ja-JP", isPartOf: { "@id": absoluteUrl("/#website") },
      ...(published.length ? { mainEntity: { "@type": "ItemList", numberOfItems: published.length, itemListElement: published.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.name, url: absoluteUrl(`/occupation/${item.catalogId}/`) })) } } : {}) },
    { "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "トップ", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "職業一覧", item: absoluteUrl("/all/") },
      { "@type": "ListItem", position: 3, name: category.label, item: url },
    ] },
  ] };
  const siblings = occupationCatalogCategories.filter((item) => item.key !== key)
    .map((item) => ({ ...item, publishedCount: publishedOccupationCatalog.filter((o) => o.categoryKey === item.key).length }));
  return <><JsonLd data={graph} /><div className="page-shell">
    <nav className="crumb" aria-label="パンくずリスト"><Link href="/">トップ</Link><span aria-hidden="true">／</span><Link href="/all/">職業一覧</Link><span aria-hidden="true">／</span><span aria-current="page">{category.label}</span></nav>
    <header className="phead"><p className="phead-eyebrow"><span className="stn lg" aria-hidden="true">CA</span> CA-LIST · 職業分類の分野</p>
      <h1 className="phrase-breaks"><PhraseText text={`${category.label}の職業一覧`} /></h1>
      <p className="phead-lead phrase-breaks"><PhraseChildren>{leadSentences(data).join("")}</PhraseChildren></p>
      <div className="phead-meta"><span><b>職業名録</b>{all.length}職業</span><span><b>個別ページ</b>{published.length}職業</span>{employerCount ? <span><b>企業例のある職業</b>{employerCount}職業</span> : null}</div></header>
    <FieldPay label={category.label} items={all.map((item) => ({ catalogId: item.catalogId, name: item.name, published: published.some((p) => p.catalogId === item.catalogId) }))} />
    {published.length ? (
      <section aria-label={`${category.label}の個別ページがある職業`} className="employers-group">
        <div className="sh"><div><p className="sh-k">OCCUPATIONS — 個別ページ</p><h2 className="phrase-breaks"><PhraseText text={`${category.label}の個別ページがある職業`} /><small>{published.length}職業</small></h2></div></div>
        <ul className="employers-list">{published.map((item) => (
          <li key={item.catalogId}>
            <div><h3 className="phrase-breaks"><PhraseText text={item.name} /></h3><p>{item.summary}</p></div>
            <Link href={`/occupation/${item.catalogId}/`}>個別ページを見る <ArrowUpRight aria-hidden="true" /></Link>
          </li>
        ))}</ul>
      </section>
    ) : (
      <section aria-label={`${category.label}の職業`} className="employers-group">
        <div className="sh"><div><p className="sh-k">OCCUPATIONS — 個別ページ</p><h2 className="phrase-breaks"><PhraseText text={`${category.label}の個別ページがある職業`} /><small>0職業</small></h2></div></div>
        <p className="employers-note">この分野の職業の個別ページはまだありません。{all.length}職業の仕事内容の概要は、職業一覧で確認できます。</p>
        <p><Link className="text-link" href="/all/">職業一覧で{category.label}の職業を見る</Link></p>
      </section>
    )}
    <section aria-label={`${category.label}の企業例`} className="employers-group">
      <div className="sh"><div><p className="sh-k">EMPLOYERS — 企業例</p><h2 className="phrase-breaks"><PhraseText text={`${category.label}の企業例がある職業`} /><small>{employerCount}職業</small></h2></div></div>
      <p className="employers-note">この分野では{employerCount}職業について、その仕事を行っている具体的な企業・法人・公的機関を各組織の公式ページで確認し、出典付きで載せています。</p>
      <p><Link className="text-link" href={`/employers/${key}/`}>{category.label}の企業例がある職業を見る</Link></p>
    </section>
    <nav aria-label="他の分野の職業一覧" className="employers-siblings">
      <div className="sh"><div><p className="sh-k">FIELDS — 分野</p><h2 className="phrase-breaks"><PhraseText text="他の分野の職業一覧" /></h2></div></div>
      <ul>{siblings.map((item) => <li key={item.key}><Link href={`/fields/${item.key}/`}>{item.label}<small>個別ページ{item.publishedCount}職業</small></Link></li>)}</ul>
    </nav>
    <PrOffers pathname={`/fields/${key}/`} />
    <ShareKit title={`${category.label}の職業一覧`} summary={category.description} url={url} kind="page" />
    <AiDeepLinks path={`/fields/${key}/`} />
    <p><Link className="text-link" href="/all/"><ArrowLeft aria-hidden="true" /> 職業一覧へ戻る</Link></p>
  </div></>;
}
