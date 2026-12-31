// 記事の図解（数字カード・棒グラフ・目標との距離・流れ・年表・比較・○×・場合分け）。JavaScript なしで動く。
// 正本は Mac の ~/llm-work/ops/kit/zukai（6サイト共通）。色は Zukai.module.css の先頭だけがサイトごとに違う。
import { Fragment, type ReactNode } from "react";
import css from "./Zukai.module.css";
import { CalcCardView } from "./CalcCard";
import { readable, smartList, type Zukai } from "@/lib/zukai-auto";

type Render = (text: string) => ReactNode;
const plain: Render = (t) => t;

/* 言葉と単位から選ぶ小さな絵。割合は、その割合ぶんを塗った円にする */
function Icon({ text }: { text: string }) {
  const pct = text.match(/^約?([\d.]+)\s*[%％]/);
  if (pct && parseFloat(pct[1]) <= 100) {
    const c = 2 * Math.PI * 9;
    return <svg className={css.icon} viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" className={css.pieBg} /><circle cx="20" cy="20" r="9" fill="none" strokeWidth="18" className={css.pie} strokeDasharray={`${(parseFloat(pct[1]) / 100) * c} ${c}`} transform="rotate(-90 20 20)" /></svg>;
  }
  const p = /円|料|額|給|税|費/.test(text) ? <><circle cx="20" cy="20" r="14" /><path d="M14 12l6 8 6-8M20 20v10M15 22h10M15 26h10" /></>
    : /時間|分間|分$|秒/.test(text) ? <><circle cx="20" cy="20" r="14" /><path d="M20 11v9l6 4" /></>
    : /[年月日週]|期限|締切|いつ/.test(text) ? <><rect x="7" y="9" width="26" height="24" rx="3" /><path d="M7 16h26M14 5v7M26 5v7M13 22h4M23 22h4M13 28h4" /></>
    : /書|届|申請|申告|資料|票/.test(text) ? <><path d="M11 5h13l6 6v24H11z" /><path d="M24 5v6h6M15 18h11M15 23h11M15 28h7" /></>
    : /社|企業|店|施設|事業/.test(text) ? <><path d="M8 34V9h14v25M22 17h10v17M5 34h30" /><path d="M13 15h4M13 21h4M13 27h4M26 23h2M26 28h2" /></>
    : /試験|資格|学|問|点|本/.test(text) ? <><path d="M20 11c-4-3-9-3-13-2v21c4-1 9-1 13 2 4-3 9-3 13-2V9c-4-1-9-1-13 2zM20 11v21" /></>
    : /人|名|者/.test(text) ? <><circle cx="20" cy="13" r="6" /><path d="M8 34c0-7 5-11 12-11s12 4 12 11" /></>
    : <><path d="M6 34h28M11 34V22M20 34V9M29 34V16" /></>;
  return <svg className={css.icon} viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{p}</svg>;
}

function Bars({ items, max }: { items: { l: string; v: number; s: string; rest?: string }[]; max: number }) {
  return <div role="list" className={css.bars}>{items.map((x) => <div role="listitem" key={x.l}><span className={css.barHead}><span>{x.l}</span><strong>{x.s}</strong></span><span className={css.track}><i style={{ width: `${Math.max(1.5, (x.v / max) * 100)}%` }} /></span>{x.rest ? <small>{x.rest}</small> : null}</div>)}</div>;
}
function Line({ items, r = plain }: { items: { d: string; h: string }[]; r?: Render }) {
  return <div role="list" className={css.line}>{items.map((x, i) => <div role="listitem" key={i}><b>{x.d}</b><span>{r(x.h)}</span></div>)}</div>;
}
function YesNo({ yes, no, yesLabel, noLabel }: { yes: string[]; no: string[]; yesLabel: string; noLabel: string }) {
  return <div className={css.yesno}><div className={css.yes}><div className={css.head}><i aria-hidden="true">○</i>{yesLabel}</div><div role="list">{yes.map((x) => <div role="listitem" key={x}>{x}</div>)}</div></div><div className={css.no}><div className={css.head}><i aria-hidden="true">×</i>{noLabel}</div><div role="list">{no.map((x) => <div role="listitem" key={x}>{x}</div>)}</div></div></div>;
}

