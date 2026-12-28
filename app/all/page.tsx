import "./all.css";
import "../employers/employers.css";
import { PrOffers } from "@/components/PrOffers";
import { PhraseChildren } from "@/components/PhraseChildren";
import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { JobCard } from "@/components/JobCard";
import { OccupationCatalog } from "@/components/OccupationCatalog";
import { humanReviewedSlugByOccupation, occupationCatalog, occupationDirectory, occupationCatalogCategories, occupationBriefVersion, publishedOccupationCatalog } from "@/content/catalog";
import { publishedJobs } from "@/content/jobs";
import { absoluteUrl } from "@/lib/site";

import employersData from "@/content/occupation-employers.json";
import companyLinks from "@/content/company-links.json";
import { classificationOccupationCounts, incomeStatistics, incomeMetadata } from '@/lib/occupation-income';
import { ProfessionalEntries } from '@/components/ProfessionalEntries';
import profiles from '@/content/professional-careers.json';
import { PhraseText } from "@/components/PhraseTitle";
import { externalRel } from "@/lib/network-links";
import { AdSlot } from "@/components/AdSlot";
const title = `${occupationCatalog.length}職業の名録｜仕事内容・関連資格・年収の目安と出典`;
const description = `${occupationCatalog.length}職業の仕事内容・入職条件・労働条件・関連資格と年収の目安を、出典つきで検索・閲覧できる名録です。そのうち${publishedOccupationCatalog.length}職業には個別ページ、${publishedJobs.length + profiles.items.length}職業には独自解説があります。名前や分野から検索でき、気になる職業は個別ページで仕事内容と出典を詳しく確認できます。年収の目安は、対応する統計分類がある職業にのみ示しています。`;
const image = absoluteUrl("/og.png");
export const metadata: Metadata = { title, description, alternates: { canonical: "/all/", types: { "application/rss+xml": "/feed.xml" } }, openGraph: { title, description, url: absoluteUrl("/all/"), type: "website", siteName: "manapick career", locale: "ja_JP", images: [{ url: image, width: 1200, height: 675, alt: "manapick career 職業名録" }] }, twitter: { card: "summary_large_image", title, description, images: [image] } };

