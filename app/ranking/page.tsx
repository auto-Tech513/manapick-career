import type { Metadata } from "next";
import { PrOffers } from "@/components/PrOffers";
import { PhraseChildren } from "@/components/PhraseChildren";
import { JsonLd } from "@/components/JsonLd";
import { PopularityRanking } from "@/components/PopularityRanking";
import { IncomeRanking, type IncomeRankEntry, type IncomeRankGroup } from "@/components/IncomeRanking";
import { ExtraRankings, type ExtraRanking } from "@/components/ExtraRankings";
import { TransferCards } from "@/components/TransferCards";
import Link from "next/link";
import { popularityMethod, popularityRanking } from "@/content/popularity-ranking";
import catalog from "@/content/job-catalog.json";
import incomeData from "@/content/occupation-income.json";
import { formatManYen1dp, incomeOccupationByCatalogId, incomeStatisticByCode } from "@/lib/occupation-income";
import { absoluteUrl, siteOpenGraph } from "@/lib/site";
import { incomeLists } from "@/lib/income-lists";
import "./ranking.css";
import { PhraseText } from "@/components/PhraseTitle";
import { BreadcrumbJsonLd } from "@/components/BreadcrumbJsonLd";

export const metadata: Metadata = { title: "人気職業アクセスランキング・年収ランキング", description: "厚生労働省job tagのアクセス履歴に基づく人気職業ランキングと、賃金構造基本統計調査2025年の統計分類で見る年収・ボーナス・平均年齢・働く人数のランキング。ジャンル絞り込み付き。各ランキングには、数字が示す範囲と示さないことも注記しています。ジャンルで絞ると、分野ごとの上位10件も確認できます。", alternates: { canonical: "/ranking/", types: { "application/rss+xml": "/feed.xml" } }, openGraph: siteOpenGraph("/ranking/") };

function incomeEntries(): IncomeRankEntry[] {
  const entries: IncomeRankEntry[] = [];
  for (const occupation of catalog.occupations) {
    const linked = incomeOccupationByCatalogId.get(occupation.catalogId);
    if (!linked || linked.status !== "available" || !linked.classificationCode) continue;
    const statistic = incomeStatisticByCode.get(linked.classificationCode);
    if (!statistic) continue;
    entries.push({ catalogId: occupation.catalogId, name: occupation.name, annualizedMeanYen: statistic.annualizedMeanYen, classificationName: statistic.classificationName });
  }
  return entries.sort((a, b) => b.annualizedMeanYen - a.annualizedMeanYen || a.name.localeCompare(b.name, "ja"));
}

function takeWithTies(entries: IncomeRankEntry[], limit: number): IncomeRankEntry[] {
  if (entries.length <= limit) return entries;
  const cutValue = entries[limit - 1].annualizedMeanYen;
  let end = limit;
  while (end < entries.length && entries[end].annualizedMeanYen === cutValue) end += 1;
  return entries.slice(0, end);
}

function groupByCategory(all: IncomeRankEntry[], limit: number): IncomeRankGroup[] {
  const byCategory = new Map<string, IncomeRankEntry[]>();
  const catalogById = new Map(catalog.occupations.map(item => [item.catalogId, item]));
  for (const entry of all) {
    const key = catalogById.get(entry.catalogId)?.categoryKey;
    if (!key) continue;
    const list = byCategory.get(key) ?? [];
    list.push(entry);
    byCategory.set(key, list);
  }
  return catalog.categories
    .map(category => ({ key: category.key, label: category.label, entries: takeWithTies(byCategory.get(category.key) ?? [], limit) }))
    .filter(group => group.entries.length > 0);
}

type ClassificationRow = {
  classificationName: string;
  bonusYen: number;
  share: number;
  meanAge: number;
  workers: number;
  annualizedMeanYen: number;
  occupationNames: string[];
};

