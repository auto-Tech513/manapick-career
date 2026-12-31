import { PayMap } from "@/components/PayMap";
import BridgeLinks from "../../../components/BridgeLinks";
import { WorkDepth, FitDepth, QualificationDepth, EmployerDepth } from '@/components/CareerDepth';
import { ShareKit } from "@/components/ShareKit";
import { careerDossierBySlug, careerEvidenceById, careerPublishedAtBySlug, careerUpdatedAtBySlug } from '@/lib/career-dossiers';
import claimComparisons from "@/content/claim-verification.json";
import networkMap from "@/content/network-map-shared.json";
import { TransferCards, type TransferCard } from "@/components/TransferCards";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, CircleAlert, Newspaper } from "@/components/LucideIcons";
import { JsonLd } from "@/components/JsonLd";
import { PageEvent, TrackedExternalLink } from "@/components/Tracking";
import { publishedNews } from "@/content/editorial";
import { researchSelectedNewsSlugs } from "@/content/research-selection";
import { categories, publishedJobs } from "@/content/jobs";
import sourceRegistry from "@/content/source-registry.json";
import { careerInsightBySlug } from "@/lib/career-insights";
import { networkUrl } from "@/lib/network";
import { AiDeepLinks } from "@/components/AiDeepLinks";
import { absoluteUrl, articleOgUrl, metaDescription } from "@/lib/site";

import profiles from '@/content/professional-careers.json';
import { ProfessionalCareerPage } from '@/components/ProfessionalCareerPage';
import { PrOffers } from '@/components/PrOffers';
import { AdSlot } from "@/components/AdSlot";
import { AdSenseScript } from "@/components/AdSenseScript";
import { CareerIncome } from '@/components/CareerIncome';
import { relatedPublishedOccupationsForCareer } from "@/content/catalog";
import "./dossier.css";
import { PhraseText } from "@/components/PhraseTitle";
import { newsTopic } from "@/lib/news-topics";
import { externalRel } from "@/lib/network-links";

export const dynamicParams = false;

