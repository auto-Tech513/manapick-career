import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BreadcrumbJsonLd } from "@/components/BreadcrumbJsonLd";
import { JsonLd } from "@/components/JsonLd";
import { PhraseChildren } from "@/components/PhraseChildren";
import { PhraseText } from "@/components/PhraseTitle";
import { incomeListBySlug, incomeListMeta, incomeLists, type ListRow } from "@/lib/income-lists";
import { publishedOccupationCatalog } from "@/content/catalog";
import { absoluteUrl, siteOpenGraph } from "@/lib/site";
import "../ranking.css";
import "./list.css";

const publishedOccupationIds = new Set(publishedOccupationCatalog.map((item) => String(item.catalogId)));

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return incomeLists.map((item) => ({ slug: item.slug })); }

const label = (row: ListRow) => row.occupations.length ? row.occupations.slice(0, 2).map((item) => item.name).join("、") : row.name;
function answer(rows: ListRow[], count: string) {
  const top = rows.slice(0, 3).map((row, index) => `${index + 1}位は${row.name}（${row.value}）`).join("、");
  return `${count}${top}です。`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const list = incomeListBySlug.get(slug);
  if (!list) return {};
  const rows = list.pick();
  const title = `${list.title}【${incomeListMeta.surveyYear}年の国の統計】`;
  const description = `${list.lead}${answer(rows, "")}厚生労働省の賃金構造基本統計調査（${incomeListMeta.surveyYear}年）をもとに${rows.length}職種を掲載し、対応する職業名も確認できます。`;
  return { title, description, alternates: { canonical: `/ranking/${slug}/` }, openGraph: { ...siteOpenGraph(`/ranking/${slug}/`), title, description } };
}

function Names({ row }: { row: ListRow }) {
  if (!row.occupations.length) return null;
  return <p className="olist-names">{row.occupations.slice(0, 8).map((item, index) => <span key={item.id}>{index ? "、" : ""}{publishedOccupationIds.has(item.id) ? <Link href={`/occupation/${item.id}/`}>{item.name}</Link> : item.name}</span>)}{row.occupations.length > 8 ? ` ほか${row.occupations.length - 8}職業` : ""}</p>;
}

function Rows({ rows, from, max }: { rows: ListRow[]; from: number; max: number }) {
  return <ol className="olist" start={from}>{rows.map((row, index) => <li key={row.code}>
    <span className="olist-rank">{from + index}</span>
    <div className="olist-body"><strong className="phrase-breaks"><PhraseText text={row.name} /></strong><Names row={row} /><span className="olist-bar" aria-hidden="true"><i style={{ width: `${Math.max(4, Math.round((row.bar / max) * 100))}%` }} /></span></div>
    <div className="olist-value"><b>{row.value}</b><small>{row.sub}</small></div>
  </li>)}</ol>;
}

export default async function IncomeListPage({ params }: Props) {
  const { slug } = await params;
  const list = incomeListBySlug.get(slug);
  if (!list) notFound();
  const rows = list.pick();
  const max = Math.max(...rows.map((row) => row.bar));
  const occupations = rows.reduce((sum, row) => sum + row.occupations.length, 0);
  const source = incomeListMeta.source;
  return <div className="page-shell ranking-page">
    <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", name: list.title, url: absoluteUrl(`/ranking/${slug}/`), numberOfItems: rows.length, itemListElement: rows.map((row, index) => ({ "@type": "ListItem", position: index + 1, name: label(row) })) }} />
    <BreadcrumbJsonLd trail={[{ name: "トップ", path: "/" }, { name: "ランキング", path: "/ranking/" }, { name: list.title, path: `/ranking/${slug}/` }]} />
    <nav className="crumb" aria-label="パンくずリスト"><Link href="/">トップ</Link><span aria-hidden="true">／</span><Link href="/ranking/">ランキング</Link><span aria-hidden="true">／</span><span aria-current="page">{list.title}</span></nav>
    <header className="phead"><p className="phead-eyebrow"><span className="stn lg" aria-hidden="true">CA</span> ランキング</p><h1 className="phrase-breaks"><PhraseText text={list.title} /></h1><p className="phead-lead phrase-breaks"><PhraseChildren>{`${list.lead}${answer(rows, "")}`}</PhraseChildren></p><div className="phead-meta"><span><b>掲載</b>{rows.length}職種{occupations ? `・${occupations}職業` : ""}</span><span><b>統計</b>賃金構造基本統計調査 {incomeListMeta.surveyYear}年</span></div></header>
    <section aria-labelledby="olist-title">
      <header className="sh"><div><h2 id="olist-title" className="phrase-breaks"><PhraseText text={`${list.heading}（${list.metric}の順）`} /></h2></div></header>
      <Rows rows={rows.slice(0, 10)} from={1} max={max} />
      {rows.length > 10 ? <details className="olist-more"><summary>11位〜{rows.length}位を見る</summary><Rows rows={rows.slice(10)} from={11} max={max} /></details> : null}
    </section>
    <details className="ranking-method-fold"><summary><span>この数字の見方と、示さないこと</span></summary><div className="ranking-method"><div><strong>見方</strong><p>{list.note}</p></div><div><strong>計算と対象</strong><p>{incomeListMeta.formula}。対象は{incomeListMeta.population}です。</p></div><a href={source.url} target="_blank" rel="noopener noreferrer">{source.title}（e-Stat） <span aria-hidden="true">↗</span></a></div></details>
    <section aria-labelledby="olist-others">
      <header className="sh"><div><h2 id="olist-others" className="phrase-breaks"><PhraseText text="ほかの条件で見る" /></h2></div></header>
      <nav className="ranking-anchor-nav" aria-label="ほかの一覧">{incomeLists.filter((item) => item.slug !== slug).map((item) => <Link key={item.slug} href={`/ranking/${item.slug}/`}>{item.title}</Link>)}<Link href="/tools/net-income/">手取りを計算する</Link></nav>
    </section>
  </div>;
}
