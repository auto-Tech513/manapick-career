import LinkText from "@/components/LinkText";
import { PhraseText } from "./PhraseTitle";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CalendarDays, CheckCircle2, Clock3, ListTree } from "@/components/LucideIcons";
import { Fragment } from "react";
import { AdSenseScript } from "@/components/AdSenseScript";
import { AdSlot } from "@/components/AdSlot";
import ArticleTerms from "@/components/ArticleTerms";
import ZukaiFigure, { ReadableP, SmartListView, strongNumbers } from "@/components/Zukai";
import { zukaiFor } from "@/lib/zukai";
import SoloWorkDeck from "@/components/SoloWorkDeck";
import { ArticleChart } from "@/components/ArticleChart";
import { articleChartForPathname } from "@/content/article-charts";
import ArticleFigures from "@/components/ArticleFigures";
import ArticleItems from "@/components/ArticleItems";
import ArticleSteps from "@/components/ArticleSteps";
import { articleFiguresForPathname, articleItemsForPathname } from "@/content/article-visuals";
import type { EditorialFaqItem, EditorialNetworkLink, EditorialSection } from "@/content/editorial";
import type { QualificationBundle } from "@/lib/qualification-bundles";
import { QualificationBundleNav } from "@/components/QualificationBundleNav";
import { relatedPublishedOccupationsForCareers } from "@/content/catalog";
import { publishedJobs } from "@/content/jobs";
import { prOfferAsides } from "@/components/PrOffers";
import { externalRel } from "@/lib/network-links";

type Source = { sourceId: string; provider: string; url: string; checkedAt: string; notes: string };

/**
 * 結論ボックスの長さの目安（2026-11-16 オーナー指摘で制定）:
 * 最大160字・文の切れ目まで。最低1文は必ず出す（全記事の第1文は139字以下）。
 * データ側の answer は全文のまま保持し、表示だけをこの規則で整える。
 */
const CONCLUSION_MAX_CHARS = 160;

function conclusionText(answer: string) {
  const sentences = answer.split(/(?<=。)/).filter(Boolean);
  let out = "";
  for (const sentence of sentences) {
    if (out && out.length + sentence.length > CONCLUSION_MAX_CHARS) break;
    out += sentence;
    if (out.length >= CONCLUSION_MAX_CHARS) break;
  }
  return out || answer;
}

