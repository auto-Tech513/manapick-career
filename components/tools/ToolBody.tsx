/* 計算・作成ツールのページの中身（サーバー側で書き出す。6サイト共通。正本は ops/kit/tools） */
import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import type { ToolText } from "@/lib/tools/base";
import css from "./Tools.module.css";

export type Look = { accent: string; on: string; tint: string };
export const toolStyle = (look: Look) => ({ "--ta": look.accent, "--tk": look.on, "--tl": look.tint }) as CSSProperties;

export function toolJsonLd(t: ToolText, site: { origin: string; name: string; index: string }) {
  const url = `${site.origin}/tools/${t.slug}/`;
  return { "@context": "https://schema.org", "@graph": [
    { "@type": "WebApplication", "@id": `${url}#app`, name: t.name, description: t.lead, url, inLanguage: "ja", applicationCategory: "UtilitiesApplication", operatingSystem: "Web", isAccessibleForFree: true, dateModified: t.checked, offers: { "@type": "Offer", price: 0, priceCurrency: "JPY" }, isPartOf: { "@type": "WebSite", name: site.name, url: `${site.origin}/` } },
    { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "トップ", item: `${site.origin}/` }, { "@type": "ListItem", position: 2, name: site.index, item: `${site.origin}/tools/` }, { "@type": "ListItem", position: 3, name: t.name, item: url }] }
  ] };
}

export function ToolBody({ tool, all, runner, ad, look }: { tool: ToolText; all: ToolText[]; runner: ReactNode; ad?: ReactNode; look: Look }) {
  const others = all.filter((x) => x.slug !== tool.slug);
  return (
    <div className={css.wrap} style={toolStyle(look)}>
      <h1 className={css.h1}>{tool.h1}</h1>
      <p className={css.lead}>{tool.lead}</p>
      <ul className={css.gains}>{tool.gains.map(([a, b]) => <li key={a}><b>{a}</b><span>{b}</span></li>)}</ul>
      {runner}
      <section className={css.sec} aria-labelledby="tool-how">
        <h2 className={css.h2} id="tool-how">{{ resignation: "出すまでの流れ", prompt: "使い方", timer: "使い方" }[tool.slug] ?? "どうやって決まるの？"}</h2>
        <ol className={css.steps}>{tool.how.map(([h, p]) => <li key={h}><b>{h}</b><p>{p}</p></li>)}</ol>
        {tool.example ? <p className={css.ex}><b>たとえば　</b>{tool.example}</p> : null}
      </section>
      {ad}
      {tool.tables?.length ? (
        <section className={css.sec} aria-labelledby="tool-table">
          <h2 className={css.h2} id="tool-table">早見表</h2>
          {tool.tables.map((t) => (
            <div key={t.caption}>
              <h3 className={css.cap}>{t.caption}</h3>
              <div className={css.scroll} tabIndex={0} role="region" aria-label={t.caption}>
                <table className={css.table} data-text={t.rows.some((r) => r.some((c) => c.length > 14)) ? "" : undefined}>
                  <thead><tr>{t.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
                  <tbody>{t.rows.map((r) => <tr key={r[0]}>{r.map((c, i) => (i ? <td key={i}>{c}</td> : <th key={i} scope="row">{c}</th>))}</tr>)}</tbody>
                </table>
              </div>
              {t.note ? <p className={css.note}>{t.note}</p> : null}
            </div>
          ))}
        </section>
      ) : null}
      <section className={`${css.sec} ${css.faq}`} aria-labelledby="tool-faq">
        <h2 className={css.h2} id="tool-faq">よくある疑問</h2>
        {tool.faq.map(([q, a], i) => <details key={q} open={i === 0}><summary>{q}</summary><p>{a}</p></details>)}
      </section>
      <section className={css.sec} aria-labelledby="tool-next">
        <h2 className={css.h2} id="tool-next">つぎに使えるもの</h2>
        <div className={css.next}>
          {others.map((o) => <Link key={o.slug} href={`/tools/${o.slug}/`}>{o.name}<small>{o.short}</small></Link>)}
          {tool.links.filter(([, u]) => !others.some((o) => u === `/tools/${o.slug}/`)).map(([l, u]) => (u.startsWith("http") ? <a key={u} href={u}>{l}</a> : <Link key={u} href={u}>{l}</Link>))}
        </div>
      </section>
      {tool.sources.length ? <section className={`${css.sec} ${css.src}`} aria-label="もとにした情報">
        <b>もとにした情報</b>（{tool.checked.replace(/-/g, "/")} 確認）
        <ul>{tool.sources.map(([l, u]) => <li key={u}><a href={u} target="_blank" rel="noopener noreferrer">{l}</a></li>)}</ul>
        <p>結果は目安です。正式な額や日付は、窓口や専門家に確かめてください。</p>
      </section> : null}
    </div>
  );
}

export function ToolIndex({ tools, h1, lead, look, extra = [] }: { tools: ToolText[]; h1: string; lead: string; look: Look; extra?: { href: string; name: string; short: string }[] }) {
  return (
    <div className={css.wrap} style={toolStyle(look)}>
      <h1 className={css.h1}>{h1}</h1>
      <p className={css.lead}>{lead}</p>
      <div className={css.next}>
        {tools.map((o) => <Link key={o.slug} href={`/tools/${o.slug}/`}>{o.name}<small>{o.short}</small></Link>)}
        {extra.map((o) => <Link key={o.href} href={o.href}>{o.name}<small>{o.short}</small></Link>)}
      </div>
      <section className={css.sec} aria-labelledby="tool-each">
        <h2 className={css.h2} id="tool-each">それぞれ、何がわかる？</h2>
        <ol className={css.steps}>{tools.map((t) => <li key={t.slug}><b><Link href={`/tools/${t.slug}/`}>{t.name}</Link></b><p>{t.lead}{t.gains.map(([a, b]) => `${a}：${b}`).join("、")}。</p></li>)}</ol>
      </section>
    </div>
  );
}
