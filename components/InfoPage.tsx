import type { ReactNode } from "react";
import { PhraseChildren } from "./PhraseChildren";
import Link from "next/link";
import "@/app/info.css";
import { PhraseText } from "@/components/PhraseTitle";
import { BreadcrumbJsonLd } from "@/components/BreadcrumbJsonLd";

// path を渡したページは、表示中のパンくず（トップ／{title}）と同じ BreadcrumbList も出す（seo-1205 項目4）。
export function InfoPage({ eyebrow, title, lead, path, children }: { eyebrow: string; title: string; lead: string; path?: string; children: ReactNode }) {
  return <div className="page-shell info-page">
    {path ? <BreadcrumbJsonLd trail={[{ name: "トップ", path: "/" }, { name: title, path }]} /> : null}
    <nav className="crumb" aria-label="パンくずリスト"><Link href="/">トップ</Link><span aria-hidden="true">／</span><span aria-current="page">{title}</span></nav>
    <header className="phead"><p className="phead-eyebrow"><span className="stn lg" aria-hidden="true">CA</span> CA-INFO · {eyebrow}</p><h1 className="phrase-breaks"><PhraseText text={title} /></h1><p className="phead-lead phrase-breaks"><PhraseChildren>{lead}</PhraseChildren></p></header>
    <article className="prose">{children}</article>
  </div>;
}