function classificationRows(): ClassificationRow[] {
  const namesByCode = new Map<string, Array<{ record: number; name: string }>>();
  for (const occupation of incomeData.occupations) {
    if (occupation.status !== "available" || !occupation.classificationCode) continue;
    const list = namesByCode.get(occupation.classificationCode) ?? [];
    list.push({ record: Number(occupation.recordNumber), name: occupation.name });
    namesByCode.set(occupation.classificationCode, list);
  }
  const rows: ClassificationRow[] = [];
  for (const statistic of incomeData.statistics) {
    const bonusYen = Number(statistic.annualBonusThousandYen) * 1000;
    if (!Number.isFinite(bonusYen) || !statistic.annualizedMeanYen) continue;
    const names = (namesByCode.get(statistic.classificationCode) ?? []).sort((a, b) => a.record - b.record).map(item => item.name);
    rows.push({
      classificationName: statistic.classificationName,
      bonusYen,
      share: bonusYen / statistic.annualizedMeanYen,
      meanAge: statistic.meanAge,
      workers: statistic.estimatedWorkers,
      annualizedMeanYen: statistic.annualizedMeanYen,
      occupationNames: names,
    });
  }
  return rows;
}

function extraRankings(): ExtraRanking[] {
  const rows = classificationRows();
  const toEntries = (sorted: ClassificationRow[], value: (row: ClassificationRow) => string) => sorted.slice(0, 10).map(row => ({
    classificationName: row.classificationName,
    value: value(row),
    examples: row.occupationNames.slice(0, 3),
    occupationCount: row.occupationNames.length,
  }));
  const byName = (a: ClassificationRow, b: ClassificationRow) => a.classificationName.localeCompare(b.classificationName, "ja");
  return [
    { id: "bonus", title: "ボーナスが多いランキング", note: "年間賞与その他特別給与額の分類平均です。賞与は業績や制度で変わり、支給されない職場もあります。", entries: toEntries([...rows].sort((a, b) => b.bonusYen - a.bonusYen || b.annualizedMeanYen - a.annualizedMeanYen || byName(a, b)), (row) => `${formatManYen1dp(row.bonusYen)}万円`) },
    { id: "bonus-share", title: "ボーナス割合が高いランキング", note: "平均年収換算のうち賞与が占める割合です。割合が高いほど、収入が賞与の変動に左右されます。", entries: toEntries([...rows].sort((a, b) => b.share - a.share || b.bonusYen - a.bonusYen || byName(a, b)), (row) => `${(row.share * 100).toFixed(1)}%`) },
    { id: "young", title: "若手が多いランキング（平均年齢が低い順）", note: "その分類で働く人の平均年齢です。若い人が多いことと、未経験で入りやすいことは別です。", entries: toEntries([...rows].sort((a, b) => a.meanAge - b.meanAge || b.workers - a.workers || byName(a, b)), (row) => `平均${row.meanAge.toFixed(1)}歳`) },
    { id: "veteran", title: "ベテランが多いランキング（平均年齢が高い順）", note: "その分類で働く人の平均年齢です。平均年齢は、勤続年数の長さそのものではありません。", entries: toEntries([...rows].sort((a, b) => b.meanAge - a.meanAge || b.workers - a.workers || byName(a, b)), (row) => `平均${row.meanAge.toFixed(1)}歳`) },
    { id: "workers", title: "働いている人が多いランキング", note: "その分類で働く人の推計人数です。求人数や採用のしやすさを示す数字ではありません。", entries: toEntries([...rows].sort((a, b) => b.workers - a.workers || byName(a, b)), (row) => `約${Math.round(row.workers / 10000).toLocaleString("ja-JP")}万人`) },
  ];
}

