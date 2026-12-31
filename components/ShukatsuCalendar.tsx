"use client";

import { useEffect, useState } from "react";
import { COHORTS, STEPS } from "@/lib/shukatsu-calendar";
import css from "@/app/calendar/calendar.module.css";

const W = ["日", "月", "火", "水", "木", "金", "土"];
const ymd = (s: string) => `${Number(s.slice(0, 4))}年${Number(s.slice(5, 7))}月${Number(s.slice(8))}日（${W[new Date(`${s}T00:00:00Z`).getUTCDay()]}）`;

/** 卒業年を選ぶと、3つの節目までの日数と、いまの時期にすることが出る */
export default function ShukatsuCalendar({ built }: { built: string }) {
  const [today, setToday] = useState(built);
  const [grad, setGrad] = useState(2028);
  useEffect(() => { const id = window.setTimeout(() => setToday(new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10)), 0); return () => window.clearTimeout(id); }, []);
  const c = COHORTS.find((x) => x.grad === grad)!;
  const left = (s: string) => Math.round((Date.parse(s) - Date.parse(today)) / 86400_000);
  const months = (grad - Number(today.slice(0, 4))) * 12 + 3 - Number(today.slice(5, 7));
  const grade = months < 0 ? "卒業" : months <= 11 ? "4年生" : months <= 23 ? "3年生" : months <= 35 ? "2年生" : "1年生";
  const now = STEPS.find((s) => months <= s.from && months >= s.to);
  const nextDate = c.miles.find((m) => m.date && left(m.date) > 0)?.key;
  return (
    <div className={css.box}>
      <fieldset className={css.pick}><legend>いつ卒業する？</legend>{COHORTS.map((x) => <button type="button" key={x.grad} aria-pressed={x.grad === grad} onClick={() => setGrad(x.grad)}>{x.label}<small>{x.grad}年3月</small></button>)}</fieldset>
      <div aria-live="polite">
        <p className={css.who}>{c.label}は、いま大学{grade}。{c.rule === "new" ? "新しいルールが当てはまる学年です。" : "いままでどおりのルールです。"}</p>
        <ol className={css.miles}>
          {c.miles.map((m) => (
            <li key={m.key} data-next={m.key === nextDate ? "1" : undefined}>
              <p>{m.name}</p>
              {m.date ? <><b>{left(m.date) > 0 ? <>あと<i>{left(m.date).toLocaleString("ja-JP")}</i>日</> : left(m.date) === 0 ? "今日から" : "始まっています"}</b><span>{ymd(m.date)}から</span></> : <><b>いつでも</b><span>時期の決まりなし</span></>}
              <small>{m.what}</small>
            </li>
          ))}
        </ol>
        {now ? <div className={css.now}><h3>いまの時期にすること<span>{now.when}</span></h3><p>{now.title}</p><ul>{now.todo.map((t) => <li key={t}>{t}</li>)}</ul></div> : null}
      </div>
    </div>
  );
}
