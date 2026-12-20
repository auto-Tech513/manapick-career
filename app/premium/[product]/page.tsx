import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { InfoPage } from "@/components/InfoPage";
import PremiumTrackedLink from "@/components/PremiumTrackedLink";
import { paymentLink, premiumProduct, premiumProducts } from "@/lib/premium-products";
import { siteOpenGraph } from "@/lib/site";

// デジタル商品の商品ページ（指示233拡張 C-3／C-10）。ai の app/premium/[product]/page.tsx を
// career の既存部品（InfoPage）の範囲で移植したもの。新しい色・レイアウトは作らない。
// - 文案の正本は content/premium-products.json（C の文案差し替えはこの JSON の該当エントリのみ）。
// - 購入ボタンは lib/premium-products.ts の PAYMENT_LINKS に URL が入るまで出さない（空なら「準備中」。C-4 待ち）。
// - 購入ボタンのクリックで GA4 premium_buy_click（{product_slug, site}）を送る。
// - 販売開始前は noindex（onSale で切り替え。ai と同じ扱い）。広告は置かない。
export const dynamicParams = false;

export function generateStaticParams() {
  return premiumProducts.map((product) => ({ product: product.slug }));
}

type Props = { params: Promise<{ product: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { product: slug } = await params;
  const product = premiumProduct(slug);
  if (!product) return {};
  return {
    title: `${product.name}（${product.price}円）`,
    description: product.lead,
    alternates: { canonical: `/premium/${product.slug}/` },
    robots: product.onSale ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: siteOpenGraph(`/premium/${product.slug}/`)
  };
}

export default async function PremiumProductPage({ params }: Props) {
  const { product: slug } = await params;
  const product = premiumProduct(slug);
  if (!product) notFound();
  const buyUrl = paymentLink(product.slug);
  const price = product.price.toLocaleString("ja-JP");
  const others = premiumProducts.filter((p) => p.slug !== product.slug);
  return (
    <InfoPage eyebrow="PREMIUM" title={product.name} path={`/premium/${product.slug}/`} lead={product.lead}>
      <section aria-labelledby="premium-buy-heading">
        <h2 id="premium-buy-heading">価格と形式</h2>
        <p>
          <strong>{price}円</strong>
        </p>
        <p>税込・1回払い。商品代金以外の必要料金はありません（閲覧の通信料はお客様のご負担です）。</p>
        <p>形式：{product.format}</p>
        <p>manapickポイント500ptでも交換できます（交換は<Link href="/points/">ポイント画面</Link>から）。</p>
      </section>
      {buyUrl ? (
        <p>
          <PremiumTrackedLink href={buyUrl} rel="nofollow noopener" eventName="premium_buy_click" eventParams={{ product_slug: product.slug, site: "career" }}>
            購入する（{price}円・税込）
          </PremiumTrackedLink>
        </p>
      ) : (
        <p role="status">
          <strong>準備中（販売開始前）</strong>
          販売はまだ始めていません。開始の案内は<Link href="/premium/">プレミアムの入口ページ</Link>とポイント画面に載せます。
        </p>
      )}
      <section aria-labelledby="premium-who-heading">
        <h2 id="premium-who-heading">こんな困りごとのための商品です</h2>
        <p>{product.audience}</p>
        <ul>
          {product.pains.map((pain) => (
            <li key={pain}>{pain}</li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="premium-contents-heading">
        <h2 id="premium-contents-heading">中身</h2>
        <ul>
          {product.contents.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
      {product.sampleHead?.length && product.sampleRows?.length ? (
        <section aria-labelledby="premium-sample-heading">
          <h2 id="premium-sample-heading">{product.sampleTitle ?? "無料サンプル"}</h2>
          <table>
            <thead>
              <tr>
                {product.sampleHead.map((cell) => (
                  <th scope="col" key={cell}>
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {product.sampleRows.map((row, index) => (
                <tr key={index}>
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {product.sampleNote ? <p>{product.sampleNote}</p> : null}
        </section>
      ) : null}
      <section aria-labelledby="premium-req-heading">
        <h2 id="premium-req-heading">使う前に（注意事項）</h2>
        <ul>
          {product.requirements.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="premium-can-heading">
        <h2 id="premium-can-heading">買った人ができること・できないこと</h2>
        <h3>できること</h3>
        <ul>
          {product.can.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <h3>できないこと</h3>
        <ul>
          {product.cannot.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="premium-free-heading">
        <h2 id="premium-free-heading">無料で読めるものとの関係</h2>
        {product.free.map((item) => (
          <p key={item}>{item}</p>
        ))}
        {product.freeLinks.map((link) => (
          <p key={link.href}>
            <Link href={link.href}>{link.label}</Link>
          </p>
        ))}
      </section>
      <section aria-labelledby="premium-others-heading">
        <h2 id="premium-others-heading">他の商品</h2>
        <ul>
          {others.map((p) => (
            <li key={p.slug}>
              <Link href={`/premium/${p.slug}/`}>
                {p.name}（{p.price.toLocaleString("ja-JP")}円・税込）
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="premium-terms-heading">
        <h2 id="premium-terms-heading">購入前にご確認ください</h2>
        <h3>返金はできますか？</h3>
        <p>
          原則として返金はお受けしていません。本文が読めないなどの不具合のときは、やり直しか返金で対応します。購入時のメールアドレスから<Link href="/contact/">お問い合わせ</Link>ください。
        </p>
        <h3>買った後はどこで読めますか？</h3>
        <p>
          決済が終わると<Link href="/premium/library/">購入者ページ</Link>に移り、そのまま読めます。別の端末では、購入時のメールのリンクか、購入者ページのログインから開けます。
        </p>
        <h3>販売事業者の表示</h3>
        <p>販売事業者・支払い方法・返品の扱いなどは、<Link href="/tokushoho/">特定商取引法に基づく表記</Link>のページに載せています。</p>
      </section>
    </InfoPage>
  );
}