export default function AllPage() {
  const url = absoluteUrl("/all/");
  const graph = { "@context": "https://schema.org", "@graph": [
    { "@type": "CollectionPage", name: title, description, url, inLanguage: "ja-JP", mainEntity: { "@type": "ItemList", numberOfItems: publishedJobs.length + profiles.items.length, itemListElement: [...publishedJobs,...profiles.items].map((job, index) => ({ "@type": "ListItem", position: index + 1, name: job.name, url: absoluteUrl(`/career/${job.slug}/`) })) } },
    { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "トップ", item: absoluteUrl("/") }, { "@type": "ListItem", position: 2, name: "職業一覧", item: url }] },
  ] };
  return <><JsonLd data={graph}/><div className="page-shell wide occupation-directory">
    <nav className="crumb" aria-label="パンくずリスト"><Link href="/">トップ</Link><span aria-hidden="true">／</span><span aria-current="page">職業一覧</span></nav>
    <header className="phead"><p className="phead-eyebrow"><span className="stn lg" aria-hidden="true">CA</span> CA-LIST · 職業名録</p><h1 className="phrase-breaks"><PhraseText text="職業を、名前と中身から探す" /></h1><p className="phead-lead phrase-breaks"><PhraseChildren>{occupationCatalog.length}職業の説明をこのページで読めます。そのうち{publishedOccupationCatalog.length}職業には個別ページがあり、仕事内容・年収の目安・なり方を出典と確認日つきで読めます。</PhraseChildren></p><div className="phead-meta"><span><b>職業名録</b>{occupationCatalog.length}件</span><span><b>個別ページ</b>{publishedOccupationCatalog.length}件</span><span><b>独自解説</b>{publishedJobs.length + profiles.items.length}件</span></div></header>
    <AdSlot placement="all-index-before-list" />
    <OccupationCatalog incomeStatistics={incomeStatistics} classificationCounts={Object.fromEntries([...classificationOccupationCounts].filter(([, count]) => count >= 2))} occupations={occupationDirectory} categories={occupationCatalogCategories} detailedLinks={{...humanReviewedSlugByOccupation,...Object.fromEntries(profiles.items.map(item=>[item.name,item.slug]))}} briefVersion={occupationBriefVersion} employersById={Object.fromEntries(employersData.items.map(item => [item.catalogId, item.employers.map(employer => employer.name)]))} publishedIds={publishedOccupationCatalog.map(item => item.catalogId)} companyUrlByName={Object.fromEntries(Object.entries(companyLinks.links as unknown as Record<string, { url: string }>).map(([name, company]) => [name, company.url]))} />
    <section aria-label="個別ページ公開中の職業" className="published-occupation-index"><div className="sh"><div><p className="sh-k">INDEX — 個別ページ</p><h2 className="phrase-breaks"><PhraseText text={`個別ページ公開中の職業（${publishedOccupationCatalog.length}件）`} /></h2><p>仕事内容・年収の目安・なり方・企業例を、出典と確認日つきの専用ページで読める職業です。分野ごとに開いて選べます。</p></div></div>{occupationCatalogCategories.map(category => { const items = publishedOccupationCatalog.filter(item => item.categoryKey === category.key); return items.length ? <details key={category.key} className="published-occupation-group"><summary>{category.label}（{items.length}件）</summary><ul>{items.map(item => <li key={item.catalogId}><Link href={`/occupation/${item.catalogId}/`}>{item.name}</Link></li>)}</ul></details> : null; })}</section>
    {/* rev-1204：一覧の節の切れ目（カード格子の外）に追加の候補。間隔・最初の画面・リンクの近さを満たすときだけ残す（lib/ad-guard.ts） */}
    <AdSlot slot="1438236565" fold guard placement="all-before-professional" />
    <ProfessionalEntries/>
    <AdSlot slot="1438236565" fold guard placement="all-before-income-method" />
    <section id="income-scope" className="income-method-panel"><h2 className="phrase-breaks"><PhraseText text="556職業の年収：何を比較している？" /></h2><p>544職業は公式対応表から2025年の賃金統計へ対応付けています。12職業は対応分類がなく「対応する年収統計なし」と表示します。職業ごとの個別集計とは限らず、同じ分類に属する仕事には同じ値が表示されます。</p><h3 id="income-method" className="income-method-anchor">計算方法と出典</h3><p>平均年収換算＝6月の「きまって支給する現金給与額」×12＋「年間賞与その他特別給与額」。一覧の金額は小数第1位の万円へ四捨五入しています。</p>{incomeMetadata.limitations.map(text=><p key={text}>{text}</p>)}<p>{incomeMetadata.annualMedian.reason}</p><ul>{incomeMetadata.sources.map(source=><li key={source.id}><a href={source.url} target="_blank" rel={externalRel(source.url)}>{source.title}</a></li>)}</ul></section>
    <AdSlot slot="1438236565" fold guard placement="all-before-reviewed" />
    <section className="reviewed-jobs" aria-labelledby="reviewed-title"><div className="sh"><div><p className="sh-k">DOSSIERS — 職業解説</p><h2 id="reviewed-title" className="phrase-breaks"><PhraseText text="公開中の職業解説" /></h2><p>年収順・将来性順では並べません。仕事内容、必要スキル、入口、注意点を比較できます。</p></div></div><div className="job-grid">{publishedJobs.map((job) => <JobCard key={job.slug} job={job} />)}</div></section>
    {/* 分野別ページへの入口（2026-12-28）。部品は分野別ページの「他の分野の職業一覧」と同じ */}
    <nav aria-label="分野別の職業一覧" className="employers-siblings">
      <div className="sh"><div><p className="sh-k">FIELDS — 分野</p><h2 className="phrase-breaks"><PhraseText text="分野別の職業一覧" /></h2></div></div>
      <ul>{occupationCatalogCategories.map((item) => <li key={item.key}><Link href={`/fields/${item.key}/`}>{item.label}<small>個別ページ{publishedOccupationCatalog.filter((o) => o.categoryKey === item.key).length}職業</small></Link></li>)}</ul>
    </nav>
    <PrOffers pathname="/all/" />
  </div></>;
}
