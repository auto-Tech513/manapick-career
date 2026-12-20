import type { Metadata } from "next";
import { PrOffers } from "@/components/PrOffers";
import { PhraseChildren } from "@/components/PhraseChildren";
import Link from "next/link";
import { ArrowRight, BarChart3, BookOpenCheck, Building2, CircleAlert, Database, SearchCheck } from "@/components/LucideIcons";
import { JsonLd } from "@/components/JsonLd";
import { PhraseText } from "@/components/PhraseTitle";
import { newsItems } from "@/content/editorial";
import { researchSelectedNewsSlugs } from "@/content/research-selection";
import { absoluteUrl } from "@/lib/site";
import { newsTopic } from "@/lib/news-topics";
import { BreadcrumbJsonLd } from "@/components/BreadcrumbJsonLd";
import { publishedDataArticles } from "@/lib/data-room";

export const metadata: Metadata = {
  title: "その数字、元の資料ではどう書いてある？雇用・賃金の一次資料の読み方",
  description: "雇用、賃金、学び、AI・DXの一次資料を、示すこと・示さないこと・次に確認することへ分けて読むためのデータ案内です。資料ごとに、対象範囲と確認日もあわせて示します。資料はテーマごとに整理し、新しい一次資料を確認するたびに追加します。数字をそのまま引用せず、対象範囲と時点をそろえて読むための注意も示します。",
  alternates: { canonical: "/research/", types: { "application/rss+xml": "/feed.xml" } },
  openGraph: { title: "その数字、元の資料ではどう書いてある？雇用・賃金の一次資料の読み方 | manapick career", description: "労働市場の数字を、職業順位や転職成功率へ変換せずに読む。", url: absoluteUrl("/research/"), images: [{ url: absoluteUrl("/og.png"), width: 1200, height: 675 }] },
};

const selectedSlugs = researchSelectedNewsSlugs;
const method = [
  { icon: Database, title: "示すこと", copy: "誰を、いつ、どの方法で調べた数字か。分子・分母、調査対象、単位を一次資料で確認します。" },
  { icon: CircleAlert, title: "示さないこと", copy: "個人の適性、採用可能性、将来年収、特定企業の働きやすさへ置き換えられない範囲を明記します。" },
  { icon: SearchCheck, title: "次に確認すること", copy: "職種、地域、雇用形態、仕事内容、応募条件へ絞り、行動できる一つの確認へつなげます。" },
];

