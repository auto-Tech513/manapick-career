"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import { jstDateKey, readPoints, recordDailyVisit, reportEarnings, writePoints } from "@/lib/points";

/**
 * ポイントの閲覧分（5pt/日＋連続ボーナス）を全ページで記録する。
 * 1日1回だけ付くため、記録済みの日は何もしない。付与ルールは lib/points のまま。
 * 付与があったときだけ、内訳と残高つきの通知をページ上部に出す
 * （ai の付与トーストと同じ中身の揃え方：付与時のみ・内訳＋残高・6.5秒で
 * 自動消去・通知全体がポイント画面へのリンク・閉じるボタンなし。
 * 形は career の既存部品の流儀＝テーマ変数を使ったインライン指定で作る）。
 */

type GrantNotice = {
  total: number;
  balance: number;
  streakDays: number;
  withStreakBonus: boolean;
};

const noticeCardStyle: CSSProperties = {
  position: "fixed",
  // レール（40px）＋スティッキーヘッダー（70px）の下に置き、ヘッダーの
  // ボタン類と重ならない位置にする（スクロール後はヘッダー下に浮く形）。
  top: 118,
  right: 16,
  zIndex: 250,
  display: "block",
  maxWidth: "min(360px, calc(100vw - 32px))",
  padding: "12px 16px",
  borderRadius: "var(--radius-2)",
  background: "var(--night)",
  color: "#fff",
  boxShadow: "var(--shadow-2)",
  textDecoration: "none"
};

const noticeMainStyle: CSSProperties = {
  display: "block",
  fontWeight: 900,
  fontSize: 15,
  lineHeight: 1.5
};

const noticeLinkStyle: CSSProperties = {
  display: "block",
  marginTop: 2,
  fontWeight: 700,
  fontSize: 12.5,
  color: "var(--primary)"
};

export default function PointsTracker() {
  const [notice, setNotice] = useState<GrantNotice | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const result = recordDailyVisit(readPoints(), jstDateKey());
      if (result.earnings.length === 0) return;
      writePoints(result.state);
      reportEarnings(result.earnings, result.state.balance);
      setNotice({
        total: result.earnings.reduce((sum, earning) => sum + earning.points, 0),
        balance: result.state.balance,
        streakDays: result.state.streakDays,
        withStreakBonus: result.earnings.some((earning) => earning.kind === "streak")
      });
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 6500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  if (!notice) return null;
  return (
    <Link href="/points/" style={noticeCardStyle} role="status">
      <span style={noticeMainStyle}>
        {notice.withStreakBonus
          ? `ポイント +${notice.total}pt（連続${notice.streakDays}日ボーナス込み）｜残高 ${notice.balance}pt`
          : `閲覧ポイント +${notice.total}pt｜残高 ${notice.balance}pt`}
      </span>
      <span style={noticeLinkStyle}>ポイントと進捗を見る →</span>
    </Link>
  );
}
