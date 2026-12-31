"use client";
/* 退職届・退職願の作成（career）。入れた内容はこの画面の中だけで使い、保存も送信もしない。正本は ops/kit/tools */
import { useEffect, useId, useRef, useState } from "react";
import { addDays, era, iso, jp, parse } from "@/lib/tools/base";
import css from "./Tools.module.css";

const K = "〇一二三四五六七八九";
const kan = (x: number) => (x < 10 ? K[x] : x < 20 ? `十${x % 10 ? K[x % 10] : ""}` : `${K[Math.floor(x / 10)]}十${x % 10 ? K[x % 10] : ""}`);
const kdate = (s: string) => { const d = parse(s); if (!d) return "　　年　　月　　日"; const e = era(d.y, d.m, d.d), k = e.slice(2, -1); return `${e.slice(0, 2)}${k === "元" ? "元" : kan(+k)}年${kan(d.m)}月${kan(d.d)}日`; };

export default function ResignMaker({ today: built }: { today: string }) {
  const id = useId(), [today, setToday] = useState(built);
  const [v, setV] = useState({ kind: "todoke", why: "self", co: "", boss: "", dept: "", me: "", out: iso(addDays(parse(built)!, 31)), at: built });
  useEffect(() => { const t = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10); const f = requestAnimationFrame(() => { setToday(t); setV((o) => (o.at === built ? { ...o, at: t, out: iso(addDays(parse(t)!, 31)) } : o)); }); return () => cancelAnimationFrame(f); }, [built]);
  const sheet = useRef<HTMLDivElement>(null);
  /* 紙の部分だけを、A4 の別の紙面に写して印刷する */
  const print = () => {
    const f = document.createElement("iframe"); f.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0"; f.title = "印刷用"; document.body.append(f);
    const d = f.contentDocument, w = f.contentWindow; if (!d || !w || !sheet.current) return;
    d.documentElement.lang = "ja"; d.title = v.kind === "gan" ? "退職願" : "退職届";
    const st = d.createElement("style"); st.textContent = '@page{size:A4;margin:0}body{margin:0}main{box-sizing:border-box;width:210mm;height:296mm;padding:28mm 24mm;writing-mode:vertical-rl;font:16pt/2.05 "Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif;color:#000}p{margin:0}.t{text-align:center;font-size:27pt;letter-spacing:.5em}.e{text-align:end}.g{margin-block-start:1.1em}';
    const m = d.createElement("main"); sheet.current.querySelectorAll("p").forEach((x) => { const q = d.createElement("p"); q.textContent = x.textContent; q.className = x.dataset.p ?? ""; m.append(q); });
    d.head.append(st); d.body.append(m); setTimeout(() => { w.focus(); w.print(); setTimeout(() => f.remove(), 60000); }, 150);
  };
  const set = (k: keyof typeof v, x: string) => setV((o) => ({ ...o, [k]: x }));
  const isGan = v.kind === "gan", out = parse(v.out), at = parse(v.at), two = at ? addDays(at, 14) : null, early = Boolean(out && two && iso(out) < iso(two));
  const text = (k: keyof typeof v, label: string, ph: string, help?: string) => <div className={css.field}><label htmlFor={`${id}${k}`}>{label}</label><div className={css.input}><input id={`${id}${k}`} type="text" maxLength={40} placeholder={ph} value={v[k]} onChange={(e) => set(k, e.target.value)} autoComplete="off" /></div>{help ? <p className={css.help}>{help}</p> : null}</div>;
  const date = (k: "out" | "at", label: string) => <div className={css.field}><label htmlFor={`${id}${k}`}>{label}</label><div className={css.input}><input id={`${id}${k}`} type="date" value={v[k]} onChange={(e) => set(k, e.target.value)} /></div></div>;
  const pick = (k: "kind" | "why", label: string, opts: [string, string][], help?: string) => <fieldset className={css.field}><legend>{label}</legend><div className={css.picks}>{opts.map(([x, l]) => <label key={x} className={css.pick}><input type="radio" name={`${id}${k}`} checked={v[k] === x} onChange={() => set(k, x)} /><span>{l}</span></label>)}</div>{help ? <p className={css.help}>{help}</p> : null}</fieldset>;
  const why = v.why === "self" ? "一身上の都合により、" : v.why === "off" ? "貴社の退職勧奨に応じ、" : "契約期間の満了により、";
  const body = isGan ? `このたび、${why}来る${kdate(v.out)}をもって退職いたしたく、ここにお願い申し上げます。` : `このたび、${why}来る${kdate(v.out)}をもって退職いたします。`;
  return (
    <div className={css.tool}>
      <form className={css.form} onSubmit={(e) => e.preventDefault()} aria-label="内容を入れる">
        {pick("kind", "書類の種類", [["todoke", "退職届"], ["gan", "退職願"]], "退職日が決まっていれば退職届。まだお願いする段階なら退職願")}
        {pick("why", "理由", [["self", "自分の都合"], ["off", "会社にすすめられた"], ["end", "契約が終わる"]], "会社の都合で辞めるのに「自分の都合」と書くと、失業保険で不利になることがあります")}
        {date("out", "退職する日")}
        {date("at", "出す日")}
        {text("co", "会社の名前", "例：株式会社○○")}
        {text("boss", "社長の名前と役職", "例：代表取締役 ○○○○", "直属の上司ではなく、会社の代表者の名前を書きます")}
        {text("dept", "自分の部署", "例：営業部")}
        {text("me", "自分の名前", "例：山田 花子")}
      </form>
      <section className={css.result} aria-label="できあがり">
        <p className={css.label}>できあがり（A4・縦書き）</p>
        <div className={css.paper}><div className={css.vert} ref={sheet}>
          <p className={css.ttl} data-p="t">{isGan ? "退職願" : "退職届"}</p>
          <p className={`${css.end} ${css.gap}`} data-p="e g">私儀</p>
          <p className={css.gap} data-p="g">　{body}</p>
          <p className={css.gap} data-p="g">　{kdate(v.at)}</p>
          <p className={css.end} data-p="e">{v.dept || "（部署）"}</p>
          <p className={css.end} data-p="e">{v.me || "（自分の名前）"}　㊞</p>
          <p className={css.gap} data-p="g">{v.co || "（会社の名前）"}</p>
          <p>{v.boss || "（役職と代表者の名前）"}　殿</p>
        </div></div>
        {early ? <p className={css.warn}>出す日から退職日まで14日ありません。期間の決まっていない雇用では、法律上は2週間前までに伝える必要があります。会社が認めれば、短くてもかまいません。</p> : null}
        <div className={css.line}><h3>退職日からの予定（{today === v.at ? "きょう出すとき" : "出す日を変えたとき"}）</h3><ol>
          <li><b>{at ? jp(at, false) : "―"}</b><span>書類を出す。引き継ぎと、残りの有給の予定を決める</span></li>
          <li><b>{out ? jp(out, false) : "―"}</b><span>退職日。離職票・源泉徴収票・雇用保険被保険者証をもらう約束をする</span></li>
          <li><b>{out ? `${jp(addDays(out, 14), false)}まで` : "―"}</b><span>国民健康保険・国民年金への切り替え（14日以内に市区町村へ）</span></li>
          <li><b>{out ? `${jp(addDays(out, 20), false)}まで` : "―"}</b><span>会社の健康保険を続けるなら、任意継続の申し込み（20日以内）</span></li>
        </ol></div>
        <div className={css.acts}><button type="button" onClick={print}>印刷する・PDFにする</button></div>
      </section>
    </div>
  );
}
