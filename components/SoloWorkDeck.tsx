import Link from "next/link";
import data from "@/content/solo-work.json";
import css from "./SoloWorkDeck.module.css";

/** ひとりで始める仕事24のカード（ガイド hitori-shigoto-24-guide 専用）。中身は content/solo-work.json */
type Item = { name: string; who: string; first: string; again: string; care?: string; home?: boolean; job?: [string, string] };
const groups = data as { id: string; label: string; lead: string; items: Item[] }[];
const total = groups.reduce((a, g) => a + g.items.length, 0);
const start = (gi: number) => groups.slice(0, gi).reduce((a, g) => a + g.items.length, 0);

const ICON: Record<string, React.ReactNode> = {
  paper: <><path d="M10 5h15l7 7v23H10z" /><path d="M25 5v7h7M15 19h12M15 25h12M15 31h7" /></>,
  shop: <><path d="M6 16l3-9h22l3 9M8 16v18h24V16" /><path d="M6 16c0 5 7 5 7 0 0 5 7 5 7 0 0 5 7 5 7 0 0 5 7 5 7 0M17 34v-9h6v9" /></>,
  town: <><path d="M5 19L20 7l15 12M9 16v18h22V16" /><path d="M20 29c-4-3-6-5-6-7a3 3 0 016-1 3 3 0 016 1c0 2-2 4-6 7z" /></>,
  teach: <><path d="M20 10L4 17l16 7 16-7zM10 20v8c5 5 15 5 20 0v-8M36 17v10" /></>,
  make: <><path d="M8 32l3-9L27 7l6 6-16 16zM23 11l6 6M8 32l9-3" /></>,
  word: <><path d="M6 8h28v19H19l-8 7v-7H6z" /><path d="M13 15h14M13 20h9" /></>,
};

export default function SoloWorkDeck() {
  return (
    <div className={css.deck}>
      <div className={css.cover}>
        <p><b>{total}</b><span>の仕事</span></p>
        <nav aria-label="分野から選ぶ">{groups.map((g) => <a key={g.id} href={`#solo-${g.id}`}><svg viewBox="0 0 40 40" aria-hidden="true">{ICON[g.id]}</svg>{g.label}</a>)}</nav>
        <div className={css.key} role="list">{[["who", "だれに"], ["first", "最初の1件"], ["again", "また頼まれる理由"]].map(([k, t]) => <span role="listitem" key={k}><i data-k={k} aria-hidden="true" />{t}</span>)}</div>
      </div>
      {groups.map((g, gi) => (
        <section key={g.id} id={`solo-${g.id}`} className={css.group} aria-labelledby={`solo-h-${g.id}`}>
          <div className={css.head}>
            <h3 id={`solo-h-${g.id}`}>{g.label}</h3>
            <span className={css.range}>{start(gi) + 1}〜{start(gi) + g.items.length}</span>
            <p>{g.lead}</p>
          </div>
          <ol className={css.row} tabIndex={0} aria-label={`${g.label}の仕事。横に動かせます`}>
            {g.items.map((it, i) => (
              <li key={it.name}>
                <div className={css.title}><span>{start(gi) + i + 1}</span><h4>{it.name}</h4></div>
                {it.home ? <em>家でできる</em> : null}
                <dl>
                  <div data-k="who"><dt>だれに</dt><dd>{it.who}</dd></div>
                  <div data-k="first"><dt>最初の1件</dt><dd>{it.first}</dd></div>
                  <div data-k="again"><dt>また頼まれる理由</dt><dd>{it.again}</dd></div>
                </dl>
                {it.care ? <p className={css.care}><b>先に確認</b>{it.care}</p> : null}
                {it.job ? <Link prefetch={false} href={it.job[1]}>近い仕事：{it.job[0]}</Link> : null}
              </li>
            ))}
          </ol>
        </section>
      ))}
      <p className={css.note}>編集部が考えた仕事の例です。収入や、仕事がとれることを約束するものではありません。</p>
    </div>
  );
}