export function generateStaticParams() {
  return [...publishedJobs, ...profiles.items].map((job) => ({ slug: job.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const job = publishedJobs.find((item) => item.slug === slug);
  const professional=profiles.items.find(item=>item.slug===slug) as (typeof profiles.items)[number] & { titleOverride?: string } | undefined;
  const dossierSummary=careerDossierBySlug.get(slug)?.summary;
  if(professional){const title=professional.titleOverride ?? `${professional.name}の仕事内容・資格・平均年収・日本企業の例`;const description=metaDescription(`${dossierSummary ?? professional.summary}仕事内容、向いている人、資格の位置づけ、日本企業の公式職種例を、出典とともに確認できます。`);const image=articleOgUrl('career',slug,`${professional.name}|${professional.researchedAt}|professional-v1`);return {title,description,alternates:{canonical:`/career/${slug}/`, types: { "application/rss+xml": "/feed.xml" }},openGraph:{title,description,url:absoluteUrl(`/career/${slug}/`),type:'article',locale:'ja_JP',modifiedTime:careerUpdatedAtBySlug.get(slug) ?? professional.researchedAt,images:[{url:image,width:1200,height:675,alt:title}]},twitter:{card:'summary_large_image',title,description,images:[image]}};}
  if (!job) return {};
  const title = job.titleOverride ?? `${job.name}の仕事内容・向いている人・資格・日本企業の例`;
  const description = dossierSummary ? metaDescription(`${dossierSummary}仕事内容、向いている人、資格の位置づけ、日本企業の公式職種例を、出典とともに確認できます。`) : `${job.name}は何をする仕事か。具体的な業務と成果物、作業から考える相性、資格の位置づけ、日本企業の公式職種例を、出典とともにcareer内で読めます。`;
  const image = articleOgUrl("career", job.slug, `${job.name}|${job.checkedAt}|career-depth-v2`);
  return {
    title,
    description,
    alternates: { canonical: `/career/${job.slug}/`, types: { "application/rss+xml": "/feed.xml" } },
    openGraph: {
      title,
      description,
      url: absoluteUrl(`/career/${job.slug}/`),
      type: "article",
      siteName: "manapick career",
      locale: "ja_JP",
      modifiedTime: careerUpdatedAtBySlug.get(slug) ?? careerDossierBySlug.get(slug)?.researchedAt ?? job.checkedAt,
      images: [{ url: image, width: 1200, height: 675, alt: `${job.name}の仕事内容・違い・転職準備` }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function CareerPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const job = publishedJobs.find((item) => item.slug === slug);
  if(profiles.items.some(item=>item.slug===slug)) return <ProfessionalCareerPage slug={slug}/>;
  const insight = careerInsightBySlug.get(slug);
  const dossier = careerDossierBySlug.get(slug);
  if (!job || !insight || !dossier) notFound();
  const publishedAt = careerPublishedAtBySlug.get(slug);

  const relation = networkMap.relations.find(group => group.id === `career-${job.slug}`);
  const exactVideos = relation?.nodes.filter(node => node.kind === "video") ?? [];
  const category = categories.find((item) => item.key === job.category);
  const sources = sourceRegistry.filter((source) => job.sourceIds.includes(source.sourceId));
  // 関連ニュースは公開日降順が基本だが、データ室の選定（一次資料の優先順位）を先に置く。
  // 公開日だけだと選定済みの古い一次資料解説が枠から落ちる（例：就職白書2026）。
  const relatedNews = publishedNews
    .filter((item) => item.relatedCareerSlugs.includes(job.slug))
    .sort((a, b) => {
      const rankA = researchSelectedNewsSlugs.indexOf(a.slug);
      const rankB = researchSelectedNewsSlugs.indexOf(b.slug);
      const selectedA = rankA === -1 ? Number.MAX_SAFE_INTEGER : rankA;
      const selectedB = rankB === -1 ? Number.MAX_SAFE_INTEGER : rankB;
      return selectedA - selectedB;
    })
    .slice(0, 3);
  const relatedOccupations = relatedPublishedOccupationsForCareer(job.slug);
  const transferCards: TransferCard[] = [
    {
      siteId: "license",
      title: job.qualifications[0]?.label ?? "ITパスポート",
      description: "関連資格を確認",
      href: job.qualifications[0] ? networkUrl(job.qualifications[0].networkId) : "https://license.manapick.app/license/it-passport/",
    },
    {
      siteId: "manapick",
      title: exactVideos[0]?.label ?? job.videos[0]?.label ?? "資格の学び方ガイド",
      description: "無料動画で学ぶ",
      href: exactVideos[0]?.url ?? (job.videos[0] ? networkUrl(job.videos[0].networkId) : "https://manapick.app/guide/certification/"),
    },
    {
      siteId: "ai",
      title: job.ai[0]?.label ?? "ChatGPT",
      description: "仕事で使うAI",
      href: job.ai[0] ? networkUrl(job.ai[0].networkId) : "https://ai.manapick.app/tool/chatgpt/",
    },
    {
      siteId: "company",
      title: "上場企業ランキング",
      description: "業界の企業を読む",
      href: "https://company.manapick.app/ranking/",
    },
  ];
  const adjacentJobs = insight.adjacentJobs.map((item) => ({
    ...item,
    job: publishedJobs.find((candidate) => candidate.slug === item.slug),
  })).filter((item) => item.job);
  const url = absoluteUrl(`/career/${job.slug}/`);
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        // 表示している h1（<mark>職業名</mark><small>仕事内容・向いている人・資格・企業例</small>）と同じ見出しにする。
        headline: `${job.name} 仕事内容・向いている人・資格・企業例`,
        description: job.conclusion.join(" "),
        url,
        image: articleOgUrl("career", job.slug, `${job.name}|${job.checkedAt}|career-depth-v2`),
        ...(publishedAt ? { datePublished: publishedAt } : {}),
        dateModified: careerUpdatedAtBySlug.get(slug) ?? dossier.researchedAt,
        inLanguage: "ja-JP",
        author: { "@type": "Organization", name: job.author, url: absoluteUrl("/operator/") },
        editor: { "@type": "Organization", name: job.editor, url: absoluteUrl("/operator/") },
        publisher: { "@id": absoluteUrl("/#organization") },
        mainEntityOfPage: url,
        citation: [...sources.map(source => source.url), ...dossier.sourceIds.flatMap(id => { const source = careerEvidenceById.get(id); return source ? [source.url] : []; })],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "トップ", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: category?.label, item: absoluteUrl(`/category/${job.category}/`) },
          { "@type": "ListItem", position: 3, name: job.name, item: url },
        ],
      },
      {
        "@type": "Occupation",
        name: job.name,
        description: job.conclusion.join(" "),
        mainEntityOfPage: url,
        skills: job.skills.join("、"),
        responsibilities: job.tasks.join("、"),
      },
    ],
  };

  return <>
    <JsonLd data={graph} />
    <AdSenseScript />
    <PageEvent name="career_open" params={{ career_slug: job.slug }} />
    <div className="detail-shell dossier-article">
      <nav className="dos-crumb" aria-label="パンくずリスト">
        <Link href="/">トップ</Link><span aria-hidden="true">／</span>
        <Link href={`/category/${job.category}/`}>{category?.label ?? job.category}</Link><span aria-hidden="true">／</span>
        <span aria-current="page">{job.name}</span>
      </nav>
      {claimComparisons.filter(record=>record.careerSlug===job.slug).map(record=><aside className="claim-comparison-notice" key={record.id}><h2 className="phrase-breaks"><PhraseText text="制度説明の一部を一次資料と照合" /></h2><p>AIによる照合記録：{record.verifiedAt}。{record.scope} 人による確認や視聴確認の記録ではありません。</p><ul>{record.sources.map(source=><li key={source.url}><a href={source.url} target="_blank" rel={externalRel(source.url)}>{source.supportingSummary}</a></li>)}</ul></aside>)}

      <header className="dos-head" id="summary">
        <p className="dos-eyebrow"><span className="stn lg" aria-hidden="true">CA</span> CA-DOSSIER · {category?.label}</p>
        <h1><mark>{job.name}</mark><small>仕事内容・向いている人・資格・企業例</small></h1>
        <div className="dos-conclusion"><strong>先に結論</strong><p>{job.conclusion[0]}</p><p>{job.conclusion[1]}</p></div>
        <div className="dos-meta">
          <span><b>学び方</b><span className="phrase-breaks"><PhraseText text={job.learningLoad} /></span></span>
          <span><b>入口スキル</b><span className="phrase-breaks"><PhraseText text={job.entrySkills[0]} /></span></span>
          <span><b>追加解説の出典照合</b><span className="phrase-breaks"><PhraseText text={`${dossier.researchedAt}（AI）`} /></span></span>
        </div>
      </header>

      <div className="detail-layout">
        <CareerToc />
        <article className="detail-content">
          <section id="work">
            <h2 className="phrase-breaks"><i>01</i><PhraseText text="どういう仕事？ 実際の業務と成果物" /></h2>
            <WorkDepth dossier={dossier} />
          </section>
          {/* rev-1204：節の切れ目に追加の候補（間隔・最初の画面・リンクの近さを満たすときだけ残す。lib/ad-guard.ts） */}
          <AdSlot unit="career" slot="1438236565" fold guard placement="career-after-work" />
          <CareerIncome slug={slug} />
          <PayMap slug={slug} name={job.name} />
          <FitDepth dossier={dossier} />
          <AdSlot unit="career" placement="career-after-section-3" />
          <QualificationDepth dossier={dossier} />
          <EmployerDepth dossier={dossier} />
          <AdSlot unit="career" placement="career-after-employers" />
          <section id="industry">
            <h2 className="phrase-breaks"><i>06</i><PhraseText text="業界で担う役割と、いま確認する変化" /></h2>
            <div className="insight-lead"><strong>業界での役割</strong><p>{insight.industryRole}</p></div>
            <div className="current-signal"><strong>変化の中で確認すること</strong><p>{insight.currentSignal}</p></div>
          </section>
          <AdSlot unit="career" slot="1438236565" fold guard placement="career-after-industry" />

          <section id="differences">
            <h2 className="phrase-breaks"><i>07</i><PhraseText text="似た職業との違い" /></h2>
            <p className="section-lead">職業名ではなく、主に担う成果物と責任範囲を比べます。会社によって担当範囲は変わるため、応募先の求人票でも再確認してください。</p>
            <div className="adjacent-grid">{adjacentJobs.map(({ job: adjacent, difference }) => adjacent && <Link key={adjacent.slug} href={`/career/${adjacent.slug}/`}><span>{job.name} と比較</span><strong className="phrase-breaks"><PhraseText text={adjacent.name} /></strong><p>{difference}</p><em>詳細を見る <ArrowRight aria-hidden="true" /></em></Link>)}</div>
          </section>

          <section id="transition">
            <h2 className="phrase-breaks"><i>08</i><PhraseText text="転職難易度を左右する条件" /></h2>
            <p>{insight.transitionSummary}</p>
            <div className="decision-grid"><div><strong>準備を左右する条件</strong><ul>{insight.transitionFactors.map((item) => <li key={item}>{item}</li>)}</ul></div><div><strong>応募前に作る証拠</strong><ul>{insight.evidenceToPrepare.map((item) => <li key={item}>{item}</li>)}</ul></div></div>
            <div className="caution-box"><CircleAlert aria-hidden="true" /><div><strong>先に知っておきたい注意点</strong>{job.cautions.map((item) => <p key={item}>{item}</p>)}</div></div>
          </section>
          <AdSlot unit="career" slot="1438236565" fold guard placement="career-after-transition" />

          <section id="application">
            <h2 className="phrase-breaks"><i>09</i><PhraseText text="転職と社内での活かし方" /></h2>
            <div className="application-grid"><div><span>転職活動で</span><ul>{insight.jobChangeUse.map((item) => <li key={item}>{item}</li>)}</ul></div><div><span>いまの職場で</span><ul>{insight.internalUse.map((item) => <li key={item}>{item}</li>)}</ul></div></div>
          </section>
          <AdSlot unit="career" slot="1438236565" fold guard placement="career-after-application" />

          <section id="learning">
            <h2 className="phrase-breaks"><i>10</i><PhraseText text="必要スキルと学ぶ順番" /></h2>
            <div className="chips large">{job.skills.map((item) => <span key={item}>{item}</span>)}</div>
            <ol className="learning-steps">{job.learningSteps.map((item, index) => <li key={item}><span>{String(index + 1).padStart(2, "0")}</span><p>{item}</p></li>)}</ol>
            <div className="time-note"><strong>学習期間の考え方</strong><p>{job.learningTime}</p></div>
          </section>
          <AdSlot unit="career" slot="1438236565" fold guard placement="career-after-learning" />

          <section id="next-steps">
            <h2 className="phrase-breaks"><i>11</i><PhraseText text="動画・AI・資格を、仕事へつなぐ" /></h2>
            <p className="section-lead">動画で作業を学び、AIは確認責任を持って補助に使い、資格は知識の範囲を示す材料として使います。採用や実務能力を保証するものではありません。</p>
            <div className="resource-groups">
              <Resource title="無料動画で学ぶ" tone="blue" items={exactVideos.length ? exactVideos.map(node => ({ label: node.label, href: node.url, description: "対応表で結んだ個別の学習動画" })) : job.videos.map((item) => ({ ...item, href: networkUrl(item.networkId), description: "個別動画の一致がないため学習分野へ" }))} />
              <Resource title="仕事で使うAI" tone="red" items={job.ai.map((item) => ({ label: item.label, href: networkUrl(item.networkId), description: item.use }))} />
              <Resource title="関連資格を確認" tone="green" items={job.qualifications.map((item) => ({ ...item, href: networkUrl(item.networkId), description: "公式要件と試験範囲を確認" }))} empty="必須と断定できる関連資格は設定していません。成果物と仕事の確認手順を優先します。" />
            </div>
            <AiDeepLinks path={`/career/${job.slug}/`} />
            {insight.qualificationUses.length ? <div className="qualification-uses"><h3 className="phrase-breaks"><PhraseText text="licenseをどう活かす？" /></h3>{insight.qualificationUses.map((item) => { const qualification = job.qualifications.find((candidate) => candidate.networkId === item.networkId); return qualification ? <div key={item.networkId}><Link href={networkUrl(item.networkId)} target="_blank" rel={externalRel(networkUrl(item.networkId))}>{qualification.label}<ArrowUpRight aria-hidden="true" /></Link><dl><div><dt>転職で</dt><dd>{item.jobChangeUse}</dd></div><div><dt>社内で</dt><dd>{item.internalUse}</dd></div></dl></div> : null; })}</div> : null}
          </section>

          <PrOffers pathname={`/career/${job.slug}/`} />
          <BridgeLinks path={`/career/${job.slug}/`} />
          <ShareKit title={`${job.name}の仕事内容・向いている人・資格・日本企業の例`} summary={dossier.summary} url={absoluteUrl(`/career/${job.slug}/`)} kind="page" />

          <section id="news">
            <h2 className="phrase-breaks"><i>12</i><PhraseText text="この職業に関連する公開済みニュース" /></h2>
            <p className="section-lead">市場全体の数字を個人の採用可能性へ置き換えず、一次資料の範囲と確認日を読んで、次に確かめる条件を決めます。</p>
            {relatedNews.length ? <div className="career-news-grid">{relatedNews.map((item) => <Link key={item.slug} href={`/news/${item.slug}/`}><span><Newspaper aria-hidden="true" />{newsTopic(item)}</span><strong className="phrase-breaks"><PhraseText text={item.title} /></strong><p>{item.summary}</p><small>公開 {item.publishedAt}／確認 {item.checkedAt}</small></Link>)}</div> : <div className="news-empty"><p>この職業へ直接結び付けた公開済みニュースは現在ありません。下書きの記事は表示しません。</p><Link className="button secondary" href="/news/">公開済みニュースを見る</Link></div>}
          </section>

          {relatedOccupations.length ? <section className="editorial-block" id="related-occupations"><h2 className="phrase-breaks"><PhraseText text="同じ分野の職業ページ" /></h2><p className="section-lead">同じ分類で個別ページを公開している職業です。年収の目安は、各ページで統計の範囲とあわせて確認できます。</p><ul>{relatedOccupations.map((item) => <li key={item.catalogId}><Link href={`/occupation/${item.catalogId}/`}>{item.name}の個別ページ</Link></li>)}</ul></section> : null}

          <section className="editorial-block" id="sources">
            <h2 className="phrase-breaks"><i>13</i><PhraseText text="出典と作成記録" /></h2><p>仕事内容の追加解説、作業から考える相性、資格の位置づけ、企業例は、公式資料をAIが照合・整理したものです。下記の既存本文の編集記録と、今回の追加解説の照合日は別の記録です。</p><p>追加解説の照合日：{dossier.researchedAt}。現場取材、就業体験、視聴確認の記録は追加していません。</p>
            <dl><div><dt>執筆</dt><dd>{job.author}</dd></div><div><dt>既存本文の編集記録</dt><dd>{job.editor}</dd></div><div><dt>既存本文の記録日</dt><dd>{job.checkedAt}</dd></div><div><dt>作成方法</dt><dd>{job.editorNote}</dd></div></dl>
            <h3 className="phrase-breaks"><PhraseText text="追加解説の根拠" /></h3><ul className="source-list">{dossier.sourceIds.map(id => {const source=careerEvidenceById.get(id);return source ? <li key={id}><a href={source.url} target="_blank" rel={externalRel(source.url)}>{source.provider}「{source.title}」<ArrowUpRight aria-hidden="true" /></a><small>AI出典照合 {source.accessedAt}／{source.support}</small></li> : null;})}</ul><h3 className="phrase-breaks"><PhraseText text="既存本文の出典" /></h3><ul className="source-list">{sources.map((source) => <li key={source.sourceId}><a href={source.url} target="_blank" rel={externalRel(source.url)}>{source.provider}<ArrowUpRight aria-hidden="true" /></a><small>確認日 {source.checkedAt}／{source.notes}</small></li>)}</ul>
            <p>出典URLと記録された確認日を表示しています。自動取得による変化検知は、人による内容確認や視聴確認を意味しません。誤りにお気づきの場合は<Link href="/contact/">訂正窓口</Link>をご利用ください。</p>
          </section>
        </article>

        <aside className="detail-aside"><div className="daily-action-card"><span>TODAY / 15 MIN</span><strong>今日、一つだけ進める</strong><ol>{insight.dailyActions.map((item) => <li key={item}>{item}</li>)}</ol><Link href="/compare/">ほかの仕事と比較する <ArrowRight aria-hidden="true" /></Link></div></aside>
      </div>
      <section className="dos-transfer" aria-label="ほかの駅へ">
        <div className="dos-sh">
          <div>
            <p className="dos-sh-k">TRANSFER — 乗り換え</p>
            <h2 className="phrase-breaks"><PhraseText text="ほかの駅へ進む" /></h2>
          </div>
        </div>
        <TransferCards cards={transferCards} />
      </section>
    </div>
  </>;
}

function CareerToc() {
  const items: Array<[string, string]> = [
    ["#summary", "先に結論"],
    ["#work", "仕事内容と成果物"],
    ["#income", "平均年収と統計の範囲"],
    ["#fit", "向いている人・相性"],
    ["#qualifications", "資格と必要な条件"],
    ["#employers", "日本企業の例"],
    ["#industry", "業界と変化"],
    ["#differences", "似た職業との違い"],
    ["#transition", "転職準備の条件"],
    ["#application", "転職・社内活用"],
    ["#learning", "スキルと学ぶ順番"],
    ["#next-steps", "動画・AI・資格"],
    ["#news", "関連ニュース"],
    ["#sources", "出典と確認方法"],
  ];
  return (
    <nav className="dos-toc" aria-label="このページの目次">
      <p className="dos-toc-h">CONTENTS</p>
      {items.map(([href, label], index) => (
        <a key={href} href={href} className={index >= 6 ? "sp-x" : undefined}>
          <i>{String(index + 1).padStart(2, "0")}</i>
          {label}
        </a>
      ))}
    </nav>
  );
}

function Resource({ title, tone, items, empty }: { title: string; tone: string; items: { label: string; href: string; description: string }[]; empty?: string }) {
  return <div className={`resource-card ${tone}`}><strong>{title}</strong>{items.length ? items.map((item) => <TrackedExternalLink key={item.href} href={item.href} eventLabel={item.label}><span>{item.label}</span><small>{item.description}</small><ArrowUpRight aria-hidden="true" /></TrackedExternalLink>) : <p>{empty}</p>}</div>;
}
