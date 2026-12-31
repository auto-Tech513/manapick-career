"use client";
import { useMemo, useState } from "react";
import { parseParts } from "../parse";
import { Chips, save, useSaved, type AppProps } from "./common";
import s from "../App.module.css";

const D = 864e5;
const at = (iso: string) => { const [y, m, d] = iso.split("-").map(Number); return Date.UTC(y, m - 1, d); };
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
const show = (t: number) => { const d = new Date(t); return `${d.getUTCFullYear()}年${d.getUTCMonth() + 1}月${d.getUTCDate()}日（${"日月火水木金土"[d.getUTCDay()]}）`; };
/** 1か月後の同じ日（無い日は月末） */
const month = (t: number, n: number) => { const d = new Date(t), y = d.getUTCFullYear(), m = d.getUTCMonth() + n; return Math.min(Date.UTC(y, m, d.getUTCDate()), Date.UTC(y, m + 1, 0)); };

type Row = { key: string; t: number; name: string; where: string; memo: string; strict?: boolean };
/** 日付の数え方は、商品の「日付の数え方（本シートの約束）」と計算例3つに合わせてある */
export function plan(retire: string, join: string): Row[] {
  const r = at(retire), out: Row[] = [
    { key: "lost", t: r + D, name: "会社の健康保険・厚生年金が切れる", where: "数え始めの日", memo: "資格喪失日。14日・20日は、この日を1日目として数えます。" },
    { key: "rishoku", t: r + 10 * D, name: "会社がハローワークへ届け出る期限", where: "会社の手続き", memo: "離職票は、このあとに届きます。退職から2週間ほどで届かなければ、会社に確かめましょう。" },
    { key: "d14", t: r + 14 * D, name: "国民健康保険・国民年金の届け出", where: "市区町村の窓口", memo: "原則14日以内。過ぎても手続きはできます。気づいたら、すぐ届け出を。", strict: true },
    { key: "d20", t: r + 20 * D, name: "会社の健康保険を続ける申し出（任意継続）", where: "協会けんぽの支部・入っていた組合", memo: "過ぎると、原則使えなくなる期限です。郵送は、この日までに必着。", strict: true },
    { key: "gensen", t: month(r, 1), name: "源泉徴収票を受け取る", where: "会社から届く", memo: "会社は退職後1か月以内に渡す決まりです。" },
    { key: "dc", t: Date.UTC(new Date(r + D).getUTCFullYear(), new Date(r + D).getUTCMonth() + 7, 0), name: "企業型DC（確定拠出年金）を移す", where: "移す先の金融機関など", memo: "入っていた人だけ。喪失日の翌月から6か月以内。", strict: true },
    { key: "kihon", t: month(r + D, 12) - D, name: "失業給付を受けられる期間の終わり", where: "ハローワーク", memo: "原則1年。手続きが遅れると、受け取れる日数が減ることがあります。", strict: true }
  ];
  if (join) out.push({ key: "sai", t: month(at(join) + D, 1) - D, name: "再就職手当の申請", where: "ハローワーク（郵送でもよい）", memo: "条件に合う人だけ。入社日の翌日から1か月以内。", strict: true });
  return out.sort((a, b) => a.t - b.t);
}
const TRY = ["lost", "d14", "d20"];

