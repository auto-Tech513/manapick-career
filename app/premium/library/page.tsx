import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";
import PremiumLibrary from "@/components/PremiumLibrary";
import { premiumProducts } from "@/lib/premium-products";
import { siteOpenGraph } from "@/lib/site";

// 購入者ページの「器」（指示233拡張 C-3。ai の app/premium/library/page.tsx を career の部品で移植）。
// - 本文を含まない静的なページ。本文は購入者配信の Worker（premium-api.manapick.app）から Cookie つきで取る。
// - 検索に出さない（noindex）。広告は置かない。
export const metadata: Metadata = {
  title: "購入者ページ",
  description: "manapick career の有料コンテンツの購入者向けページです。",
  alternates: { canonical: "/premium/library/" },
  robots: { index: false, follow: false },
  openGraph: siteOpenGraph("/premium/library/")
};

export default function PremiumLibraryPage() {
  const products = premiumProducts.map(({ slug, name, lead }) => ({ slug, name, desc: lead }));
  return (
    <InfoPage eyebrow="LIBRARY" title="購入者ページ" path="/premium/library/" lead="購入した商品の本文を読むページです。このページに広告はありません。">
      <PremiumLibrary products={products} />
      <section aria-labelledby="premium-library-contact">
        <h2 id="premium-library-contact">購入・返金・領収書について</h2>
        <p>
          購入した内容・返金・領収書についての質問は、購入時のメールアドレスから<a href="/contact/">お問い合わせ</a>ください。
        </p>
      </section>
    </InfoPage>
  );
}
