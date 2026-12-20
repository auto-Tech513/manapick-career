// 指示233拡張・career のデジタル商品（各500円）の商品ページ（/premium/<slug>/）・
// 購入者ページ・商店デジタル枠・ポイント交換UIで共通に使う商品情報。
// 文は content/premium-products.json の1か所だけに置く（C の文案差し替えはこの JSON の該当エントリのみ）。
// 有料本文はリポジトリに置かない（購入者配信の Worker の D1 にだけ置く。C-6 の範囲）。
import data from "@/content/premium-products.json";

export type PremiumProductPage = {
  slug: string;
  name: string;
  type: string;
  price: number;
  format: string;
  lead: string;
  audience: string;
  pains: string[];
  contents: string[];
  sampleTitle?: string;
  sampleNote?: string;
  sampleHead?: string[];
  sampleRows?: string[][];
  requirements: string[];
  can: string[];
  cannot: string[];
  free: string[];
  freeLinks: { href: string; label: string }[];
  /** true なら販売中：商品ページを索引対象にする（販売開始時に付ける） */
  onSale?: boolean;
};

export const premiumProducts = data.products as PremiumProductPage[];

// 購入ボタンの行き先（Stripe の Payment Link）。ここが唯一の置き場所（ai の lib/premium-products.ts と同型）。
// C-4（Stripe 商品・Payment Link の作成）が完了するまでは空のままにし、仮の ID や実在しないリンクは入れない。
// 空のあいだは購入ボタンを出さず、商品ページでは「準備中」と表示する。
// 作成後にやること：(1) ここへ live の Payment Link URL を slug をキーにして入れる
// (2) content/premium-products.json のその商品に "onSale": true を付ける。
// Payment Link の metadata には product=<slug> と site=career を入れること（C-4 の準備書どおり）。
export const PAYMENT_LINKS: Record<string, string> = {
  "career-shokumu-keirekisho-kit": "https://buy.stripe.com/cNi28ke1Cdth2d20oQ8AE0o",
  "career-taishoku-nyusha-checklist": "https://buy.stripe.com/5kQ28kbTuah5bNCfjK8AE0p"
};

export function paymentLink(slug: string) {
  const url = PAYMENT_LINKS[slug] ?? "";
  return /^https:\/\/buy\.stripe\.com\/[A-Za-z0-9_-]+$/.test(url) ? url : "";
}

export function premiumProduct(slug: string) {
  return premiumProducts.find((product) => product.slug === slug);
}

/** ポイント交換の対象商品（C-9。交換の実発行は Worker 対応表 C-8 とクーポン C-7 が前提） */
export const REDEEMABLE_SLUGS = premiumProducts.map((product) => product.slug);

/** ポイント交換の価格（確定仕様：500pt でプレミアム1点と交換） */
export const REDEEM_COST = 500;
