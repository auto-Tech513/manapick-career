"use client";

import { useId, useState, type ReactNode } from "react";
import s from "./SiteFoot.module.css";

/** フッターのリンクのまとまり。PC は常に開いた一覧、スマホは見出しを押すと開く（リンクは最初から HTML にある） */
export default function FootGroup({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <section className={open ? s.isOpen : undefined}>
      <h3>
        <span className={s.pc}>{title}</span>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)}>
          {title}
          <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M2.5 4.5 6 8l3.5-3.5" /></svg>
        </button>
      </h3>
      <ul id={id}>{children}</ul>
    </section>
  );
}
