import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage } from "@/components/InfoPage";
import PremiumTrackedLink from "@/components/PremiumTrackedLink";
import { premiumProducts } from "@/lib/premium-products";
import { siteOpenGraph } from "@/lib/site";

// プレミアムの入口ページ（指示233拡張 C-3／C-10）。
// 商品カードから商品ページへのクリックで GA4 premium_entry_click（{product_slug, site, from}）を送る。
// 販売開始前（onSale でない商品）は索引対象にしない（ai の /premium/[product] と同じ扱い）。
export const metadata: Metadata = {
  title: "プレミアム（有料コンテンツ）",
  description: "manapick career の有料コンテンツのご案内です。購入者ページで読めるデジタル商品（各100円）を扱います。サイトの情報は今後も無料で公開します。",
  alternates: { canonical: "/premium/" },
  robots: { index: false, follow: false },
  openGraph: siteOpenGraph("/premium/")
};

export default function PremiumPage() {
  return (
    <InfoPage
      eyebrow="PREMIUM"
      title="プレミアム"
      path="/premium/"
      lead="サイトの情報は今までどおり全部無料です。有料で扱うのは、購入者ページで読めるデジタル商品（各100円）だけです。お金で買う以外に、毎日の閲覧や記事の共有でたまるポイント500ptでも交換できます。"
    >
      <section aria-labelledby="premium-products-title">
        <h2 id="premium-products-title">商品</h2>
        {premiumProducts.map((product) => (
          <article key={product.slug}>
            <p>{product.type}</p>
            <h3>{product.name}</h3>
            <p>{product.lead}</p>
            <p>
              <strong>{product.price.toLocaleString("ja-JP")}円</strong>（税込・1回払い）／ポイント500ptで交換可
            </p>
            <p>
              <PremiumTrackedLink href={`/premium/${product.slug}/`} eventName="premium_entry_click" eventParams={{ product_slug: product.slug, site: "career", from: "premium-index" }}>
                商品ページを見る
              </PremiumTrackedLink>
            </p>
          </article>
        ))}
      </section>
      <section aria-labelledby="premium-how-title">
        <h2 id="premium-how-title">買った後はどこで読めますか？</h2>
        <p>
          決済が終わると<Link href="/premium/library/">購入者ページ</Link>に移り、そのまま読めます。別の端末では、購入時のメールのリンクか、購入者ページのログインから開けます。本文は購入者ページで読む形式で、必要な箇所をコピーして使えます。
        </p>
        <p>
          ポイントの残高と交換は<Link href="/points/">ポイント画面</Link>で確認できます。
        </p>
      </section>
    </InfoPage>
  );
}
