import { applyAmazonTag } from "./amazon-link.mjs";
import affiliate from "../content/affiliate-settings.json";
const hosts = new Set(["manapick.app", "ai.manapick.app", "license.manapick.app", "career.manapick.app", "company.manapick.app"]);
/**
 * Network rule (2026-11-01): sister-site links carry no UTM parameters.
 * Referrals between the five manapick sites are read from each site's GA4
 * referrer data instead. Third-party URLs are never altered here.
 * The source/content arguments are kept for call-site compatibility.
 */
export function networkUrl(href: string, source: string, content: string) {
  void source;
  void content;
  const url = new URL(href);
  if (!hosts.has(url.hostname)) return href;
  return url.toString();
}
/** Tracking IDs live only in affiliate-settings.json; preserve the configured value until supplied by the owner. */
export function amazonUrl(href: string): string {
  return applyAmazonTag(href, affiliate.amazonTag);
}
/**
 * 楽天市場の検索結果へのアフィリエイトリンク（rev-1204、2026-12-05）。登録 ID は affiliate-settings.json の rakutenAffiliateId
 * （記事の PR 枠 content/pr-links.json と同じ ID）。形は license・company の rakutenSearchUrl と同じ hgc 形式で、短縮URL は作らない。
 * 商品ページではなく検索結果へのリンクなので、画面では「楽天市場で探す」と書く。
 */
export function rakutenSearchUrl(query: string): string {
  const search = `https://search.rakuten.co.jp/search/mall/${query.split(" ").map(encodeURIComponent).join("+")}/`;
  return `https://hb.afl.rakuten.co.jp/hgc/${affiliate.rakutenAffiliateId}/?pc=${encodeURIComponent(search)}&link_type=text&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6InRleHQiLCJjb2wiOjF9`;
}
