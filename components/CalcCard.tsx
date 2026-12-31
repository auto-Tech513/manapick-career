import links from "../content/tool-links.json";
import css from "./CalcCard.module.css";

const DATA = links as unknown as Record<string, string[]>;
/** 図解を節の先頭に置けるページ（lib/zukai.ts の zukaiFor を使う記事）。ここでは記事の最初の節に入口を出し、ほかのページでは「同じ題材」の上に出す */
const HOOKED = /^\/(guide|news)\//;

export function CalcCardView({ name, note, href }: { name: string; note: string; href: string }) {
  return (
    <aside className={css.card} aria-label="この記事に合う計算・道具">
      <svg viewBox="0 0 40 40" aria-hidden="true"><rect x="7" y="4" width="26" height="32" rx="4" /><path d="M12 10h16v6H12zM13 22h3M19 22h3M25 22h3M13 29h3M19 29h3M25 29h3" /></svg>
      <a href={href}><b>{name}</b><span>{note}</span></a>
    </aside>
  );
}
/** 記事の題材に合う計算・作成ツールへの入口（表は ops/kit/tools/links.py が作る） */
export default function CalcCard({ path }: { path: string }) {
  const x = DATA[path];
  return x && !HOOKED.test(path) ? <CalcCardView name={x[0]} note={x[1]} href={x[2]} /> : null;
}
