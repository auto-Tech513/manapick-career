import Link from "next/link";
import PremiumTrackedLink from "@/components/PremiumTrackedLink";
import { premiumProducts } from "@/lib/premium-products";

// manapi商店のデジタル商品枠（指示233拡張 C-11）。
// 既存の物理商品（Amazon・楽天のアフィリエイト商品）とは別の枠として、商店ページの既存の
// セクション様式（career-shop-scene／career-shop-scene-head／ce-pgrid）に合わせて置く。
// 物理商品と区別がつくよう、カードには「デジタル商品」の札と「発送はありません」を必ず出す。
// 商品情報の正本は content/premium-products.json（lib/premium-products.ts 経由）で、
// 物理商品の content/shop-products.ts には混ぜない（scripts/check-shop.mjs の物理商品前提の検査を壊さないため）。
export default function ShopDigitalSection() {
  if (!premiumProducts.length) return null;
  return (
    <section className="career-shop-scene" id="digital" aria-label="デジタル商品">
      <div className="career-shop-scene-head">
        <h2 className="phrase-breaks">デジタル商品（manapick career の有料コンテンツ）</h2>
        <p>
          こちらは物販ではなく、購入者ページで本文を読むデジタル商品です。発送はありません。価格は各500円（税込）で、manapickポイント500ptでも交換できます。販売と交換の開始は、各商品ページとポイント画面の案内に従います。
        </p>
      </div>
      <div className="ce-pgrid">
        {premiumProducts.map((product) => (
          <article className="ce-prod no-image" id={`digital-${product.slug}`} key={product.slug}>
            <span className="pr">デジタル商品・発送なし</span>
            <div className="bd">
              <div className="cat">{product.type}</div>
              <h3 className="phrase-breaks">{product.name}</h3>
              <p className="hook">{product.format}</p>
              <div className="pz">
                <b className="num">{product.price.toLocaleString("ja-JP")}円</b>
                <small>税込・1回払い。またはポイント500ptで交換</small>
              </div>
              <PremiumTrackedLink className="buy" href={`/premium/${product.slug}/`} eventName="premium_entry_click" eventParams={{ product_slug: product.slug, site: "career", from: "shop" }}>
                <span className="buy-long">商品ページを見る</span>
                <span className="buy-short">商品ページ</span>
              </PremiumTrackedLink>
              <p>
                <Link href="/premium/library/">購入者ページ（購入後に本文を読む）</Link>
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
