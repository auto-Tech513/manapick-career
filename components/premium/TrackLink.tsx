"use client";
import type { ReactNode } from "react";

type G = { gtag?: (a: "event", name: string, params: Record<string, string | number>) => void };
/** 押した回数を GA4 へ送るリンク（個人の情報は送らない） */
export function TrackLink({ href, className, event, params, children }: { href: string; className?: string; event: string; params: Record<string, string | number>; children: ReactNode }) {
  return <a className={className} href={href} rel={href.startsWith("https://buy.stripe.com/") ? "nofollow noopener" : undefined} onClick={() => { try { (window as unknown as G).gtag?.("event", event, params); } catch { /* 計測できなくても進む */ } }}>{children}</a>;
}