export default function ExitApp({ slug, body, trial }: AppProps) {
  const { tables } = useMemo(() => parseParts(body), [body]);
  const [st, setSt] = useSaved<{ retire: string; join: string; done: string[] }>(`${slug}${trial ? ":try" : ""}`, { retire: "", join: "", done: [] });
  const [tab, setTab] = useState<"date" | "todo" | "paper">("date");
  const phases = tables.filter((t) => t.section.startsWith("フェーズ") && t.head.includes("やること"));
  const papers = tables.filter((t) => t.head.some((h) => /^(書類|持参物)$/.test(h)));
  const total = phases.reduce((n, p) => n + p.rows.length, 0);
  const okDate = /^20\d\d-\d\d-\d\d$/.test(st.retire);
  const rows = okDate ? plan(st.retire, /^20\d\d-\d\d-\d\d$/.test(st.join) ? st.join : "") : [];
  const flip = (k: string) => setSt((v) => ({ ...v, done: v.done.includes(k) ? v.done.filter((x) => x !== k) : [...v.done, k] }));
  const ics = () => save("退職の期限.ics", ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//manapick//exit//JA", "CALSCALE:GREGORIAN", ...rows.flatMap((r) => ["BEGIN:VEVENT", `UID:${r.key}-${st.retire}@manapick.app`, `DTSTAMP:${st.retire.replace(/-/g, "")}T000000Z`, `DTSTART;VALUE=DATE:${iso(r.t).replace(/-/g, "")}`, `DTEND;VALUE=DATE:${iso(r.t + D).replace(/-/g, "")}`, `SUMMARY:${r.strict ? "【期限】" : ""}${r.name}`, `DESCRIPTION:${r.where}\\n${r.memo}`, "BEGIN:VALARM", "TRIGGER:-P3D", "ACTION:DISPLAY", `DESCRIPTION:${r.name}`, "END:VALARM", "END:VEVENT"]), "END:VCALENDAR"].join("\r\n"), "text/calendar;charset=utf-8");
  const list = (t: { section: string; head: string[]; rows: string[][] }, name: string) => (
    <div key={t.section} className={s.group}><h3>{t.section.replace(/^[A-G]\.\s*/, "")}<small>{t.rows.filter((r) => st.done.includes(r[t.head.indexOf(name)])).length}/{t.rows.length}</small></h3>
      <ul className={s.checks}>{t.rows.map((r) => { const n = r[t.head.indexOf(name)]; const rest = t.head.map((h, i) => [h, r[i]] as const).filter(([h, v]) => h !== "✓" && h !== name && !/私の期限日|完了日/.test(h) && v && v !== "―" && v !== "☐"); return <li key={n}><label><input type="checkbox" checked={st.done.includes(n)} onChange={() => flip(n)} /><span>{n}</span></label>{rest.length ? <details><summary>いつ・どこへ</summary>{rest.map(([h, v]) => <p key={h}><b>{h}</b>{v}</p>)}</details> : null}</li>; })}</ul>
    </div>
  );
  return (
    <div className={s.app}>
      {trial ? null : <Chips label="見るもの" value={tab} items={[["date", "期限の日付"], ["todo", `やること（${total}）`], ["paper", "書類と持ち物"]]} onPick={setTab} />}
      {tab === "date" ? (
        <>
          <div className={s.fields}>
            <label><span>退職する日（会社にいる最後の日）</span><input type="date" value={st.retire} onChange={(e) => setSt((v) => ({ ...v, retire: e.target.value }))} /></label>
            {trial ? null : <label><span>次の会社に入る日（決まっていれば）</span><input type="date" value={st.join} onChange={(e) => setSt((v) => ({ ...v, join: e.target.value }))} /></label>}
          </div>
          {rows.length ? (
            <ol className={s.path}>
              <li data-start=""><p className={s.day}>{show(at(st.retire))}</p><p className={s.what}>退職する日</p></li>
              {rows.map((r) => trial && !TRY.includes(r.key) ? <li key={r.key} data-lock=""><p className={s.day}>買うと、ここにも日付が出ます</p></li> : <li key={r.key} data-strict={r.strict ? "" : undefined} data-done={st.done.includes(r.key) ? "" : undefined}><p className={s.day}>{show(r.t)}</p><p className={s.what}>{r.name}<small>{r.where}</small></p><p>{r.memo}</p>{trial ? null : <label className={s.doneBox}><input type="checkbox" checked={st.done.includes(r.key)} onChange={() => flip(r.key)} />終わった</label>}</li>)}
            </ol>
          ) : <p className={s.empty}>退職する日を入れると、期限が順番に並びます。</p>}
          {rows.length && !trial ? <><button type="button" className={s.btn} onClick={ics}>{rows.length}件をカレンダーに入れる</button><p className={s.small}>カレンダー用のファイル（.ics）を保存します。開くと、3日前のお知らせつきで入ります。日付は早めに見積もった目安です。最後は窓口の案内を優先してください。</p></> : null}
        </>
      ) : null}
      {tab === "todo" ? <div><p className={s.pos}><span><b>{phases.reduce((n, p) => n + p.rows.filter((r) => st.done.includes(r[p.head.indexOf("やること")])).length, 0)}</b> / {total} 終わった</span></p>{phases.map((p) => list(p, "やること"))}</div> : null}
      {tab === "paper" ? <div>{papers.map((p) => list(p, p.head.find((h) => /^(書類|持参物)$/.test(h)) as string))}</div> : null}
    </div>
  );
}