export function EditorialArticle({
  answer,
  keyPoints,
  sections,
  sources,
  relatedCareerSlugs,
  author,
  editor,
  checkedAt,
  readMinutes,
  pathname,
  networkLinks,
  relatedArticles,
  bundleNav,
  guideFaq,
  estimateLabel = "読了目安",
}: {
  answer: string;
  keyPoints: string[];
  sections: EditorialSection[];
  sources: Source[];
  relatedCareerSlugs: string[];
  author: string;
  editor: string;
  checkedAt: string;
  readMinutes: number;
  pathname: string;
  networkLinks?: EditorialNetworkLink[];
  relatedArticles?: { heading: string; links: { href: string; title: string; meta: string }[] };
  bundleNav?: QualificationBundle;
  guideFaq?: EditorialFaqItem[];
  estimateLabel?: string;
}) {
  const chart = articleChartForPathname(pathname);
  const figures = !chart ? articleFiguresForPathname(pathname) : undefined;
  const items = !chart && !figures ? articleItemsForPathname(pathname) : undefined;
  const showSteps = !chart && !figures && !items && pathname.startsWith("/guide/");
  const zukai = zukaiFor(pathname);
  const relatedJobs = publishedJobs.filter((job) => relatedCareerSlugs.includes(job.slug));
  const relatedOccupations = relatedPublishedOccupationsForCareers(relatedCareerSlugs).slice(0, 6);
  const offerAsides = prOfferAsides(pathname);
  const toc = <ol>{sections.map((section, index) => <li key={section.id}><a href={`#${section.id}`}><span>{String(index + 1).padStart(2, "0")}</span><em className="phrase-breaks"><PhraseText text={section.heading.replace(/^\d+\.\s*/, "")} /></em></a></li>)}</ol>;
  return <>
    <AdSenseScript />
    <details className="mobile-article-toc"><summary><ListTree aria-hidden="true" />目次を開く</summary>{toc}</details>
    <div className="article-layout">
      <aside className="article-toc" aria-label="この記事の目次"><p><ListTree aria-hidden="true" />目次</p>{toc}<small><Clock3 aria-hidden="true" />{estimateLabel} {readMinutes}分</small></aside>
      <article className="editorial-article">
        {offerAsides.length > 0 && <p className="article-pr-notice"><strong>PRを含みます</strong> 記事の結論・掲載順・比較結果は、広告と切り分けて編集しています。</p>}
        <section className="article-answer" aria-labelledby="article-answer-title"><span>先に結論</span><h2 id="article-answer-title" className="phrase-breaks"><PhraseText text="この記事の答え" /></h2><p>{conclusionText(answer)}</p></section>
        <section className="article-key-points"><h2 className="phrase-breaks"><PhraseText text="この記事の要点" /></h2><ul>{keyPoints.map((point) => <li key={point}><CheckCircle2 aria-hidden="true" />{point}</li>)}</ul></section>
        {zukai.filter((entry) => entry.at === -1).map((entry) => <ZukaiFigure key={entry.z.title} z={entry.z} />)}
        {chart && <ArticleChart chart={chart} />}
        {figures && <ArticleFigures data={figures} />}
        {items && <ArticleItems data={items} />}
        {showSteps && <ArticleSteps headings={sections.map((section) => section.heading)} />}
        {/* 手動広告枠：既存は第2節の後。オーナー判断 2026-11-19 14:38 で、5節以上の記事は本文の最後の節の後にも1枠（本家の汎用ユニット、
            配信されるまで高さ 0・未配信なら畳む）。2枠の間には3つ以上の節が入り、全165記事で間隔は画面1枚分より広い
            （PC 1280 で最小 1,039px、SP 390 で最小 1,245px。第4節の後では PC 691px・SP 741px と画面1枚に2つ入る記事があった） */}
        {sections.map((section, index) => <Fragment key={section.id}>{index === 0 && <AdSlot placement={`${pathname}before-section-1`} />}<section id={section.id} className="article-section"><span className="article-section-number">SECTION {String(index + 1).padStart(2, "0")}</span><h2 className="phrase-breaks"><PhraseText text={section.heading} /></h2>{zukai.filter((entry) => entry.at === index).map((entry) => <ZukaiFigure key={entry.z.title} z={entry.z} />)}{pathname === "/guide/hitori-shigoto-24-guide/" && section.id === "deck" ? <SoloWorkDeck /> : null}{section.paragraphs.map((paragraph) => <ReadableP key={paragraph} text={paragraph} r={strongNumbers} />)}{section.points && <SmartListView items={section.points} r={strongNumbers} fallback={<ul>{section.points.map((point) => <li key={point}><CheckCircle2 aria-hidden="true" />{point}</li>)}</ul>} />}</section>{index === 1 && <AdSlot placement={`${pathname}after-section-2`} />}{index === 1 && offerAsides.slice(0, 1)}{index === sections.length - 1 && sections.length >= 5 && <AdSlot slot="1438236565" fold placement={`${pathname}after-last-section`} />}{index >= 2 && index < sections.length - 1 && <AdSlot slot="1438236565" fold guard placement={`${pathname}after-section-${index + 1}`} />}</Fragment>)}
        {sections.length < 2 ? offerAsides : offerAsides.slice(1)}
        {/* FAQ表示部はガイド専用。ニュース種データにも faq 配列を持つ記事があるため、汎用の faq ではなく
            ガイドページだけが渡す guideFaq で出し分ける（ニュース記事には表示しない） */}
        {guideFaq && guideFaq.length > 0 && <section className="article-section" aria-labelledby="article-faq-title"><span className="article-section-number">FAQ</span><h2 id="article-faq-title" className="phrase-breaks"><PhraseText text="よくある質問" /></h2><div className="faq-list">{guideFaq.map((item) => <details key={item.question}><summary className="phrase-breaks"><PhraseText text={item.question} /></summary><p>{item.answer}</p></details>)}</div></section>}
        <ArticleTerms title={keyPoints.join(" ")} body={JSON.stringify([answer, sections])} />
        {bundleNav && <QualificationBundleNav bundle={bundleNav} />}
        {relatedArticles && relatedArticles.links.length > 0 && <section className="related-careers"><span className="article-section-number">MORE READING</span><h2 className="phrase-breaks"><PhraseText text={relatedArticles.heading} /></h2><div>{relatedArticles.links.map((link) => <Link key={link.href} href={link.href}><span><strong className="phrase-breaks"><PhraseText text={link.title} /></strong><small>{link.meta}</small></span><ArrowRight aria-hidden="true" /></Link>)}</div></section>}
        {relatedJobs.length > 0 && <section className="related-careers"><span className="article-section-number">NEXT STEP</span><h2 className="phrase-breaks"><PhraseText text="関連する職業の仕事内容を確認" /></h2><p>記事の内容を、実際の作業・注意点・学び方と結び付けて確認できます。</p><div>{relatedJobs.map((job) => <Link key={job.slug} href={`/career/${job.slug}/`}><span><strong className="phrase-breaks"><PhraseText text={job.name} /></strong><small>{job.conclusion[0]}</small></span><ArrowRight aria-hidden="true" /></Link>)}</div></section>}
        {relatedOccupations.length > 0 && <section className="related-careers"><span className="article-section-number">OCCUPATION PAGES</span><h2 className="phrase-breaks"><PhraseText text="関連する職業ページ" /></h2><p>この記事で触れた分野の職業を、仕事内容・年収の目安・なり方・企業例まで、出典つきの個別ページで読めます。</p><div>{relatedOccupations.map((item) => <Link key={item.catalogId} href={`/occupation/${item.catalogId}/`}><span><strong className="phrase-breaks"><PhraseText text={item.name} /></strong><small>仕事内容・年収・なり方</small></span><ArrowRight aria-hidden="true" /></Link>)}</div></section>}
        {networkLinks && networkLinks.length > 0 && <section className="related-careers network-bridges"><span className="article-section-number">MANAPICK NETWORK</span><h2 className="phrase-breaks"><PhraseText text="この手順を、学び・AI・資格へつなぐ" /></h2><p>読み終えたら、学び・AI・資格の各サイトで、この記事の内容を次の行動につなげられます。</p><div>{networkLinks.map((item) => <a key={item.href} href={item.href} target="_blank" rel={externalRel(item.href)}><span><strong className="phrase-breaks"><PhraseText text={item.label} /></strong><small>{item.description}</small></span><ArrowUpRight aria-hidden="true" /></a>)}</div></section>}
        <section className="article-review"><h2 className="phrase-breaks"><PhraseText text="執筆・確認情報" /></h2><dl><div><dt>執筆</dt><dd>{author}</dd></div><div><dt>編集</dt><dd>{editor}</dd></div><div><dt>出典台帳の記録日</dt><dd>{checkedAt}</dd></div><div><dt>確認方法</dt><dd>公的資料と一次情報を出典付きで整理。自動監視による資料の変化検知と、本文の正確性の確認は区別します</dd></div></dl><h3 className="phrase-breaks"><PhraseText text="参照した公式情報" /></h3><ul className="source-list">{sources.map((source) => <li key={source.sourceId}><a href={source.url} target="_blank" rel={externalRel(source.url)}>{source.provider}<ArrowUpRight aria-hidden="true" /></a><small>確認日 {source.checkedAt}／<LinkText text={source.notes ?? ""} /></small></li>)}</ul><p className="correction-note">誤りにお気づきの場合は<Link href="/contact/">訂正窓口</Link>へお知らせください。過去の資料に基づく記事は、その時点の記録として案内します。</p></section>
        <p className="article-checked"><CalendarDays aria-hidden="true" />この記事の内容確認日：{checkedAt}</p>
        {/* rev-1204（オーナー指示 2026-12-04 23:52）：読了直後（執筆・確認情報と内容確認日の後）に追加の枠。
            節と節の切れ目（第3節以降、最後の節を除く）にも候補を置き、間隔・最初の画面・リンクの近さの条件を満たすものだけを残す（lib/ad-guard.ts） */}
        <AdSlot slot="1438236565" fold guard placement={`${pathname}after-review`} />
      </article>
    </div>
  </>;
}
