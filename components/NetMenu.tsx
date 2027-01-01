"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import s from "./NetMenu.module.css";

/**
 * ハンバーガーメニューの中身（6サイト共通の並び。2026-12-30、オーナー指示「機能は残し、見え方を徹底的にシンプルに」）。
 * 上から：検索 → よく使う6つ（大きなボタン）→ 商店・プレミアム・ポイント → 折りたたみ（カテゴリー・道具・サイト情報・姉妹サイト）。
 * スマホの1画面で全部の入口が見える。折りたたみは <details> なので、閉じていてもリンクは HTML に残る。
 * 色・角丸だけをサイトごとに変える（NetMenu.module.css の .site_*）。項目を足すときは main（6つまで）か groups に入れる。
 * 元の部品：~/llm-work/ops/kit/netmenu/（6サイトへ同じものを配る）
 */
const P: Record<string, string> = {
  news: "M5 5h11v14H6.5A1.5 1.5 0 0 1 5 17.5zM16 9h3v8.5a1.5 1.5 0 0 1-3 0M8 9h5M8 12.5h5M8 16h3",
  guide: "M12 7c-2-1.5-4.5-2-8-2v13c3.5 0 6 .5 8 2 2-1.5 4.5-2 8-2V5c-3.5 0-6 .5-8 2zM12 7v13",
  column: "M4 20l1-4L16 5l3 3L8 19zM14 7l3 3",
  list: "M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01",
  rank: "M4 20v-6h5v6M9.5 20V6h5v14M15 20v-9h5v9M3 20h18",
  word: "M6 4h13v16H7a2 2 0 0 1-2-2V5a1 1 0 0 1 1-1zM5 18a2 2 0 0 1 2-2h12M9 12l3-6 3 6M10 10h4",
  shop: "M5 9h14l-1 11H6zM9 9V7a3 3 0 0 1 6 0v2",
  premium: "M12 4l2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.8-5 2.8 1.1-5.5L4 9.7 9.6 9z",
  point: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM10 16V8h3a2.5 2.5 0 0 1 0 5h-3",
  compare: "M4 5h7v14H4zM13 5h7v14h-7zM6.5 9h2M6.5 12h2M15.5 9h2M15.5 12h2",
  category: "M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z",
  find: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM15 9l-1.8 4.2L9 15l1.8-4.2z",
  save: "M7 4h10v16l-5-3.5L7 20z",
  info: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 11v5M12 8h.01",
  network: "M6 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM18 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM12 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM8 7h8M7 9l4 6M17 9l-4 6",
  video: "M4 6h16v12H4zM10 9.5v5l4.5-2.5z",
  theme: "M4 12V4h8l8 8-8 8zM8 8h.01",
  job: "M4 8h16v11H4zM9 8V5h6v3M4 13h16",
  building: "M6 20V4h9v16M15 9h4v11M3 20h18M9 8h3M9 12h3M9 16h3",
  law: "M12 4v16M7 20h10M5 7h14M5 7l-2.5 6h5zM19 7l-2.5 6h5z",
  party: "M6 21V4M6 5h12l-2.5 4L18 13H6",
  vote: "M4 11h16v9H4zM8 11V4h8v7M10 15h4",
  quiz: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM9.8 10a2.3 2.3 0 1 1 3.2 2.1c-.7.3-1 .8-1 1.6M12 16.5h.01",
  money: "M7 5l5 7 5-7M12 12v8M8 13h8M8 16.5h8",
  work: "M5 20V9l7-5 7 5v11zM10 20v-6h4v6"
};

export function NmIcon({ name }: { name: string }) {
  return (
    <svg className={s.ic} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={P[name] ?? P.list} />
    </svg>
  );
}

/** 姉妹サイトの一覧に、心理学の psych とサ印帳も並べる */
const PSYCH: NmItem = { href: "https://psych.manapick.app/", label: "manapick psych", note: "有名な心理学の話が、今も正しいかを知る", dot: "#1fb2c8", external: true };
const SAINCHO: NmItem = { href: "https://saincho.jp/", label: "サ印帳", note: "全国のサウナと銭湯を探して、印を集める", dot: "#d9402e", external: true };
const withSaincho = (g: NmGroup): NmGroup => (g.key === "network" && g.items && !g.items.some((it) => it.href.includes("saincho")) ? { ...g, items: [...g.items, ...(g.items.some((it) => it.label.includes("psych") || it.href.includes("psych.")) ? [] : [PSYCH]), SAINCHO] } : g);

