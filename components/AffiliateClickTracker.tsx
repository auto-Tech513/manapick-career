"use client";
import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics";
/**
 * アフィリエイト（PR）リンクのクリックを affiliate_click として GA4 に送る（2026-11-24、決定キュー #74・■3 I-20）。
 * - 名前と引数は ai・license の affiliate_click と同じ：network（amazon／a8）・program（商品名・提供元）・placement（置き場所）。
 * - 対象は data-affiliate-network の付いたリンクだけ（/shop/ の Amazon リンク、記事の PR オファー）。
 * - 送信は gtag があるときだけ（GA4 の読み込み条件＝webdriver 判定は components/Analytics.tsx のまま）。
 * - 画面には何も描かない（document のクリックを捕まえるだけ）。
 * 2026-12-19 追加：オファー単位・ページ単位で集計できるよう、次の2引数を足した（既存の3引数は変えていない）。
 * - offer_id：リンクの data-affiliate-offer（PR オファーは content/pr-links.json の offerId、/shop/ は content/shop-products.ts の商品 id）。
 * - page_path：クリックされたページのパス（window.location.pathname）。
 * あわせて、送信を lib/analytics.ts の trackEvent 経由にそろえ、affiliate_click を CareerEvent の型へ登録した。
 */
export default function AffiliateClickTracker() {
  useEffect(() => {
    const click = (event: MouseEvent) => {
      const anchor = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[data-affiliate-network]") : null;
      if (!anchor) return;
      trackEvent("affiliate_click", {
        network: anchor.dataset.affiliateNetwork ?? "",
        program: anchor.dataset.affiliateProgram ?? "",
        placement: anchor.dataset.affiliatePlacement ?? "",
        offer_id: anchor.dataset.affiliateOffer ?? "",
        page_path: window.location.pathname
      });
    };
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  }, []);
  return null;
}
