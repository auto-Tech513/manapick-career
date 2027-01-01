"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import data from "../content/global-nav.json";
import s from "./GlobalNav.module.css";

/**
 * 上部メニュー（PC。6サイト共通の部品、2027-01-01）。
 * 見出しはリンクのまま、カーソルを合わせるか「▼」を押すと中身の一覧が開く。一覧のリンクは最初から HTML にある。
 * 中身は content/global-nav.json。元の部品：~/llm-work/ops/kit/globalnav/（直すときは元を直して配る）
 */
type Item = { href: string; label: string; note?: string };
type Group = { title: string; items: Item[] };
type Entry = { label: string; href: string; match?: string[]; lead: string; all: string; groups: Group[] };
const NAV = data.nav as Entry[];

export default function GlobalNav({ className = "" }: { className?: string }) {
  const pathname = usePathname() ?? "/";
  const path = pathname.endsWith("/") ? pathname : `${pathname}/`;
  // 開いた時のパスも覚え、ページを移ったら閉じた扱いにする
  const [opened, setOpened] = useState<{ i: number; path: string } | null>(null);
  const open = opened && opened.path === path ? opened.i : -1;
  const timer = useRef<number>(0);
  const root = useRef<HTMLElement>(null);
  const set = (i: number, wait = 0) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpened(i < 0 ? null : { i, path }), wait);
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (open < 0) return;
    // 初回の案内の吹き出しなどに、開いた一覧が隠れないようにする
    const header = root.current?.closest<HTMLElement>("header");
    if (header) header.style.zIndex = "1200";
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpened(null);
      root.current?.querySelectorAll<HTMLButtonElement>("button")[open]?.focus();
    };
    const down = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpened(null); };
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", down);
    return () => { if (header) header.style.zIndex = ""; document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", down); };
  }, [open]);
  let here = -1; let best = 0;
  NAV.forEach((entry, i) => (entry.match ?? [entry.href]).forEach((m) => { if (path.startsWith(m) && m.length > best) { here = i; best = m.length; } }));

  return (
    <nav ref={root} className={`${s.nav} ${s[`site_${data.site}`] ?? ""} ${className} google-anno-skip`} aria-label="主要メニュー" onPointerLeave={(e) => { if (e.pointerType === "mouse") set(-1, 220); }}>
      <ul className={s.bar}>
        {NAV.map((entry, i) => (
          <li key={entry.href} className={open === i ? s.isOpen : undefined} onPointerEnter={(e) => { if (e.pointerType === "mouse") set(i, open < 0 ? 110 : 40); }} onBlur={(e) => { if (open === i && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) set(-1); }}>
            <a className={s.top} href={entry.href} aria-current={here === i ? "page" : undefined}>{entry.label}</a>
            <button type="button" className={s.arrow} aria-expanded={open === i} aria-controls={`gn-${i}`} aria-label={`${entry.label}の中身を${open === i ? "閉じる" : "開く"}`} onClick={() => set(open === i ? -1 : i)}>
              <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M2.5 4.5 6 8l3.5-3.5" /></svg>
            </button>
            <div id={`gn-${i}`} className={s.panel}>
              <div className={s.inner}>
                <div className={s.lead}>
                  <p>{entry.lead}</p>
                  <a href={entry.href}>{entry.all}</a>
                </div>
                {entry.groups.map((group) => (
                  <div key={group.title} className={`${s.group} ${group.items.some((it) => it.note) ? "" : s.plain} ${entry.groups.length === 1 ? s.solo : ""}`}>
                    <b>{group.title}</b>
                    <ul>{group.items.map((it) => <li key={it.href}><a href={it.href} aria-current={path === it.href ? "page" : undefined}><span>{it.label}</span>{it.note ? <small>{it.note}</small> : null}</a></li>)}</ul>
                  </div>
                ))}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </nav>
  );
}
