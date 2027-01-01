"use client";
/* 計算ツールの画面（6サイト共通。正本は ops/kit/tools）。入力はこの画面の中だけで使い、送らない。
   入れた値は URL の # の後ろに入るので、「結果のリンクをコピー」で同じ結果を開ける（# の後ろはサーバーへ送られない） */
import { useEffect, useId, useMemo, useState } from "react";
import { CALC } from "@/lib/tools/calc";
import type { Field, Vals } from "@/lib/tools/base";
import css from "./Tools.module.css";

const start = (fields: Field[]): Vals => Object.fromEntries(fields.map((f) => [f.id, f.def]));

export default function ToolRunner({ slug, today: built, options }: { slug: string; today: string; options?: Record<string, [string, string][]> }) {
  const { fields, compute } = CALC[slug], id = useId();
  const [v, setV] = useState<Vals>(() => start(fields)), [today, setToday] = useState(built), [copied, setCopied] = useState("");
  useEffect(() => {
    const t = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10), q = new URLSearchParams(location.hash.slice(1));
    const frame = requestAnimationFrame(() => {
      setToday(t);
      if (Array.from(q.keys()).length) setV((old) => ({ ...old, ...Object.fromEntries(fields.filter((f) => q.has(f.id)).map((f) => [f.id, String(q.get(f.id)).slice(0, 40)])) }));
    });
    return () => cancelAnimationFrame(frame);
  }, [fields]);
  const out = useMemo(() => compute(v, today), [compute, v, today]);
  const set = (k: string, x: string) => { setV((o) => ({ ...o, [k]: x })); setCopied(""); };
  const max = Math.max(1, ...(out.bars ?? []).map((b) => b.value));
  const share = async () => {
    const url = `${location.origin}${location.pathname}#${new URLSearchParams(v).toString()}`;
    try { await navigator.clipboard.writeText(url); setCopied("コピーしました"); } catch { setCopied("コピーできませんでした"); }
  };
  const ics = () => {
    const e = (s: string) => s.replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");
    const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//manapick//tools//JA", ...(out.ics ?? []).flatMap((x, i) => ["BEGIN:VEVENT", `UID:${x.date}-${i}-${slug}@manapick.app`, `DTSTAMP:${today.replace(/-/g, "")}T000000Z`, `DTSTART;VALUE=DATE:${x.date.replace(/-/g, "")}`, `SUMMARY:${e(x.title)}`, `DESCRIPTION:${e(x.note)}`, "END:VEVENT"]), "END:VCALENDAR"];
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([L.join("\r\n")], { type: "text/calendar" })); a.download = `${slug}.ics`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  };
  return (
    <div className={css.tool}>
      <form className={fields.some((f) => f.half) ? `${css.form} ${css.pair}` : css.form} onSubmit={(e) => e.preventDefault()} aria-label="条件を入れる">
        {fields.filter((f) => !f.show || f.show(v)).map((f) => {
          const k = `${id}-${f.id}`, opts = options?.[f.id] ?? f.options ?? [];
          return f.kind === "pick" ? (
            <fieldset className={css.field} key={f.id}>
              <legend>{f.label}</legend>
              <div className={css.picks}>{opts.map(([x, l]) => <label key={x} className={css.pick}><input type="radio" name={k} value={x} checked={v[f.id] === x} onChange={() => set(f.id, x)} /><span>{l}</span></label>)}</div>
              {f.help ? <p className={css.help}>{f.help}</p> : null}
            </fieldset>
          ) : (
            <div className={f.half ? `${css.field} ${css.half}` : css.field} key={f.id}>
              <label htmlFor={k}>{f.label}</label>
              <div className={css.input}>
                {f.kind === "select" ? <select id={k} value={v[f.id]} onChange={(e) => set(f.id, e.target.value)}>{opts.map(([x, l]) => <option key={x} value={x}>{l}</option>)}</select>
                  : <input id={k} type={f.kind === "num" ? "number" : f.kind} inputMode={f.kind === "num" ? "decimal" : undefined} min={f.min} max={f.max} step={f.kind === "num" ? "any" : undefined} maxLength={f.kind === "text" ? 60 : undefined} value={v[f.id]} aria-describedby={f.help ? `${k}-h` : undefined} onChange={(e) => set(f.id, e.target.value)} />}
                {f.unit ? <span>{f.unit}</span> : null}
              </div>
              {f.chips ? <div className={css.chips}>{f.chips.map(([x, l]) => <button type="button" key={x} aria-pressed={v[f.id] === x} onClick={() => set(f.id, x)}>{l}</button>)}</div> : null}
              {f.help ? <p className={css.help} id={`${k}-h`}>{f.help}</p> : null}
            </div>
          );
        })}
      </form>
      <section className={css.result} aria-live="polite" aria-label="計算の結果">
        <p className={css.label}>{out.label}</p>
        <p className={css.main}>{out.main}</p>
        {out.sub ? <p className={css.sub}>{out.sub}</p> : null}
        {out.bars?.length ? <div className={css.bars}>{out.barsTitle ? <h3>{out.barsTitle}</h3> : null}{out.bars.map((b) => <div className={css.bar} key={b.label}><span>{b.label}</span><b>{b.text}</b><i data-tone={b.tone ?? 1} style={{ width: `${Math.max(1.5, (Math.max(0, b.value) / max) * 100)}%` }} aria-hidden="true" /></div>)}</div> : null}
        {out.rows?.length ? <dl className={css.rows}>{out.rows.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl> : null}
        {out.line?.length ? <div className={css.line}>{out.lineTitle ? <h3>{out.lineTitle}</h3> : null}<ol>{out.line.map((x, i) => <li key={i}><b>{x.when}</b><span>{x.what}</span></li>)}</ol></div> : null}
        {out.warn ? <p className={css.warn}>{out.warn}</p> : null}
        <div className={css.acts}>
          {out.ics?.length ? <button type="button" onClick={ics}>カレンダーに入れる</button> : null}
          <button type="button" onClick={share}>結果のリンクをコピー</button>
          <button type="button" className={css.plain} onClick={() => { setV(start(fields)); setCopied(""); history.replaceState(null, "", location.pathname); }}>最初に戻す</button>
          <span role="status">{copied}</span>
        </div>
      </section>
    </div>
  );
}