export default function ResearchPage() {
  const picked = selectedSlugs.map((slug) => newsItems.find((item) => item.slug === slug)).filter((item): item is NonNullable<typeof item> => Boolean(item));
  // データ室の記事（/data/{slug}/）も同じ入口の一覧に並べる。どこからもリンクされていなかったため（seo-1205 項目6、2026-12-05）。
  const dataArticles = publishedDataArticles;
  const hasPublishedBriefings = picked.length + dataArticles.length > 0;
  const graph = { "@context": "https://schema.org", "@graph": [
    { "@type": "CollectionPage", "@id": absoluteUrl("/research/#page"), url: absoluteUrl("/research/"), name: "その数字、元の資料ではどう書いてある？雇用・賃金の一次資料の読み方", description: metadata.description, inLanguage: "ja-JP", isPartOf: { "@id": absoluteUrl("/#website") } },
    ...(hasPublishedBriefings ? [{ "@type": "ItemList", itemListElement: [...picked.map((item) => ({ name: item.title, url: absoluteUrl(`/news/${item.slug}/`) })), ...dataArticles.map((article) => ({ name: article.title, url: absoluteUrl(`/data/${article.slug}/`) }))].map((entry, index) => ({ "@type": "ListItem", position: index + 1, ...entry })) }] : []),
  ] };
  return <><JsonLd data={graph} /><div className="page-shell research-page">
    <BreadcrumbJsonLd trail={[{ name: "トップ", path: "/" }, { name: "データ室", path: "/research/" }]} /><nav className="crumb" aria-label="パンくずリスト"><Link href="/">トップ</Link><span aria-hidden="true">／</span><span aria-current="page">データ室</span></nav>
    <header className="phead research-hero"><p className="phead-eyebrow"><span className="stn lg" aria-hidden="true">CA</span> CA-DATA · データ室</p><h1 className="phrase-breaks"><PhraseText text="数字を、焦らせる材料にしない。" /></h1><p className="phead-lead phrase-breaks"><PhraseChildren>雇用、賃金、学び、AI・DXの一次資料を、意味・限界・次の確認へ分けます。市場の数字を職業順位やあなたの成功確率には変換しません。</PhraseChildren></p><div className="phead-meta"><span>{newsItems.length ? <><b>{newsItems.length}</b>公開中の出典付き解説</> : <><b>確認中</b>出典付き解説</>}</span><span><b>公式出典</b>対象期間を分けて読む</span><span><b>学びへ</b>動画・AI・資格につなぐ</span></div></header>
    <details className="research-method research-method-fold"><summary><span className="eyebrow">reading protocol</span><span className="research-method-fold-title">一つの数字を、三つに分ける</span><span className="research-method-fold-hint">示すこと・示さないこと・次に確認すること</span></summary><div className="research-method-grid">{method.map(({ icon: Icon, title, copy }) => <article key={title}><Icon aria-hidden="true" /><h3 className="phrase-breaks"><PhraseText text={title} /></h3><p>{copy}</p></article>)}</div></details>
    <section className="research-latest" aria-labelledby="research-latest-title"><div className="sh"><div><p className="sh-k">BRIEFINGS — 一次資料から読む</p><h2 id="research-latest-title">{hasPublishedBriefings ? `一次資料から読む${picked.length + dataArticles.length}つの入口` : "一次資料解説は公開前確認中です"}</h2><p className="phrase-breaks"><PhraseChildren>{hasPublishedBriefings ? "公表日の新しさではなく、いま確認したい質問から選べます。" : "出典と掲載条件の記録がある記事を案内します。自動取得日時は内容確認日へ転用しません。"}</PhraseChildren></p></div></div><div className="research-card-grid">{hasPublishedBriefings
      ? <>{picked.map((item) => <Link href={`/news/${item.slug}/`} key={item.slug}><small>{newsTopic(item)}・確認 {item.checkedAt}</small><h3 className="phrase-breaks"><PhraseText text={item.title} /></h3><p>{item.answer}</p><span>意味と限界を読む <ArrowRight aria-hidden="true" /></span></Link>)}{dataArticles.map((article) => <Link href={`/data/${article.slug}/`} key={`data-${article.slug}`}><small>{article.category}・確認 {article.checkedAt}</small><h3 className="phrase-breaks"><PhraseText text={article.title} /></h3><p>{article.lead}</p><span>データを読む <ArrowRight aria-hidden="true" /></span></Link>)}</>
      : <Link href="/news/"><small>公開準備状況</small><h3 className="phrase-breaks"><PhraseText text="公開条件を満たす記事を案内します。" /></h3><p>出典、数字の対象範囲、示さないこと、関連リンクまで確認してから公開へ進めます。</p><span>ニュースの公開基準を見る <ArrowRight aria-hidden="true" /></span></Link>}</div><Link className="text-link" href={hasPublishedBriefings ? "/news/" : "/guide/"}>{hasPublishedBriefings ? "公開中のキャリアニュースを見る" : "先に読み方ガイドを見る"} <ArrowRight aria-hidden="true" /></Link></section>
    <section className="research-difference" aria-labelledby="research-difference-title"><div><span className="eyebrow">work-to-learning</span><h2 id="research-difference-title" className="phrase-breaks"><PhraseText text="仕事を調べた後に、試せる学びへ。" /></h2><p>求人応募、個別マッチング、根拠のない年収・将来性順位、診断による適性断定は実装していません。広い職業名録と、出典付きの詳細記事を分け、一次情報から小さな試作へつなぐことを差別化の中心にしました。</p></div><div className="research-principles"><span><Building2 aria-hidden="true" /><strong>求人サービスではない</strong><small>応募・職業紹介・求職者情報の送信なし</small></span><span><BookOpenCheck aria-hidden="true" /><strong>編集と広告を分離</strong><small>報酬額で職業や記事の順番を変えない</small></span><span><BarChart3 aria-hidden="true" /><strong>平均を個人へ直結しない</strong><small>職種・地域・条件へ分けて確認</small></span></div></section>
    <section className="research-next"><div><span className="eyebrow">from evidence to action</span><h2 className="phrase-breaks"><PhraseText text="読んだら、職業の作業を一つ試す。" /></h2><p>統計を集め続けず、気になる仕事を三候補へ絞り、30〜90分で終わる成果物を作ります。</p></div><div><Link className="button primary" href="/all/">556職業名録へ <ArrowRight aria-hidden="true" /></Link><Link className="button secondary" href="/guide/">読み方ガイドへ</Link></div></section>
    <PrOffers pathname="/research/" />
  </div></>;
}
