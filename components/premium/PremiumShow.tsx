import type { CSSProperties, ReactNode } from "react";
import { Coin, Cover, Glyph } from "./PremiumArt";
import { TrackLink } from "./TrackLink";
import { VIEWS, type View } from "./view";
import s from "./Premium.module.css";

// 一覧（棚）と商品ページの見せ方。正本は ops/kit/premium。詳しい説明・注意・特商法は、各サイトが持つ文を folds と legal で渡す。
export type SiteUse = { site: string; points: string; library: string; refund: ReactNode };
export type Fold = { title: string; body: ReactNode; open?: boolean };
const look = (v: View) => ({ "--b": v.theme[0], "--f": v.theme[1], "--a": v.theme[2], "--t": v.theme[3], "--on": v.theme[0] === "#f2bd00" ? "#1a1a1a" : v.theme[0] }) as CSSProperties;

function Book({ v, big }: { v: View; big?: boolean }) {
  return <span className={big ? s.bookBig : s.book}><Cover v={v} className={s.cover} /><Coin className={s.coin} /></span>;
}

function Stats({ v }: { v: View }) {
  return <ul className={s.stats}>{v.stats.map(([a, b]) => <li key={a}><b>{a}</b><span>{b}</span></li>)}</ul>;
}

export function BuyBox({ v, buyUrl, use, place }: { v: View; buyUrl: string; use: SiteUse; place: string }) {
  return (
    <div className={s.buy}>
      {buyUrl ? (
        <TrackLink className={s.buyBtn} href={buyUrl} event="premium_buy_click" params={{ product_slug: v.slug, price_yen: 100, placement: place }}>100円で手に入れる</TrackLink>
      ) : (
        <p className={s.soon} role="status">もうすぐ発売します。<br />下の「お試し」は、いま無料で使えます。</p>
      )}
      <p className={s.buyNote}>{buyUrl ? <>税込・1回だけの支払い（{v.each}）。カードなどで払うと、すぐ使えます。</> : <>発売後の値段：100円（税込・1回だけの支払い）</>}</p>
      {use.points && buyUrl ? <a className={s.pt} href={use.points}>ポイントをためた人は、500ptで交換できます</a> : null}
    </div>
  );
}

/** 一覧 */
export function PremiumShelf({ use, lead, products, more, folds }: { use: SiteUse; lead: string; products: { view: View; href: string; selling: boolean }[]; more?: ReactNode; folds: Fold[] }) {
  const others = VIEWS.filter((v) => v.site !== use.site && v.site !== "company");
  return (
    <div className={s.wrap}>
      <header className={s.top}>
        <div>
          <h1 className={s.h1}>100円で、すぐ使える。</h1>
          <p className={s.topLead}>{lead}</p>
          <ul className={s.easy}><li>先に無料で試せる</li><li>買ったら、すぐ開ける</li><li>1回払うだけ</li></ul>
        </div>
        <div className={s.fan} data-n={products.length} aria-hidden="true">{products.map(({ view }) => <Cover key={view.slug} v={view} className={s.cover} />)}<Coin className={s.coin} /></div>
      </header>

      <div className={s.shelf}>
        {products.map(({ view: v, href, selling }) => (
          <article className={s.item} key={v.slug} style={look(v)} id={v.slug}>
            <a className={s.itemArt} href={href} tabIndex={-1} aria-hidden="true"><Book v={v} /></a>
            <div className={s.itemText}>
              <h2 className={s.itemTitle}><small>{v.cover.join(" ")}</small>{v.catch}</h2>
              <p className={s.itemSub}>{v.sub}</p>
              <div className={s.turn}><p>{v.now}</p><ul>{v.then.map((t) => <li key={t}>{t}</li>)}</ul></div>
              <Stats v={v} />
              <div className={s.acts}>
                <TrackLink className={s.go} href={`${href}#try`} event="premium_entry_click" params={{ product_slug: v.slug, from: "premium_index", to: "try" }}>無料で試す</TrackLink>
                <TrackLink className={s.see} href={href} event="premium_entry_click" params={{ product_slug: v.slug, from: "premium_index", to: "page" }}>中身と買い方を見る</TrackLink>
                <span className={s.price}><b>100</b>円{selling ? null : <small>もうすぐ発売</small>}</span>
              </div>
            </div>
          </article>
        ))}
      </div>
      {more}
      <How use={use} />
      <section className={s.sec}>
        <h2 className={s.h2}>ほかのサイトの100円</h2>
        <ul className={s.row}>{others.map((v) => <li key={v.slug}><a href={`${v.origin}${v.path}`}><Cover v={v} className={s.cover} /><b>{v.cover.join(" ")}</b><span>{v.catch}</span></a></li>)}</ul>
      </section>
      <Folds title="買う前に知っておくこと" folds={folds} />
    </div>
  );
}

