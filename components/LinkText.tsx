import { Fragment, type ReactNode } from "react";

/**
 * 本文の中に書かれた URL とサイト内のパスを、押せるリンクにして出す（2026-12-30）。
 * 外部の URL は長い文字列のまま見せず、ドメイン名を表示する。URL の無い文は、これまでと同じ出力になる。
 */
const URL_RE = /(https?:\/\/[\w./?=&%#~+-]*[\w/]|\/(?:news|guide|column|glossary|license|company|occupation|exam|law|case)\/[\w-]+\/)/;
const LABEL: Record<string, string> = { news: "記事を開く", guide: "ガイドを開く", column: "コラムを開く", glossary: "用語の説明を開く" };
const linkStyle = { textDecoration: "underline", textUnderlineOffset: "3px", fontWeight: 700, overflowWrap: "anywhere" } as const;

export default function LinkText({ text, render }: { text: string; render?: (part: string) => ReactNode }) {
  const parts = text.split(URL_RE);
  const plain = (part: string) => (render ? render(part) : part);
  if (parts.length === 1) return <>{plain(text)}</>;
  return (
    <>
      {parts.map((part, index) => {
        if (index % 2 === 0) return part ? <Fragment key={index}>{plain(part)}</Fragment> : null;
        if (part.startsWith("/")) return <a key={index} href={part} style={linkStyle}>{LABEL[part.split("/")[1]] ?? "ページを開く"}</a>;
        return <a key={index} href={part} target="_blank" rel="noopener noreferrer" style={linkStyle}>{part.replace(/^https?:\/\/(?:www\.)?/, "").split("/")[0]}</a>;
      })}
    </>
  );
}
