import { PhraseText } from "./PhraseTitle";
import Link from "next/link";
import { ArrowRight, BookOpenText, CalendarDays, Newspaper } from "@/components/LucideIcons";
import { guides, newsItems } from "@/content/editorial";
import { newsTopic } from "@/lib/news-topics";

export function EditorialPreview() {
  return <section className="editorial-preview" aria-labelledby="editorial-preview-title">
    <div className="editorial-preview-head"><div><span className="eyebrow">guide &amp; newsroom</span><h2 id="editorial-preview-title" className="phrase-breaks"><PhraseText text="読んで終わらず、次の確認へ。" /></h2><p>{newsItems.length ? "ガイドは判断の手順、ニュースは公表資料の意味と限界を解説します。いずれも出典と記録日を表示します。" : "ガイドは判断の手順を整理します。ニュースは、出典と掲載条件の記録がある記事を案内します。"}</p></div><div className="editorial-preview-actions"><Link href="/guide/">ガイド一覧 <ArrowRight aria-hidden="true" /></Link><Link href="/news/">{newsItems.length ? "ニュース一覧" : "ニュース公開状況"} <ArrowRight aria-hidden="true" /></Link></div></div>
    <div className="editorial-preview-grid">
      <Link className="featured-guide" href={`/guide/${guides[0].slug}/`}><span className="editorial-card-icon"><BookOpenText aria-hidden="true" /></span><span className="editorial-card-kicker">{guides[0].category}・読む/試す {guides[0].readMinutes}分</span><strong className="phrase-breaks"><PhraseText text={guides[0].title} /></strong><p>{guides[0].answer}</p><em>ガイドを読む <ArrowRight aria-hidden="true" /></em></Link>
      <div className="news-preview-list">{newsItems.length
        ? newsItems.slice(0, 3).map((item) => <Link key={item.slug} href={`/news/${item.slug}/`}><span className="editorial-card-icon"><Newspaper aria-hidden="true" /></span><span><small>{newsTopic(item)}</small><strong className="phrase-breaks"><PhraseText text={item.title} /></strong><em><CalendarDays aria-hidden="true" />{item.publishedAt}</em></span><ArrowRight aria-hidden="true" /></Link>)
        : <Link href="/news/"><span className="editorial-card-icon"><Newspaper aria-hidden="true" /></span><span><small>公開前確認中</small><strong>公開条件を満たす記事を案内します。</strong><em><CalendarDays aria-hidden="true" />自動公開なし</em></span><ArrowRight aria-hidden="true" /></Link>}</div>
    </div>
  </section>;
}
