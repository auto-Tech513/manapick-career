"use client";
import { useMemo, useState } from "react";
import { parseParts } from "../parse";
import { Chips, Copy, esc, printHtml, useSaved, type AppProps } from "./common";
import s from "../App.module.css";

type State = { job: string; on: Record<string, string[]>; company: string; period: string; about: string; strong: string; checked: string[] };
const SPLIT = /(【[^】]*】)/g;
const fill = (tpl: string, vals: string[]) => { let i = 0; return tpl.replace(SPLIT, (m) => vals[i++]?.trim() || m); };
/** 【○件】→「○件」のように、空欄に何を入れるかを見せる */
const hint = (m: string) => m.slice(1, -1);

export default function ResumeApp({ slug, body, trial }: AppProps) {
  const { tables, codes, checks } = useMemo(() => parseParts(body), [body]);
  const jobs = useMemo(() => tables.filter((t) => t.head[0]?.startsWith("作業")), [tables]);
  const [st, setSt] = useSaved<State>(`${slug}${trial ? ":try" : ""}`, { job: "", on: {}, company: "", period: "", about: "", strong: "", checked: [] });
  const [tab, setTab] = useState<"make" | "ai" | "form" | "check">("make");
  const job = jobs.find((j) => j.section === st.job) ?? (trial ? jobs[0] : undefined);
  const k = (i: number) => `${job?.section}#${i}`;
  const lines = job ? job.rows.map((r, i) => (st.on[k(i)] ? fill(r[2], st.on[k(i)]) : "")).filter(Boolean) : [];
  const put = (p: Partial<State>) => setSt((v) => ({ ...v, ...p }));
  const text = `■ 職務要約\n${st.about || `${job?.section ?? ""}として【　年】勤めました。`}\n\n■ 職務経歴\n${st.company || "【会社名】"}　${st.period || "【　年　月〜　年　月】"}\n職種：${job?.section ?? ""}\n${lines.map((l) => `・${l}`).join("\n")}\n\n■ 自己PR\n${st.strong || "【得意なことを、上の仕事を例に2〜3文で】"}`;
  const left = (text.match(SPLIT) ?? []).length;
  const asks = codes.filter((c) => /^プロンプト/.test(c.section)), forms = codes.filter((c) => /テンプレート/.test(c.section));
  const print = () => printHtml("職務経歴書の下書き", `<h1>職務経歴書</h1><h2>職務要約</h2><p>${esc(st.about || "　")}</p><h2>職務経歴</h2><p><b>${esc(st.company || "【会社名】")}</b>　${esc(st.period || "")}<br>職種：${esc(job?.section ?? "")}</p><ul>${lines.map((l) => `<li>${esc(l)}</li>`).join("")}</ul><h2>自己PR</h2><p>${esc(st.strong || "　")}</p>`);
  return (
    <div className={s.app}>
      {trial ? null : <Chips label="使う道具" value={tab} items={[["make", "下書きを作る"], ["ai", "AIに渡す文"], ["form", "ひな形"], ["check", "出す前の確認"]]} onPick={setTab} />}
      {tab === "make" ? (
        <div className={s.two}>
          <div>
            {trial ? null : <label className={s.sel} data-wide=""><span>あなたの職種</span><select value={st.job} onChange={(e) => put({ job: e.target.value })}><option value="">選んでください（24職種）</option>{jobs.map((j) => <option key={j.section} value={j.section}>{j.section}</option>)}</select></label>}
            {job ? (
              <>
                <p className={s.label}>やったことがある仕事に印をつける</p>
                <ul className={s.jobs}>{job.rows.map((r, i) => {
                  const on = Boolean(st.on[k(i)]), marks = r[2].match(SPLIT) ?? [];
                  let n = -1;
                  return (
                    <li key={r[0]} data-on={on ? "" : undefined}>
                      <label><input type="checkbox" checked={on} onChange={(e) => setSt((v) => { const m = { ...v.on }; if (e.target.checked) m[k(i)] = marks.map(() => ""); else delete m[k(i)]; return { ...v, on: m }; })} /><span>{r[0]}</span></label>
                      {on ? <p className={s.blank}>{r[2].split(SPLIT).map((t, x) => { if (!t.startsWith("【")) return t; n += 1; const c = n; return <input key={x} aria-label={hint(t)} placeholder={hint(t)} size={Math.max(5, hint(t).length + 2, (st.on[k(i)][c] ?? "").length + 3)} value={st.on[k(i)][c] ?? ""} onChange={(e) => setSt((v) => ({ ...v, on: { ...v.on, [k(i)]: marks.map((_, y) => (y === c ? e.target.value : v.on[k(i)]?.[y] ?? "")) } }))} />; })}</p> : null}
                    </li>
                  );
                })}</ul>
                {trial ? null : <div className={s.fields}>
                  <label><span>会社名</span><input value={st.company} onChange={(e) => put({ company: e.target.value })} placeholder="例：株式会社〇〇" /></label>
                  <label><span>いた期間</span><input value={st.period} onChange={(e) => put({ period: e.target.value })} placeholder="例：2021年4月〜2026年12月" /></label>
                  <label data-wide=""><span>まとめ（1〜2文）</span><textarea rows={2} value={st.about} onChange={(e) => put({ about: e.target.value })} placeholder="例：経理として5年、月次決算を担当しました。" /></label>
                  <label data-wide=""><span>自己PR</span><textarea rows={3} value={st.strong} onChange={(e) => put({ strong: e.target.value })} placeholder="後から「AIに渡す文」で整えることもできます" /></label>
                </div>}
              </>
            ) : null}
          </div>
          <div className={s.sheet}>
            <p className={s.sheetTitle}>職務経歴書<small>下書き</small></p>
            {trial ? null : <><h4>職務要約</h4><p>{st.about || <em>左の「まとめ」に書くと、ここに入ります</em>}</p></>}
            <h4>職務経歴</h4>
            {trial ? null : <p><b>{st.company || "【会社名】"}</b>　{st.period}</p>}
            {job ? <p>職種：{job.section}</p> : <p><em>職種を選ぶと、文例が出ます</em></p>}
            {lines.length ? <ul>{lines.map((l) => <li key={l}>{l.split(SPLIT).map((t, i) => (t.startsWith("【") ? <mark key={i}>{t}</mark> : t))}</li>)}</ul> : job ? <p><em>仕事に印をつけると、実績の文がここに並びます</em></p> : null}
            {trial ? null : <><h4>自己PR</h4><p>{st.strong || <em>まだ書いていません</em>}</p>
              <p className={s.sheetNote}>{left ? `あと${left}か所、空いています。分からない数字は、無理に入れずに消してください。` : "空欄はありません。"}</p>
              <div className={s.row}><Copy text={text} label="下書きをコピー" /><button type="button" className={s.btnPlain} onClick={print}>印刷する</button></div></>}
          </div>
        </div>
      ) : null}
      {tab === "ai" ? <ul className={s.codes}>{asks.map((c, i) => <li key={c.section}><h3>{c.section.replace(/^プロンプト\d+：/, "")}</h3><pre>{c.text}</pre><div className={s.row}><Copy text={c.text} label="指示文をコピー" />{lines.length && i < 2 ? <Copy plain text={`${c.text}\n\n―― 私の仕事 ――\n${lines.join("\n")}`} label="下書きの文もつけてコピー" /> : null}</div></li>)}</ul> : null}
      {tab === "form" ? <ul className={s.codes}>{forms.map((c) => <li key={c.section}><h3>{c.section.replace(/^第\d+部\s*/, "")}</h3><pre>{c.text}</pre><Copy text={c.text} label="ひな形をコピー" /></li>)}</ul> : null}
      {tab === "check" ? <div>{checks.map((c) => <div key={c.section} className={s.group}><h3>{c.section.replace(/^\d+\.\s*/, "")}<small>{c.items.filter((x) => st.checked.includes(x)).length}/{c.items.length}</small></h3><ul className={s.checks}>{c.items.map((x) => <li key={x}><label><input type="checkbox" checked={st.checked.includes(x)} onChange={(e) => put({ checked: e.target.checked ? [...st.checked, x] : st.checked.filter((y) => y !== x) })} /><span>{x}</span></label></li>)}</ul></div>)}</div> : null}
    </div>
  );
}