export default function RankingPage() {
  const all = incomeEntries();
  const overall = takeWithTies(all, 10);
  const groups = groupByCategory(all, 5);
  const genreTopLists = groupByCategory(all, 10);
  return <div className="page-shell ranking-page">
    <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", name: "人気職業アクセスランキング", numberOfItems: popularityRanking.length, itemListElement: popularityRanking.map((item) => ({ "@type": "ListItem", position: item.rank, name: item.name, url: item.careerSlug ? absoluteUrl(`/career/${item.careerSlug}/`) : absoluteUrl("/all/") })) }} />
    <BreadcrumbJsonLd trail={[{ name: "トップ", path: "/" }, { name: "ランキング", path: "/ranking/" }]} /><nav className="crumb" aria-label="パンくずリスト"><Link href="/">トップ</Link><span aria-hidden="true">／</span><span aria-current="page">ランキング</span></nav>
    <header className="phead"><p className="phead-eyebrow"><span className="stn lg" aria-hidden="true">CA</span> CA-RANK · ランキング</p><h1 className="phrase-breaks"><PhraseText text="人気職業アクセスランキング" /></h1><p className="phead-lead phrase-breaks"><PhraseChildren>人気の順序はjob tagのアクセス履歴だけを使います。manapickの動画・AI・資格表示は、次に確認できる情報の有無であり、順位には一切加えていません。</PhraseChildren></p><div className="phead-meta"><span><b>根拠</b>公式アクセス履歴 × manapick連携</span></div></header>
    <nav className="ranking-anchor-nav" aria-label="ランキング内メニュー">
      <a href="#popularity">人気ランキング</a>
      <a href="#income">年収ランキング</a>
      <a href="#extra">ボーナス・年齢・人数ランキング</a>
      <a href="#lists">条件で職業を探す</a>
    </nav>
    <details className="ranking-method-fold"><summary><span>順位の根拠と、示さないこと</span><small>最終確認 {popularityMethod.checkedAt}</small></summary><div className="ranking-method"><div><strong>順位の根拠</strong><p>{popularityMethod.description}</p></div><div><strong>この順位が示さないこと</strong><p>{popularityMethod.limitation}</p></div><a href={popularityMethod.sourceUrl} target="_blank" rel="noopener noreferrer">公式ランキングを確認 <ArrowUpRightIcon /></a></div></details>
    <section id="popularity" aria-labelledby="popularity-title">
      <header className="sh"><div><p className="sh-k">POPULAR — job tag アクセス履歴</p><h2 id="popularity-title" className="phrase-breaks"><PhraseText text="人気ランキング" /></h2></div></header>
      <PopularityRanking entries={popularityRanking} filterable />
    </section>
    <IncomeRanking overall={overall} groups={groups} genreTopLists={genreTopLists} />
    <ExtraRankings rankings={extraRankings()} />
    <section id="lists" aria-labelledby="lists-title">
      <header className="sh"><div><h2 id="lists-title" className="phrase-breaks"><PhraseText text="条件で職業を探す" /></h2></div></header>
      <nav className="ranking-anchor-nav" aria-label="条件で職業を探す">{incomeLists.map((item) => <Link key={item.slug} href={`/ranking/${item.slug}/`}>{item.title}</Link>)}</nav>
    </section>
    <section className="transfer-sec" aria-label="ほかの駅へ">
      <div className="sh"><div><p className="sh-k">TRANSFER — 乗り換え</p><h2 className="phrase-breaks"><PhraseText text="ほかの駅へ進む" /></h2></div></div>
      <TransferCards cards={[
        { siteId: "license", title: "ITパスポート", description: "仕事につながる資格", href: "https://license.manapick.app/license/it-passport/" },
        { siteId: "manapick", title: "資格の学び方ガイド", description: "無料動画で学ぶ", href: "https://manapick.app/guide/certification/" },
        { siteId: "ai", title: "ChatGPT", description: "仕事で使うAI", href: "https://ai.manapick.app/tool/chatgpt/" },
        { siteId: "company", title: "上場企業ランキング", description: "業界の企業を読む", href: "https://company.manapick.app/ranking/" },
      ]} />
    </section>
    <PrOffers pathname="/ranking/" />
  </div>;
}

function ArrowUpRightIcon() { return <span aria-hidden="true">↗</span>; }
