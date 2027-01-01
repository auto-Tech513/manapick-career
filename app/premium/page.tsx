/* 自動で配った物。正本は ops/kit/premium（直すときは正本を直して deploy.py） */
import type { Metadata } from "next";
import Link from "next/link";
import { paymentLink, premiumProducts } from "@/lib/premium-products";
import { PremiumShelf } from "@/components/premium/PremiumShow";
import { viewOf } from "@/components/premium/view";
import { siteOpenGraph } from "@/lib/site";

export const metadata: Metadata = {
  title: "プレミアム（有料コンテンツ）",
  description: "manapick career の有料コンテンツのご案内です。購入者ページで読めるデジタル商品（各100円）を扱います。サイトの情報は今後も無料で公開します。",
  alternates: { canonical: "/premium/" },
  openGraph: siteOpenGraph("/premium/")
};










/* 見せ方（以下は deploy.py が書く） */
const INDEX = "プレミアム";
const LEAF = "" as string, PATH = "/premium/";
const USE = { site: "career", points: "/points/", library: "/premium/library/", refund: <>デジタルの商品のため、原則として返金はできません。開けない・こわれているなどの不具合のときは、直すか、返金で対応します。買ったときのメールアドレスを添えて<a href="/contact/">お問い合わせ</a>ください。</> };
const LEAD = "書類と手続きを、最後まで終わらせるための道具です。";
const PRODUCTS = premiumProducts.map((p) => ({ view: viewOf(p.slug)!, href: `/premium/${p.slug}/`, selling: Boolean(paymentLink(p.slug)) }));
const FOLDS = [
  { title: "無料で読めるものは、減りませんか", body: <p>無料のページは、これからも登録なし・0円のままです。有料の商品を作るために、無料の内容を減らすことはしません。</p> },
  { title: "買った後は、どこで使えますか", body: <p>支払いが終わると、購入者ページが開きます。別の端末では、買ったときのメールのリンクか、<Link href="/premium/library/">購入者ページ</Link>のログインから開けます（ログインは30日間続きます）。</p> },
  { title: "返金はできますか", body: <p>デジタルの商品のため、原則としてできません。開けない・こわれているなどの不具合のときは、直すか、返金で対応します。<a href="/contact/">お問い合わせ</a>ください。</p> },
  { title: "入れた内容は、どこかに送られますか", body: <p>送りません。答えた記録や書いた文は、使っている端末の中だけに残ります。端末やブラウザを変えると、引きつがれません。</p> }
];

export default function PremiumPage() {
  void PATH;
  return <><div className="page-shell"><nav className="crumb" aria-label="パンくずリスト"><Link href="/">トップ</Link><span aria-hidden="true">／</span>{LEAF ? <><Link href="/premium/">{INDEX}</Link><span aria-hidden="true">／</span><span aria-current="page">{LEAF}</span></> : <span aria-current="page">{INDEX}</span>}</nav><PremiumShelf use={USE} lead={LEAD} products={PRODUCTS} folds={FOLDS} /></div></>;
}
