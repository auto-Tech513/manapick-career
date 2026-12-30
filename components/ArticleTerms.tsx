import css from "./ArticleTerms.module.css";
import { articleTerms } from "@/lib/article-terms";

/** この記事に出てくる言葉の説明。記事に出てこない言葉は出さず、2語に満たないときは欄ごと出さない */
export default function ArticleTerms({ title, body }: { title: string; body: string }) {
  const terms = articleTerms(title, body);
  if (terms.length < 2) return null;
  return (
    <section className={css.wrap} aria-labelledby="article-terms-title">
      <h2 className={css.title} id="article-terms-title">この記事に出てくる言葉</h2>
      <dl className={css.list}>
        {terms.map((t) => (
          <div key={t.term}>
            <dt>{t.href ? <a href={t.href}>{t.term}</a> : t.term}</dt>
            <dd>{t.def}</dd>
          </div>
        ))}
      </dl>
      <p className={css.more}><a href="/glossary/">用語集をひらく</a></p>
    </section>
  );
}
