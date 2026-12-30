import type { Metadata } from "next";import { InfoPage } from "@/components/InfoPage";
import { careerGlossary } from "@/lib/career-glossary";
import { PrOffers } from "@/components/PrOffers";
import StampMark from "@/components/StampMark";
import { PhraseText } from "@/components/PhraseTitle";
import { absoluteUrl, siteOpenGraph } from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";
export const metadata:Metadata={title:"キャリア用語集",description:"職業情報や公的統計、雇用制度を読むときに迷いやすい用語395語を、統計の読み方・賃金・労働統計・雇用制度・社会保険・年金・税金・手取り・働き方・資格の分野別に短く整理した用語集です。各用語には短い説明と関連する分野を示し、分野別の見出しから調べたい言葉を探せます。速報値と確報値、中央値と平均値など、統計の読み方の基本も確認できます。",alternates:{canonical:"/glossary/", types: { "application/rss+xml": "/feed.xml" }}, openGraph: siteOpenGraph("/glossary/")};
const groups = careerGlossary;
export default function Page(){return <><JsonLd data={{"@context":"https://schema.org","@type":"DefinedTermSet",name:"キャリア用語集",url:absoluteUrl("/glossary/"),hasDefinedTerm:groups.flatMap(g=>g.terms.map(x=>({"@type":"DefinedTerm",name:x.t,description:x.d,url:absoluteUrl(`/glossary/#${x.t}`)})))}} /><InfoPage eyebrow="Glossary" title="キャリア用語集" path="/glossary/" lead="職業情報を読むときに迷いやすい言葉を、分野別に短く整理します。">{groups.map(g=><div key={g.title}><h2 className="phrase-breaks"><PhraseText text={g.title} /></h2><dl className="glossary-list">{g.terms.map(x=><div key={x.t} id={x.t}><dt>{x.t}</dt><dd>{x.d}</dd></div>)}</dl></div>)}<div style={{display:"flex",justifyContent:"center"}}><StampMark stampId="s4" /></div><PrOffers pathname="/glossary/" /></InfoPage></>}
