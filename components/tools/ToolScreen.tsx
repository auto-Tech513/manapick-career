/* 自動で配った物。正本は ops/kit/tools（直すときは正本を直して deploy.py） */
import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";

import ToolRunner from "@/components/tools/ToolRunner";
import ResignMaker from "@/components/tools/ResignMaker";
import { ToolBody, ToolIndex, toolJsonLd } from "@/components/tools/ToolBody";
import { TOOLS } from "@/lib/tools/text";

const SITE = { origin: "https://career.manapick.app", name: "manapick career", index: "お金と手続きの計算" };
const LOOK = { accent: "#FFD400", on: "#172033", tint: "#FFF8DC" };
const TODAY = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);
const EXTRA = [{ href: "/calendar/", name: "就活カレンダー", short: "28卒・29卒は、いつから何をする？" }, { href: "/tools/net-income/", name: "手取りシミュレーター", short: "年収から、手取りの目安を出す" }, { href: "/route/", name: "仕事の入口案内", short: "質問に答えて、合う仕事を絞る" }, { href: "/compare/", name: "職業くらべ", short: "仕事内容・資格・年収を並べる" }];
const find = (slug: string) => TOOLS.find((t) => t.slug === slug)!;
const meta = (title: string, description: string, path: string): Metadata => ({ title: { absolute: `${title}｜${SITE.name}` }, description, alternates: { canonical: `${SITE.origin}${path}` }, openGraph: { title, description, url: `${SITE.origin}${path}`, siteName: SITE.name, locale: "ja_JP", type: "website", images: ["https://career.manapick.app/og.png"] }, twitter: { card: "summary_large_image", title, description, images: ["https://career.manapick.app/og.png"] } });
/** 150字に届かない説明文に、どのページにも当てはまる短い事実を足す（160字まで。Bing の「説明文が短い」への対応、2027-01-01） */
function fillDescription(text: string, facts: string[]): string {
  if (text.length >= 150 || !text) return text;
  let best = text;
  const walk = (i: number, acc: string): boolean => {
    if (acc.length > 160) return false;
    if (acc.length > best.length) best = acc;
    if (acc.length >= 150) return true;
    return i < facts.length && (walk(i + 1, acc + facts[i]) || walk(i + 1, acc));
  };
  walk(0, /[。！？…]$/.test(text) ? text : `${text}。`);
  return best;
}
export const toolMeta = (slug: string): Metadata => { const t = find(slug); return meta(t.title, fillDescription(`${t.lead}${t.gains.map(([a, b]) => `${a}：${b}`).join("、")}。登録なし・無料で使えます。`, ["入れた内容は、どこにも送りません。", "スマホでもそのまま使えます。", "結果はその場で出ます。"]), `/tools/${slug}/`); };
export const indexMeta = (): Metadata => meta(`${SITE.index}｜${TOOLS.map((t) => t.name).slice(0, 4).join("・")}`, `給料・残業・有給・退職で迷ったときに使う道具です。数字は公的な資料で確認しています。入れた内容は、どこにも送りません。${TOOLS.map((t) => `${t.name}（${t.short}）`).join("、")}。`, "/tools/");

function Shell({ index, leaf, path, children }: { index: string; leaf?: string; path: string; children: ReactNode }) {
  void path;
  return <div className="page-shell"><nav className="crumb" aria-label="パンくずリスト"><Link href="/">トップ</Link><span aria-hidden="true">／</span>{leaf ? <><Link href="/tools/">{index}</Link><span aria-hidden="true">／</span><span aria-current="page">{leaf}</span></> : <span aria-current="page">{index}</span>}</nav>{children}</div>;
}
const Json = ({ data }: { data: unknown }) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;

export function ToolScreen({ slug }: { slug: string }) {
  const tool = find(slug);
  return <Shell index={SITE.index} leaf={tool.name} path={`/tools/${slug}/`}><Json data={toolJsonLd(tool, SITE)} /><ToolBody tool={tool} all={TOOLS} look={LOOK} runner={slug === "resignation" ? <ResignMaker today={TODAY} /> : <ToolRunner slug={slug} today={TODAY} />} ad={null} /></Shell>;
}
export function ToolIndexScreen() {
  const data = { "@context": "https://schema.org", "@graph": [
    { "@type": "ItemList", name: SITE.index, itemListElement: TOOLS.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, url: `${SITE.origin}/tools/${t.slug}/` })) },
    { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "トップ", item: `${SITE.origin}/` }, { "@type": "ListItem", position: 2, name: SITE.index, item: `${SITE.origin}/tools/` }] }
  ] };
  return <Shell index={SITE.index} path="/tools/"><Json data={data} /><ToolIndex tools={TOOLS} h1={SITE.index} lead="給料・残業・有給・退職で迷ったときに使う道具です。数字は公的な資料で確認しています。入れた内容は、どこにも送りません。" look={LOOK} extra={EXTRA} /></Shell>;
}
