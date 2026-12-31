"use client";

import { useRef, useState } from "react";
import css from "./Omakase.module.css";

type Item = [path: string, title: string, kind: string];
const KEY = "omakase-seen";
const read = (): string[] => { try { return JSON.parse(localStorage.getItem(KEY) || "[]") as string[]; } catch { return []; } };
const save = (list: string[]) => { try { localStorage.setItem(KEY, JSON.stringify(list.slice(-240))); } catch { /* 保存できない環境では、毎回ぜんぶから選ぶ */ } };

/**
 * 記事の終わりの「おまかせ3本」。押したときだけ題名の一覧（/omakase.json）を読み、まだ出していない記事から3本を出す。
 * 目的なく眺めたい人のための道（2026-12-31 オーナー指示「暇な時にダラダラと見れるサイト」）。6サイト共通、正本は ops/kit/zukai。
 */
export default function Omakase({ path }: { path?: string }) {
  const [cards, setCards] = useState<Item[]>([]);
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");
  const all = useRef<Item[] | null>(null);
  const draw = async () => {
    try {
      if (!all.current) {
        setState("loading");
        const response = await fetch("/omakase.json");
        if (!response.ok) throw new Error(String(response.status));
        all.current = (await response.json()) as Item[];
      }
      const seen = new Set(read());
      const rest = all.current.filter((item) => item[0] !== path);
      let pool = rest.filter((item) => !seen.has(item[0]));
      if (pool.length < 3) { save([]); pool = rest; }
      const next: Item[] = [];
      while (next.length < 3 && pool.length) next.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
      save([...read(), ...next.map((item) => item[0])]);
      setCards(next);
      setState("idle");
    } catch {
      setState("error");
    }
  };
  return (
    <section className={css.wrap} aria-label="おまかせで記事を選ぶ">
      <div className={css.head}>
        <div>
          <div className={css.title}>次に読むもの、おまかせで選ぶ</div>
          <div className={css.lead}>まだ出していない記事から、3本を引きます。</div>
        </div>
        <button type="button" className={css.button} onClick={draw} disabled={state === "loading"}>
          {state === "loading" ? "選んでいます" : cards.length ? "引き直す" : "3本を引く"}
        </button>
      </div>
      <div aria-live="polite">
        {state === "error" ? <div className={css.lead}>読み込めませんでした。通信を確かめて、もう一度押してください。</div> : null}
        {cards.length ? (
          <div className={css.cards} key={cards[0][0]}>
            {cards.map(([href, title, kind]) => (
              <a key={href} href={href}><small>{kind}</small><span>{title}</span></a>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