export type NmItem = {
  href: string;
  label: string;
  /** 名前だけでは分からない項目にだけ付ける短い説明 */
  note?: string;
  /** 右端に出す数（例：98） */
  count?: string | number;
  /** 頭に出す1字・部品 */
  mark?: ReactNode;
  /** 姉妹サイトの色（丸い印） */
  dot?: string;
  external?: boolean;
  current?: boolean;
  onClick?: () => void;
};
export type NmTile = NmItem & { icon: string };
export type NmGroup = { key: string; title: string; icon: string; items?: NmItem[]; grid?: boolean; body?: ReactNode };

export default function NetMenu({
  site,
  search,
  main,
  shop,
  groups,
  onNavigate,
  foot
}: {
  site: "mp" | "ai" | "li" | "ca" | "co" | "po" | "ps";
  search: ReactNode;
  main: NmTile[];
  shop: NmTile[];
  groups: NmGroup[];
  onNavigate: () => void;
  foot?: ReactNode;
}) {
  const go = (it: NmItem) => () => {
    it.onClick?.();
    onNavigate();
  };
  const row = (it: NmItem) => {
    const inner = (
      <>
        {it.dot ? <i className={s.dot} style={{ background: it.dot }} aria-hidden="true" /> : null}
        {it.mark ? <span className={s.mark} aria-hidden="true">{it.mark}</span> : null}
        <span className={s.tx}>
          <b>{it.label}</b>
          {it.note ? <small>{it.note}</small> : null}
        </span>
        {it.count !== undefined ? <span className={s.ct}>{it.count}</span> : null}
        {it.current ? <em className={s.now}>いまここ</em> : null}
      </>
    );
    return (
      <li key={it.href + it.label}>
        {it.current && it.dot ? (
          <span className={`${s.row} ${s.on}`} aria-current="page">{inner}</span>
        ) : it.external ? (
          <a className={s.row} href={it.href} target="_blank" rel="noopener" onClick={go(it)}>{inner}</a>
        ) : (
          <Link prefetch={false} className={`${s.row}${it.current ? ` ${s.on}` : ""}`} href={it.href} aria-current={it.current ? "page" : undefined} onClick={go(it)}>{inner}</Link>
        )}
      </li>
    );
  };
  const tile = (it: NmTile, small: boolean) => (
    <li key={it.href}>
      <Link prefetch={false} className={`${small ? s.mini : s.tile}${it.current ? ` ${s.on}` : ""}`} href={it.href} aria-current={it.current ? "page" : undefined} onClick={go(it)}>
        <NmIcon name={it.icon} />
        <span>{it.label}</span>
      </Link>
    </li>
  );
  return (
    <div className={`${s.menu} ${s[`site_${site}`]}`}>
      <div className={s.search}>{search}</div>
      <button type="button" className={s.all} data-net-search=""><NmIcon name="network" />8サイトをまとめて検索</button>
      <ul className={s.tiles} aria-label="よく使うページ">{main.map((it) => tile(it, false))}</ul>
      {shop.length ? <ul className={`${s.shop} ${s[`n${shop.length}`]}`} aria-label="商店・プレミアム・ポイント">{shop.map((it) => tile(it, true))}</ul> : null}
      <div className={s.groups}>
        {groups.map(withSaincho).map((g) => (
          <details key={g.key} className={s.group} open={g.key !== "network" && g.items?.some((it) => it.current) ? true : undefined}>
            <summary>
              <NmIcon name={g.icon} />
              <span>{g.title}</span>
              <svg className={s.chev} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d="M6 9l6 6 6-6" /></svg>
            </summary>
            {g.items ? <ul className={g.grid ? s.grid : s.list}>{g.items.map(row)}</ul> : null}
            {g.body ?? null}
          </details>
        ))}
      </div>
      {foot ? <div className={s.foot}>{foot}</div> : null}
    </div>
  );
}