/** 記事ごとの図解 */
export default function ZukaiFigure({ z }: { z: Zukai }) {
  if (z.t === "tool") return <CalcCardView name={z.title} note={z.note} href={z.href} />;
  let body: ReactNode = null;
  if (z.t === "nums") body = <div role="list" className={css.nums} data-n={z.items.length}>{z.items.map((x) => <div role="listitem" key={x.l}><Icon text={x.v + (/%|％/.test(x.v) ? "" : x.l)} /><span className={css.numText}><strong>{x.v}</strong><span>{x.l}</span>{x.d ? <small>{x.d}</small> : null}</span></div>)}</div>;
  else if (z.t === "bars") body = <><Bars items={z.items} max={Math.max(...z.items.map((x) => x.v))} />{z.note ? <p className={css.note}>{z.note}</p> : null}</>;
  else if (z.t === "goal") body = <div role="list" className={css.bars}>{z.items.map((x) => { const m = Math.max(x.now, x.goal) * 1.08; return <div role="listitem" key={x.l}><span className={css.barHead}><span>{x.l}</span><strong>{x.s ?? `${x.now}${z.unit}`}</strong></span><span className={css.track}><i style={{ width: `${(x.now / m) * 100}%` }} /><em style={{ left: `${(x.goal / m) * 100}%` }} /></span><small>目標 {x.goal}{z.unit}</small></div>; })}</div>;
  else if (z.t === "flow") body = <div role="list" className={css.flow}>{z.items.map((x, i) => <div role="listitem" key={i}><b>{i + 1}</b><span><strong>{x.h}</strong>{x.s ? <span>{x.s}</span> : null}</span></div>)}</div>;
  else if (z.t === "line") body = <Line items={z.items} />;
  else if (z.t === "vs") body = <div className={css.vs} data-n={z.cols.length}>{z.cols.map((c) => <div key={c.h}><div className={css.head}>{c.h}</div><div role="list">{c.items.map((x) => <div role="listitem" key={x}>{x}</div>)}</div></div>)}</div>;
  else if (z.t === "yesno") body = <YesNo {...z} />;
  else if (z.t === "branch") body = <div role="list" className={css.branch}>{z.items.map((x) => <div role="listitem" key={x.if}><span>{x.if}</span><i aria-hidden="true" /><strong>{x.then}</strong></div>)}</div>;
  return <figure className={css.fig}><figcaption>{z.title}</figcaption>{body}</figure>;
}

/** 箇条書きを、中身に合わせて年表・○×・グラフ・見出しつきカードで見せる。当てはまらなければ fallback（元の見た目）のまま */
export function SmartListView({ items, r = plain, fallback }: { items: string[]; r?: Render; fallback?: ReactNode }) {
  const s = smartList(items);
  if (s.kind === "line") return <div className={css.auto}><Line items={s.items} r={r} /></div>;
  if (s.kind === "yesno") return <div className={css.auto}><YesNo {...s} /></div>;
  if (s.kind === "bars") return <div className={css.auto}><Bars items={s.items} max={100} /></div>;
  if (s.kind === "cards") return <dl className={`${css.auto} ${css.cards}`}>{s.items.map((x, i) => <div key={i}>{x.l ? <dt>{x.l}</dt> : null}<dd>{r(x.b)}</dd></div>)}</dl>;
  if (fallback) return <>{fallback}</>;
  return <div className={css.auto}><div role="list" className={css.points}>{items.map((x, i) => <div role="listitem" key={i}><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" /><path d="M5.5 10.4l3 3 6-6.6" /></svg><span>{r(x)}</span></div>)}</div></div>;
}

/** 手順の一覧を、番号と線でつないだ流れ図で出す */
export function StepsView({ items, r = plain }: { items: string[]; r?: Render }) {
  return <div className={css.auto}><div role="list" className={css.flow}>{items.map((x, i) => <div role="listitem" key={i}><b>{i + 1}</b><span><span className={css.step}>{r(x)}</span></span></div>)}</div></div>;
}

/** 長い段落を、文の切れ目で分けて出す（文章は変えない） */
export function ReadableP({ text, r = plain, className }: { text: string; r?: Render; className?: string }) {
  return <>{readable(text).map((t, i) => <p key={i} className={className}><Fragment>{r(t)}</Fragment></p>)}</>;
}

/** 文の中の「数字＋単位」を太字にして、拾い読みしやすくする（文字は変えない） */
const NUM = /((?:約)?[\d,]+(?:\.\d+)?(?:兆|億|万|千)?(?:[\d,]+(?:\.\d+)?(?:億|万|千)?)*(?:円|％|%|人|件|倍|ポイント|社|時間|℃)(?:以上|以下|未満|超)?)/;
export const strongNumbers: Render = (text) => text.split(NUM).map((t, i) => (i % 2 ? <b key={i} className={css.num}>{t}</b> : t));
