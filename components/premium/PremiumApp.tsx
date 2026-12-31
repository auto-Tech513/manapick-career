"use client";
/* 自動で配った物。正本は ops/kit/premium（直すときは正本を直して deploy.py） */
import { useState, type CSSProperties, type ReactNode } from "react";
import ExitApp from "./apps/ExitApp";
import ResumeApp from "./apps/ResumeApp";
import { Chips } from "./apps/common";
import { viewOf } from "./view";
import s from "./App.module.css";

const APPS: Record<string, typeof ExitApp> = { "career-shokumu-keirekisho-kit": ResumeApp, "career-taishoku-nyusha-checklist": ExitApp };

/** 商品ページのお試し（公開してよい見本だけを受け取る） */
export function PremiumTrial({ slug, body }: { slug: string; body: string }) {
  const App = APPS[slug];
  return App ? <App slug={slug} body={body} trial /> : null;
}

/** 購入者ページ：使う画面と、本文の両方。本文の見え方（children）は各サイトの部品のまま */
export function PremiumReader({ product, body, children }: { product: string; body: string; children: ReactNode }) {
  const [tab, setTab] = useState<"use" | "read">("use");
  const App = APPS[product], v = viewOf(product);
  if (!App || !v) return <>{children}</>;
  return (
    <div className={s.app} style={{ "--b": v.theme[0], "--f": v.theme[1], "--a": v.theme[2], "--t": v.theme[3], textAlign: "left" } as CSSProperties}>
      <Chips label="見方" value={tab} items={[["use", "使う"], ["read", "本文をはじめから読む"]]} onPick={setTab} />
      {tab === "use" ? <App key={product} slug={product} body={body} /> : children}
    </div>
  );
}
/** 本文の表示から、道具だけが使うデータの部分を外す */
export const readable = (body: string) => body.replace(/```json\n[\s\S]*?\n```/g, "");