function How({ use }: { use: SiteUse }) {
  return (
    <section className={s.sec}>
      <h2 className={s.h2}>買い方は、3つだけ</h2>
      <ol className={s.how}>
        <li><Glyph name="search" /><b>無料で試す</b><p>商品のページで、買った後と同じ画面を少しだけ使えます。</p></li>
        <li><span className={s.howCoin}><Coin /></span><b>100円を払う</b><p>決済はStripe（決済の会社）の画面です。カード番号は、このサイトには残りません。</p></li>
        <li><Glyph name="phone" /><b>そのまま使う</b><p>支払いが終わると、購入者ページが開きます。別の端末では、買ったときのメールから開けます。</p></li>
      </ol>
      {use.points ? (
        <a className={s.ptBar} href={use.points}><b>お金を使わない方法もあります</b><span>サイトを見ると1日5pt、記事を共有すると1件5pt。500ptで、好きな商品1つと交換できます。</span><em>いまのポイントを見る</em></a>
      ) : null}
      <p className={s.owned}>もう買った人は <a href={use.library}>購入者ページを開く</a></p>
    </section>
  );
}

function Folds({ title, folds }: { title: string; folds: Fold[] }) {
  return <section className={s.sec}><h2 className={s.h2}>{title}</h2><div className={s.folds}>{folds.map((f) => <details key={f.title} open={f.open}><summary>{f.title}</summary><div>{f.body}</div></details>)}</div></section>;
}

/** 商品ページ */
export function PremiumShow({ v, name, buyUrl, use, trial, folds, legal, mates }: { v: View; name: string; buyUrl: string; use: SiteUse; trial: ReactNode; folds: Fold[]; legal: ReactNode; mates: { view: View; href: string }[] }) {
  const max = v.volume ? Math.max(...v.volume.rows.map((r) => r[1])) : 1;
  return (
    <div className={s.wrap} style={look(v)}>
      <header className={s.hero}>
        <Book v={v} big />
        <div className={s.heroText}>
          <h1 className={s.h1}><small>{name}</small>{v.catch}</h1>
          <p className={s.heroSub}>{v.sub}</p>
          <BuyBox v={v} buyUrl={buyUrl} use={use} place="hero" />
          <a className={s.toTry} href="#try">先に無料で試す</a>
        </div>
        <Stats v={v} />
      </header>

      <section className={s.sec}>
        <h2 className={s.h2}>買うと、こう変わります</h2>
        <div className={s.change}>
          <div className={s.before}><b>いま</b><p>{v.now}</p></div>
          <div className={s.after}><b>買ったあと</b><ul>{v.then.map((t) => <li key={t}><Glyph name="check" />{t}</li>)}</ul></div>
        </div>
      </section>

      <section className={s.sec} id="try">
        <h2 className={s.h2}>{v.tryTitle}</h2>
        <p className={s.lead}>{v.tryLead}</p>
        <div className={s.trial}><p className={s.trialTag}>無料のお試し</p>{trial}</div>
        <div className={s.trialEnd}><p><b>続きは、100円で全部使えます。</b>{v.stats.map((x) => x[0]).join("・")}</p><BuyBox v={v} buyUrl={buyUrl} use={{ ...use, points: "" }} place="after-trial" /></div>
      </section>

      <section className={s.sec}>
        <h2 className={s.h2}>入っているもの</h2>
        <ul className={s.gets}>{v.gets.map(([i, t, d]) => <li key={t}><Glyph name={i} /><b>{t}</b><p>{d}</p></li>)}</ul>
        {v.volume ? (
          <figure className={s.vol}><figcaption>{v.volume.title}</figcaption>{v.volume.rows.every((r) => r[1] === max) ? <div className={s.even}>{v.volume.rows.map(([l, n]) => <span key={l}>{l}<b>{n}{v.volume?.unit}</b></span>)}</div> : v.volume.rows.map(([l, n]) => <div key={l}><span>{l}</span><i style={{ width: `${(n / max) * 100}%` }} /><b>{n}{v.volume?.unit}</b></div>)}</figure>
        ) : null}
      </section>

      <section className={s.sec}>
        <h2 className={s.h2}>合う人・合わない人</h2>
        <div className={s.who}><div><b>こんな人に</b><ul>{v.fit.map((t) => <li key={t}>{t}</li>)}</ul></div><div data-no=""><b>合わない人</b><ul>{v.unfit.map((t) => <li key={t}>{t}</li>)}</ul></div></div>
      </section>

      <section className={s.last}><Book v={v} /><div><p className={s.lastCatch}>{v.catch}</p><BuyBox v={v} buyUrl={buyUrl} use={use} place="bottom" /></div></section>

      <Folds title="もっとくわしく" folds={folds} />
      {mates.length ? <section className={s.sec}><h2 className={s.h2}>同じ棚の100円</h2><ul className={s.row}>{mates.map(({ view, href }) => <li key={view.slug}><a href={href}><Cover v={view} className={s.cover} /><b>{view.cover.join(" ")}</b><span>{view.catch}</span></a></li>)}</ul></section> : null}
      <section className={s.sec}><h2 className={s.h2}>返金と、お店の情報</h2><div className={s.legal}><p>{use.refund}</p>{legal}</div></section>
    </div>
  );
}

export const Lines = ({ items }: { items: string[] }) => <ul>{items.map((t) => <li key={t}>{t}</li>)}</ul>;
