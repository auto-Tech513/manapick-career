import type { Metadata } from "next";
import Link from "next/link";
import { AdFreeScreen } from "@/components/AdFreeScreen";
import { PhraseText } from "@/components/PhraseTitle";

// レイアウトの robots（index, follow）と googleBot（index）が 404 にも出て、Next.js 既定の noindex と食い違っていた。
// 404 は明示的に noindex, follow にする（本家 manapick と同じ。seo-1205 項目10、2026-12-05）。
export const metadata: Metadata = {
  robots: { index: false, follow: true, googleBot: { index: false, follow: true } },
};

export default function NotFound() {
  return <div className="page-shell">
    {/* 404 では AdSense を読み込まない（2026-11-26） */}
    <AdFreeScreen />
    <div className="e404">
      <p className="e404-code">404</p>
      <h1 className="phrase-breaks"><PhraseText text="この駅には、ページがありません。" /></h1>
      <p className="e404-lead">指定されたページは、移動または削除された可能性があります。職業を探す場合は職業名録へ、迷った場合は入口案内をご利用ください。</p>
      <p className="e404-actions">
        <Link className="button primary" href="/all/">職業を探す</Link>
        <Link className="button secondary" href="/route/">入口案内へ</Link>
        <Link className="button secondary" href="/">トップへ戻る</Link>
      </p>
    </div>
  </div>;
}
