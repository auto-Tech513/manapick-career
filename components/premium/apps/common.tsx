"use client";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import s from "../App.module.css";

export type AppProps = { slug: string; body: string; trial?: boolean };

/** この端末にだけ残す（使えない環境では、開いている間だけ覚える） */
export function useSaved<T>(key: string, init: T): [T, (v: T | ((p: T) => T)) => void] {
  const [val, setVal] = useState<T>(init);
  const ready = useRef(false);
  useEffect(() => {
    const t = window.setTimeout(() => {
      try { const raw = window.localStorage.getItem(`pm:${key}`); if (raw) setVal(JSON.parse(raw) as T); } catch { /* 読めなければ最初から */ }
      ready.current = true;
    }, 0);
    return () => window.clearTimeout(t);
  }, [key]);
  const set = useCallback((v: T | ((p: T) => T)) => setVal((p) => {
    const n = typeof v === "function" ? (v as (p: T) => T)(p) : v;
    try { if (ready.current) window.localStorage.setItem(`pm:${key}`, JSON.stringify(n)); } catch { /* 残せなくても使える */ }
    return n;
  }), [key]);
  return [val, set];
}

export function Copy({ text, label = "コピーする", plain }: { text: string; label?: string; plain?: boolean }) {
  const [done, setDone] = useState("");
  async function run() {
    try { await navigator.clipboard.writeText(text); setDone("コピーしました"); } catch {
      const t = document.createElement("textarea"); t.value = text; t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select();
      setDone(document.execCommand("copy") ? "コピーしました" : "コピーできませんでした。文字を選んでコピーしてください"); t.remove();
    }
    window.setTimeout(() => setDone(""), 2600);
  }
  return <button type="button" className={plain ? s.btnPlain : s.btn} onClick={run} aria-live="polite">{done || label}</button>;
}

export function Chips<T extends string>({ label, value, items, onPick }: { label: string; value: T; items: [T, string][]; onPick: (v: T) => void }) {
  return <div className={s.chips} role="group" aria-label={label}>{items.map(([v, t]) => <button type="button" key={v} aria-pressed={v === value} onClick={() => onPick(v)}>{t}</button>)}</div>;
}

export function Bars({ rows, unit = "%" }: { rows: { label: string; value: number; note?: string }[]; unit?: string }) {
  return <div className={s.bars}>{rows.map((r) => <div key={r.label}><span>{r.label}</span><i><em style={{ width: `${Math.max(0, Math.min(100, r.value))}%` }} /></i><b>{r.note ?? `${Math.round(r.value)}${unit}`}</b></div>)}</div>;
}

/** 本文の中の https の URL だけをリンクにする */
export function Linked({ text }: { text: string }): ReactNode {
  return text.split(/(https:\/\/[^\s）)、。]+)/g).map((t, i) => (t.startsWith("https://") ? <a key={i} href={t} target="_blank" rel="noopener noreferrer">{t.replace(/^https:\/\/([^/]+).*$/, "$1")}</a> : t));
}

export const save = (name: string, text: string, type: string) => {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 8000);
};
/** 紙に出す：中身だけを別の枠に写して印刷する */
export function printHtml(title: string, html: string) {
  const f = document.createElement("iframe");
  f.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
  document.body.appendChild(f);
  const d = f.contentDocument;
  if (!d) return;
  d.open();
  d.write(`<!doctype html><html lang="ja"><head><meta charset="utf-8"><title>${title}</title><style>@page{size:A4;margin:12mm}*{box-sizing:border-box}body{margin:0;font:10.5pt/1.6 "Hiragino Sans","Yu Gothic",sans-serif;color:#111}h1{font-size:17pt;margin:0 0 2mm;line-height:1.35}h2{font-size:11.5pt;margin:4mm 0 1.5mm;padding-bottom:1mm;border-bottom:1.5pt solid #111}table{width:100%;border-collapse:collapse;font-size:9.5pt}th,td{padding:1.4mm 2mm;border-bottom:.5pt solid #999;text-align:left;vertical-align:top}p{margin:0 0 1.5mm}ul{margin:0;padding-left:5mm}.line{border-bottom:.5pt solid #999;min-height:8mm;white-space:pre-wrap}small{color:#444;font-size:8.5pt}tr{break-inside:avoid}</style></head><body>${html}</body></html>`);
  d.close();
  window.setTimeout(() => { f.contentWindow?.focus(); f.contentWindow?.print(); window.setTimeout(() => f.remove(), 60000); }, 250);
}
export const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
