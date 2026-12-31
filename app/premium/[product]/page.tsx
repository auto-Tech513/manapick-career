/* 自動で配った物。正本は ops/kit/premium（直すときは正本を直して deploy.py） */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { paymentLink, premiumProduct, premiumProducts } from "@/lib/premium-products";
import { PremiumTrial } from "@/components/premium/PremiumApp";
import { Lines, PremiumShow, type Fold } from "@/components/premium/PremiumShow";
import samples from "@/components/premium/samples.json";
import { viewOf } from "@/components/premium/view";
import { siteOpenGraph } from "@/lib/site";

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

/* 見せ方（以下は deploy.py が書く） */
const INDEX = "プレミアム";
const USE = { site: "career", points: "/points/", library: "/premium/library/", refund: <>デジタルの商品のため、原則として返金はできません。開けない・こわれているなどの不具合のときは、直すか、返金で対応します。買ったときのメールアドレスを添えて<a href="/contact/">お問い合わせ</a>ください。</> };

export default async function PremiumProductPage({ params }: Props) {
  const { product: slug } = await params;
  const product = premiumProduct(slug);
  const v = viewOf(slug);
  if (!product || !v) notFound();
  const buyUrl = paymentLink(slug), name = product.name;
  const LEAF = v.cover.join(" "), PATH = v.path;
  void PATH;
  const mates = premiumProducts.filter((p) => p.slug !== slug).map((p) => ({ view: viewOf(p.slug)!, href: `/premium/${p.slug}/` }));
  const folds: Fold[] = [{ title: "どんな商品か", body: <><p>{product.lead}</p><p>{product.audience}</p><p>形式：{product.format}</p></> }, { title: "中身をぜんぶ見る", body: <><Lines items={product.contents} /></> }, { title: "必要なもの・動作の前提", body: <Lines items={product.requirements} /> }, { title: "できること・できないこと", body: <><p>できること</p><Lines items={product.can} /><p>できないこと</p><Lines items={product.cannot} /></> }, { title: "無料で読めるものとの違い", body: <><Lines items={product.free} />{product.freeLinks.map((l) => <p key={l.href}><a href={l.href}>{l.label}</a></p>)}</> }];
  const legal = <p style={{ marginTop: 12 }}>販売する人・支払い方法・引き渡しの時期などは、<a href="/tokushoho/">特定商取引法に基づく表記</a>をご覧ください。責任者の氏名・所在地・電話番号は、請求があれば遅滞なく開示します。</p>;
  return <><div className="page-shell"><nav className="crumb" aria-label="パンくずリスト"><Link href="/">トップ</Link><span aria-hidden="true">／</span>{LEAF ? <><Link href="/premium/">{INDEX}</Link><span aria-hidden="true">／</span><span aria-current="page">{LEAF}</span></> : <span aria-current="page">{INDEX}</span>}</nav><PremiumShow v={v} name={name} buyUrl={buyUrl} use={USE} trial={<PremiumTrial slug={slug} body={(samples as Record<string, string>)[slug] ?? ""} />} folds={folds} legal={legal} mates={mates} /></div></>;
}
