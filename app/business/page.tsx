import type { Metadata } from "next";import Link from "next/link";import { InfoPage } from "@/components/InfoPage";
import { PhraseText } from "@/components/PhraseTitle";
import { siteOpenGraph } from "@/lib/site";
// 法人向けの窓口（rev2-1206 段階4、オーナー指示 2026-12-06 15:50・18:0x の回答）。ai の /business/ と同じ役割の1ページ。
// 料金欄は出さない（JSON-LD に price・offers を出さない）。成果報酬は載せない。問い合わせは既存のフォーム（種別「広告・PR・掲載連携」）。
// このページには手動の広告枠を置かない。
export const metadata:Metadata={title:"法人向けメニュー",description:"manapick careerの法人向けメニューです。スクール・資格講座・学習サービスの事業者の方に向けて、受け付けている広告・PRの種類、掲載の基準、ご相談の方法を案内します。料金はご相談への返信でご案内します。掲載料・紹介料で、職業や講座の掲載順位、ページの結論・比較結果は変えません。",alternates:{canonical:"/business/", types: { "application/rss+xml": "/feed.xml" }}, openGraph: siteOpenGraph("/business/")};
export default function Page(){return <InfoPage eyebrow="Business" title="法人向けメニュー" path="/business/" lead="スクール・資格講座・学習サービスの事業者の方に向けた、広告・PRのご相談の窓口です。">
<h2 className="phrase-breaks"><PhraseText text="受け付けている掲載" /></h2><ul><li>広告バナー（PR）：スクール・資格講座・学習サービスのバナーを、記事や職業ページの周辺に表示します。</li><li>タイアップ記事（PR）：職業の理解や学び方をテーマにした記事です。</li><li>説明会・資料請求のご案内（PR）：スクール・講座の説明会や資料請求へのご案内です。</li></ul><p>manapick careerは求人や職業紹介を行いません。求人・採用募集の掲載のご依頼はお受けしていません。</p>
<h2 className="phrase-breaks"><PhraseText text="掲載の基準" /></h2><ul><li>掲載料・紹介料で、職業や講座の掲載順位、ページの結論・比較結果、掲載の分量を変えません。</li><li>広告・PR・提供資料・紹介料が関係する掲載は、読者に分かる位置に「PR」「広告」と表示し、広告リンクには sponsored / nofollow / noopener / noreferrer を設定します。</li><li>根拠のない「限定」「人気」の表示、判断を急がせる表現、当たり外れで気を引く演出は使いません。</li><li>リンク先は、事業者の公式ページまたは資料のページに限ります。</li><li>学習の成果や、就職・転職・合格・収入を断定する表現は載せません。</li><li>ご相談をいただいても、掲載をお約束するものではありません。掲載できない内容はお受けしません。</li><li>広告は、本文の段落の間、図表・表・カードの内側、ボタン・メニュー・主要な案内のすぐ隣には置かず、記事に見せかける見た目にしません。</li></ul>
<h2>料金</h2><p>料金はご相談への返信でご案内します。</p>
<h2 className="phrase-breaks"><PhraseText text="ご相談の方法" /></h2><p>お問い合わせフォーム（Google フォーム）で、種別「広告・PR・掲載連携」を選んでお送りください。会社名とご希望の掲載内容は、内容の欄にお書きください。</p><p><a className="button primary" href="https://forms.gle/d7uBsUMxWEKo1Ne89" target="_blank" rel="noopener noreferrer">お問い合わせフォームを開く</a></p><p>返信は、検討する場合にのみ行います。入力した内容は、お問い合わせへの対応の目的でのみ利用します。広告の表示の方針は<Link href="/affiliate/">広告・アフィリエイトについて</Link>、お問い合わせ全般は<Link href="/contact/">訂正・お問い合わせ</Link>をご覧ください。</p>
</InfoPage>}
