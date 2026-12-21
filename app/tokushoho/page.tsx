import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage } from "@/components/InfoPage";
import { PhraseText } from "@/components/PhraseTitle";
import { siteOpenGraph } from "@/lib/site";

// 特定商取引法に基づく表記（指示233拡張 C-12）。ai の app/tokushoho/page.tsx を雛形に、
// career の既存部品（InfoPage。privacy・disclaimer と同じ体裁）の範囲で作成したもの。
// 新しい色・レイアウトは作らない。
// - 運営統括責任者・所在地・電話番号は ai 版と同文（公開せず、請求があれば遅滞なく開示）。
//   所在地・電話番号などの実値は書かない。
// - 問い合わせは career の /contact/ へ誘導する。
// - career 独自項として「ポイント交換について」を追加した（指示229の確定仕様と同形：
//   500pt で単回利用の Stripe 100%割引コードを1つ発行し、500pt を差し引く。交換後の
//   ポイント返還は不可）。
export const metadata: Metadata = {
  title: "特定商取引法に基づく表記",
  description:
    "manapick careerが販売する有料商品に関する、特定商取引法に基づく表記です。販売事業者、運営統括責任者・所在地・電話番号の開示の扱い、販売価格、商品代金以外の必要料金、支払い方法と時期、商品の引渡し時期、返品・キャンセルの扱い、ポイント交換の扱いを掲載しています。表示価格はすべて消費税込みです。",
  alternates: { canonical: "/tokushoho/", types: { "application/rss+xml": "/feed.xml" } },
  openGraph: siteOpenGraph("/tokushoho/")
};

export default function Page() {
  return (
    <InfoPage eyebrow="Legal" title="特定商取引法に基づく表記" path="/tokushoho/" lead="manapick careerの有料商品についての表記です。ご不明な点はお問い合わせください。">
      <h2 className="phrase-breaks">
        <PhraseText text="販売事業者" />
      </h2>
      <p>manapick career（個人運営）</p>
      <h2 className="phrase-breaks">
        <PhraseText text="運営統括責任者・所在地・電話番号" />
      </h2>
      <p>個人運営のため公開しておりませんが、ご請求があれば遅滞なく開示します。まずは下記お問い合わせフォームよりご連絡ください。</p>
      <h2 className="phrase-breaks">
        <PhraseText text="お問い合わせ" />
      </h2>
      <p>
        <Link href="/contact/">お問い合わせページ</Link>のフォームより受け付けています。内容により数営業日以内に返信します。
      </p>
      <h2 className="phrase-breaks">
        <PhraseText text="販売価格" />
      </h2>
      <p>各商品ページに表示します（例：職務経歴書 完成キット 100円）。表示価格はすべて消費税込みです。</p>
      <h2 className="phrase-breaks">
        <PhraseText text="商品代金以外の必要料金" />
      </h2>
      <p>ありません。ダウンロード・閲覧にかかる通信料はお客様のご負担となります。</p>
      <h2 className="phrase-breaks">
        <PhraseText text="お支払い方法・支払時期" />
      </h2>
      <p>クレジットカード決済（Stripe）によります。ご注文時に決済が確定します。</p>
      <h2 className="phrase-breaks">
        <PhraseText text="商品の引渡し時期" />
      </h2>
      <p>
        デジタル商品のため、決済完了後ただちに<Link href="/premium/library/">購入者ページ</Link>でご利用いただけます。ポイント交換で取得した場合も、交換コードでの手続きが完了すればただちに同じ購入者ページでご利用いただけます。
      </p>
      <h2 className="phrase-breaks">
        <PhraseText text="返品・キャンセル（返金）について" />
      </h2>
      <p>
        デジタル商品の性質上、原則として返品・返金はお受けできません。ただし、商品に不具合がある場合は対応しますので、<Link href="/contact/">お問い合わせ</Link>より購入時のメールアドレスを添えてご連絡ください。
      </p>
      <h2 className="phrase-breaks">
        <PhraseText text="ポイント交換について" />
      </h2>
      <p>
        manapickポイント500ptでも商品と交換できます。ポイント画面で交換を申し込むと、対象商品に使える単回利用の100%割引コード（Stripe）を1つ発行し、残高から500ptを差し引きます。発行したコードは1回だけ使えます。交換の申し込み後は、コードの使用・未使用にかかわらず、差し引いたポイントは返還できません。
      </p>
      <h2 className="phrase-breaks">
        <PhraseText text="動作環境" />
      </h2>
      <p>最新のモダンブラウザ（スマートフォン対応）。</p>
    </InfoPage>
  );
}
