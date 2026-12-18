import type { ReactElement } from "react";
import { ArrowUpRight } from "@/components/LucideIcons";
import { PhraseText } from "./PhraseTitle";
import prLinks from "@/content/pr-links.json";

/**
 * 記事ページ（EditorialArticle）で使っている PR オファー枠の共有部品。
 * 表示の正本は記事ページの既存形（.learning-offer / .article-pr-notice の共通CSS）で、
 * 職業ページ・ドシエでも同じ形を使うために切り出した（2026-12-11 アフィリエイト流用）。
 * どのオファーを出すかは content/pr-links.json の placements（パス単位）が正本。
 */
export function prOfferAsides(pathname: string): ReactElement[] {
  const offers = prLinks.enabled ? prLinks.items.filter((offer) => offer.placements.includes(pathname)) : [];
  return offers.map((offer) => <aside className="learning-offer" key={offer.offerId} aria-label={`${offer.provider}のPR情報`}><span>PR</span><div><h2 className="phrase-breaks"><PhraseText text={offer.label} /></h2><p>{offer.description}</p><small>{offer.disclosure}</small><p className="offer-caution">価格・無料体験・給付対象・申込条件は、リンク先の公式表示が最新です。</p></div><a href={offer.url} target="_blank" rel="sponsored nofollow noopener noreferrer" data-affiliate-network={offer.network.includes("Amazon") ? "amazon" : offer.network.includes("楽天") ? "rakuten" : "a8"} data-affiliate-program={offer.provider} data-affiliate-placement="article-pr-offer" data-affiliate-offer={offer.offerId}>詳細と費用を公式ページで確認 <ArrowUpRight aria-hidden="true" /></a></aside>);
}

export function PrOfferNotice({ pathname }: { pathname: string }) {
  if (!prLinks.enabled || !prLinks.items.some((offer) => offer.placements.includes(pathname))) return null;
  return <p className="article-pr-notice"><strong>PRを含みます</strong> 記事の結論・掲載順・比較結果は、広告と切り分けて編集しています。</p>;
}

/** 開示文＋全オファーをまとめて出す（職業ページ・ドシエ用）。 */
export function PrOffers({ pathname }: { pathname: string }) {
  const asides = prOfferAsides(pathname);
  if (!asides.length) return null;
  return <><PrOfferNotice pathname={pathname} />{asides}</>;
}
