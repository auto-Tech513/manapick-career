import type { Metadata } from "next";
import { ShareKit } from "@/components/ShareKit";
import { PhraseChildren } from "@/components/PhraseChildren";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { JobCard } from "@/components/JobCard";
import { AiDeepLinks } from "@/components/AiDeepLinks";
import { PrOffers } from "@/components/PrOffers";
import { categories, publishedJobs } from "@/content/jobs";
import { absoluteUrl, pageOgUrl } from "@/lib/site";
import { sentencesWithin } from "@/lib/meta-description";

export const dynamicParams=false;
export function generateStaticParams(){return categories.map(x=>({key:x.key}))}
// 説明文が 150 字に届かないときだけ足す文。ページ見出し下（phead-meta）に表示している件数と最新の確認日だけを使う（seo-1205 項目5）。
function categoryDescriptionFillers(key:string){const jobs=publishedJobs.filter(x=>x.category===key);const latestCheck=jobs.map(x=>x.checkedAt).filter(Boolean).sort().at(-1);return [latestCheck?`最新の確認日は${latestCheck}です。`:"",`解説は${jobs.length}件です。`];}
export async function generateMetadata({params}:{params:Promise<{key:string}>}):Promise<Metadata>{const {key}=await params;const category=categories.find(x=>x.key===key);if(!category)return{};const title=`${category.label}の仕事`;const names=publishedJobs.filter(x=>x.category===key).slice(0,3).map(x=>x.name).join("・");const description=sentencesWithin([`${category.description}。`,`このカテゴリでは、${names}などの仕事を、仕事内容・年収の目安・公式の企業例つきで詳しく確認できます。`,"各ページでは、向いている人、必要な資格、公式の企業例を、出典を確認しながら順番にたどれます。","職業一覧では、ほかのカテゴリの仕事も分野ごとに並べて確認できます。"],160,categoryDescriptionFillers(key));const image=pageOgUrl(`category-${key}`,`${category.label}|${category.description}`);return{title,description,alternates:{canonical:`/category/${key}/`, types: { "application/rss+xml": "/feed.xml" }},openGraph:{title,description,url:absoluteUrl(`/category/${key}/`),type:"website",siteName:"manapick career",locale:"ja_JP",images:[{url:image,width:1200,height:675,alt:title}]},twitter:{card:"summary_large_image",title,description,images:[image]}}}
export default async function CategoryPage({params}:{params:Promise<{key:string}>}){const {key}=await params;const category=categories.find(x=>x.key===key);if(!category)notFound();const jobs=publishedJobs.filter(x=>x.category===key);const latestCheck=jobs.map(x=>x.checkedAt).filter(Boolean).sort().at(-1);const url=absoluteUrl(`/category/${key}/`);const graph={"@context":"https://schema.org","@graph":[
  {"@type":"CollectionPage",name:`${category.label}の仕事`,description:category.description,url,inLanguage:"ja-JP",mainEntity:{"@type":"ItemList",numberOfItems:jobs.length,itemListElement:jobs.map((job,index)=>({"@type":"ListItem",position:index+1,name:job.name,url:absoluteUrl(`/career/${job.slug}/`)}))}},
  {"@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:"トップ",item:absoluteUrl("/")},{"@type":"ListItem",position:2,name:"職業一覧",item:absoluteUrl("/all/")},{"@type":"ListItem",position:3,name:category.label,item:url}]}
]};return <><JsonLd data={graph}/><div className="page-shell"><nav className="crumb" aria-label="パンくずリスト"><Link href="/">トップ</Link><span aria-hidden="true">／</span><Link href="/all/">職業一覧</Link><span aria-hidden="true">／</span><span aria-current="page">{category.label}</span></nav><header className="phead"><p className="phead-eyebrow"><span className="stn lg" aria-hidden="true">CA</span> CA-LIST · カテゴリ</p><h1>{category.label}の仕事</h1><p className="phead-lead phrase-breaks"><PhraseChildren>{category.description}。このカテゴリでは、{jobs.slice(0,3).map(x=>x.name).join("・")}などの仕事を、仕事内容・年収の目安・公式の企業例つきで詳しく確認できます。</PhraseChildren></p><div className="phead-meta"><span><b>このカテゴリの解説</b>{jobs.length}件</span>{latestCheck?<span><b>最新の確認日</b>{latestCheck}</span>:null}</div></header><div className="job-grid">{jobs.map(job=><JobCard key={job.slug} job={job}/>)}</div><PrOffers pathname={`/category/${key}/`} /><ShareKit title={`${category.label}の仕事`} summary={category.description} url={absoluteUrl(`/category/${key}/`)} kind="page" /><AiDeepLinks path={`/category/${key}/`}/><Link className="text-link" href="/all/">全カテゴリを見る</Link></div></>}
