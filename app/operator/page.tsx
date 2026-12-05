import type { Metadata } from "next";import { InfoPage } from "@/components/InfoPage";
import { PhraseText } from "@/components/PhraseTitle";
import { siteOpenGraph } from "@/lib/site";
export const metadata:Metadata={title:"運営者情報",description:"manapick careerの運営者情報です。運営体制、姉妹サイトとの役割分担、体験に基づかない編集記事であることの表示方針を案内します。記事は体験談ではなく、公的機関や企業の公式情報を確認して作成していること、その表示の考え方もあわせて案内します。運営はmanapick編集部で、職業詳細情報の正本を担当します。",alternates:{canonical:"/operator/", types: { "application/rss+xml": "/feed.xml" }}, openGraph: siteOpenGraph("/operator/")};
export default function Page(){return <InfoPage eyebrow="Operator" title="運営者情報" path="/operator/" lead="manapick careerは、manapick公式ネットワークの職業情報サイトです。"><h2>運営</h2><p>manapick編集部</p><h2 className="phrase-breaks"><PhraseText text="サイトの役割" /></h2><p>manapickは学習動画、manapick AIはAIツール、manapick licenseは資格情報、manapick careerは職業詳細情報、manapick companyは企業情報の正本を担当します。</p><h2>執筆体制</h2><p>運営者が経験していない職種を実体験として書きません。体験情報がない場合は、公的資料と一次情報を整理した編集記事であることを各ページに表示します。</p></InfoPage>}
