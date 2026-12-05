import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";
import { PhraseText } from "@/components/PhraseTitle";
import { siteOpenGraph } from "@/lib/site";
const canonical = "/about-method/";

export const metadata: Metadata = {title:"作成方法・編集方針",description:"manapick careerの作成方法と編集方針です。556職業の名録データの扱い、公式出典の示し方、日付と自動監視の区別、データの扱い方を説明します。数字の丸め方、出典の確認日と公開日の区別、誤りを見つけた場合の訂正の進め方もあわせて説明します。確認日は、編集部が一次資料とリンクを実際に見直した日です。",alternates:{canonical, types: { "application/rss+xml": "/feed.xml" }}, openGraph: siteOpenGraph(canonical)};
export default function Page() {
  return <InfoPage eyebrow="Editorial method" title="作成方法・編集方針" path="/about-method/" lead="仕事内容に固有の説明と公式出典を示し、仕事から学びの入口へ案内します。">
    <h2 className="phrase-breaks"><PhraseText text="掲載の根拠" /></h2><ol><li>職業に固有の仕事内容と注意点がある</li><li>公式・公的な出典URLと記録日を示す</li><li>学習動画・AI・資格の対応先を個別ページで案内する</li><li>公開済みの解説と、職業名を調べる名録を区別する</li></ol>
    <h2 className="phrase-breaks"><PhraseText text="職業説明の2種類" /></h2><p>556職業の名録内で開ける説明は、JILPT作成の公式配布データを項目別に整形したものです。出典、版、取込記録日、配布ファイルとの一致確認日、元の解説更新年を表示します。制度や労働条件の最新情報は、各ページに示す公式出典から確認できます。</p><p>careerの詳細解説では、公式の職業情報と企業の職種説明をAIが照合・整理し、業務と成果物、作業から考える相性、資格の位置づけ、企業例を示します。企業の情報は、その会社の職種が公開されている根拠として使います。</p><h2 className="phrase-breaks"><PhraseText text="日付と自動監視" /></h2><p>資料の公表日、記事の公開日、出典台帳の記録日、自動取得日時を区別します。公式資料の変化を自動で比較します。日付は、内容に変更があったときにだけ更新します。</p>
    <h2 className="phrase-breaks"><PhraseText text="ニュースの読み方と編集方針" /></h2><ul><li>公表日の新しさだけで「最新」とは判断せず、調査対象、基準時点、速報か確報か、集計単位を確認します</li><li>記事は一次資料をもとに独自に要約し、数字や文言を別媒体から転載しません</li><li>確認日は、編集部が一次資料とリンクを実際に見直した日です。サイトの更新日（ビルド日）で置き換えることはしません</li><li>調査結果は、個人の適性、採用可能性、転職の成否、将来の賃金を保証するものではありません。割合の大小を、人気やおすすめの順位に置き換えることもしません</li><li>一つの指標は、労働市場や職場の一面だけを示します。前月比と前年同月比、全国と地域、平均と分布、求人側と働く側を分けて読み、職業名だけで結論を作りません</li><li>不安を煽る期限表示や、根拠のない希少性、連続閲覧を促す仕掛けは使いません</li><li>記事の長さは、記事ごとに固有の中身で決まります。短い記事は短いまま出します</li></ul>
    <h2 className="phrase-breaks"><PhraseText text="過去の情報" /></h2><p>確認期限を超えた公開済み記事は、過去の公表資料に基づく記録であることを表示して保持します。現在の統計や制度の条件は、記事に示す公式出典をご覧ください。</p>
    <h2 className="phrase-breaks"><PhraseText text="働き方診断の方法" /></h2><p>「16タイプ働き方診断」は、働き方の好みから職業を探す入口です。適性や向き不向きを判定するものではありません。質問は仕事場面での好みを聞く2択式12問で、4つの傾向（一人で集中⇔人と関わりながら／具体・手順⇔全体・可能性／論理・条件⇔関係者の納得／計画・段取り⇔状況に応じて変更）を表示します。職業との対応づけは、通説の適職表ではなく、各職業の仕事内容から読み取れる作業特性（人との関わり方、情報の扱い、判断の材料、進め方の固定度）を職業ごとに整理し、傾向の重なりで選んでいます。根拠の置けない職業は候補に入れていません。対応づけの材料にした作業特性は、診断の結果ページの各職業カードに「入口になる理由」として表示します。</p>
    <h2 className="phrase-breaks"><PhraseText text="ランキングの扱い" /></h2><p>年収は公式統計の分類値として、根拠とあわせて示します。職業の総合点や将来性順のような、根拠の置けない順位付けは掲載していません。</p>
    <h2 className="phrase-breaks"><PhraseText text="AIと人の仕事" /></h2><p>変化する作業と、目的・安全・例外・関係者調整の責任を分けて考えます。</p>
    <h2 className="phrase-breaks"><PhraseText text="収益との分離" /></h2><p>掲載順と結論は、広告報酬と切り分けて編集します。広告はPRとして示します。</p>
    <h2 className="phrase-breaks"><PhraseText text="検索エンジン・AIのクローラー" /></h2><p>検索エンジンやAIサービスのクローラー（学習用を含む）を区別せず、robots.txtで同じ条件でアクセスを許可しています。</p>
    <h2>訂正</h2><p>誤りにお気づきの場合は訂正窓口へお知らせください。出典の記録と過去資料の表示を区別し、訂正内容を明らかにします。</p>
  </InfoPage>;
}
