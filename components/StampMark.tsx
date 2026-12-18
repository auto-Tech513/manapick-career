"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import { readPoints, reportEarnings, writePoints } from "@/lib/points";
import {
  CAREER_STAMPS,
  STAMP_COMPLETE_POINTS,
  STAMP_EVENT,
  STAMP_SITE,
  STAMP_TOTAL,
  collectStamp,
  hasStamp,
  readStampState,
  removeStamp,
  reportStampCollect,
  reportStampComplete,
  stampCount,
  writeStampState,
  type StampState
} from "@/lib/stamps";

/**
 * スタンプラリーの印（指示232）。サ印帳の印の形（CSSで描く円形の印＋漢字1字、
 * 画像なし）を土台に、career の設置場所へ小さく置く。レイアウトには触らない。
 * career の制約（新規 CSS なし）に合わせ、見た目は既存テーマ変数を使った
 * インライン指定のみで作る（色は career の金系に合わせた）。
 * 取得は自己申告の押印：タップで即時取得、確認ダイアログなし、対象ごとに1回。
 * 取得後は「取り消す」で戻せる（完了付与は取り消さない）。
 * 印の下にはポイント画面（/points/）への導線を1行置く（PR #414 の申し送りに
 * 対する評価チームの判断 2026-12-19。/points/ の被リンク0件の解消）。
 * StampMark は設置5ページでだけ使われるため、導線はその5ページに各1つ出る。
 */
export default function StampMark({ stampId }: { stampId: string }) {
  const def = CAREER_STAMPS.find((stamp) => stamp.id === stampId);
  const [state, setState] = useState<StampState | null>(null);
  const [pressed, setPressed] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => setState(readStampState()), 0);
    function sync() {
      setState(readStampState());
    }
    window.addEventListener(STAMP_EVENT, sync);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(STAMP_EVENT, sync);
    };
  }, []);

  if (!def) return null;
  const collected = state ? hasStamp(state, STAMP_SITE, stampId) : false;

  function handleCollect() {
    const result = collectStamp(readStampState(), STAMP_SITE, stampId);
    if (result.already) {
      setState(result.state);
      return;
    }
    writeStampState(result.state);
    setState(result.state);
    setPressed(true);
    window.setTimeout(() => setPressed(false), 320);
    if ("vibrate" in navigator && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      navigator.vibrate([20, 30, 20]);
    }
    reportStampCollect(stampId, STAMP_SITE);
    if (result.completedNow) {
      // 最後のスタンプを取得したサイト（ここ）へ 100pt を付与する（1回のみ）。
      const points = readPoints();
      const next = {
        ...points,
        balance: points.balance + STAMP_COMPLETE_POINTS,
        updatedAt: new Date().toISOString()
      };
      writePoints(next);
      reportEarnings([{ kind: "stamp_complete", points: STAMP_COMPLETE_POINTS }], next.balance);
      reportStampComplete(STAMP_SITE);
      setMessage(`全${STAMP_TOTAL}個そろいました。${STAMP_COMPLETE_POINTS}ptをこのサイトの残高に加えました。`);
    } else {
      setMessage(`スタンプを取得しました（${stampCount(result.state)}/${STAMP_TOTAL}個）。`);
    }
  }

  function handleRemove() {
    const next = removeStamp(readStampState(), STAMP_SITE, stampId);
    writeStampState(next);
    setState(next);
    setMessage("スタンプを取り消しました。");
  }

  const markStyle: CSSProperties = {
    position: "relative",
    width: 82,
    height: 82,
    flex: "0 0 auto",
    borderRadius: "50%",
    border: collected ? "3px solid var(--ca-ink)" : "3px solid #bdc6c2",
    background: collected ? "var(--paper)" : "#f1f3f1",
    color: collected ? "var(--ca-ink)" : "#96a19d",
    filter: collected ? undefined : "grayscale(0.8)",
    transform: `rotate(-5deg) scale(${pressed ? 1.35 : 1})`,
    opacity: pressed ? 0.55 : 1,
    transition: "transform 260ms ease-out, opacity 260ms ease-out",
    cursor: collected ? "default" : "pointer",
    font: "inherit",
    padding: 0
  };
  const ringStyle: CSSProperties = {
    position: "absolute",
    inset: 9,
    borderRadius: "50%",
    border: collected ? "2px dashed rgba(102, 85, 0, 0.6)" : "2px dashed rgba(150, 161, 157, 0.6)",
    pointerEvents: "none"
  };

  return (
    <div
      style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 6, padding: 10 }}
    >
      <button
        type="button"
        style={markStyle}
        onClick={handleCollect}
        disabled={collected}
        aria-label={collected ? `スタンプ（${def.label}）取得済み` : `スタンプ（${def.label}）を取得する`}
      >
        <span style={ringStyle} aria-hidden="true" />
        <span style={{ fontSize: 30, fontWeight: 900, lineHeight: 1 }} aria-hidden="true">
          {def.kanji}
        </span>
      </button>
      <span style={{ color: "var(--muted)", fontSize: "0.78rem", fontWeight: 800 }}>
        {collected ? "取得済み" : "スタンプ"}
      </span>
      {collected ? (
        <button
          type="button"
          onClick={handleRemove}
          style={{
            border: "none",
            background: "none",
            color: "var(--muted)",
            fontSize: "0.78rem",
            fontWeight: 800,
            textDecoration: "underline",
            cursor: "pointer",
            padding: "2px 4px"
          }}
        >
          取り消す
        </button>
      ) : null}
      {message ? (
        <p role="status" style={{ margin: 0, color: "var(--primary-ink)", fontSize: "0.85rem", fontWeight: 800, textAlign: "center" }}>
          {message}
        </p>
      ) : null}
      <Link
        href="/points/"
        style={{
          color: "var(--muted)",
          fontSize: "0.78rem",
          fontWeight: 800,
          textDecoration: "underline",
          padding: "2px 4px"
        }}
      >
        スタンプとポイントの進捗を見る
      </Link>
    </div>
  );
}
