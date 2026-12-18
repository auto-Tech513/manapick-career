"use client";

import { useEffect } from "react";
import { jstDateKey, readPoints, recordDailyVisit, reportEarnings, writePoints } from "@/lib/points";

/**
 * ポイントの閲覧分（5pt/日＋連続ボーナス）を全ページで記録する。
 * 1日1回だけ付くため、記録済みの日は何もしない。表示は持たない。
 */
export default function PointsTracker() {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const result = recordDailyVisit(readPoints(), jstDateKey());
      if (result.earnings.length === 0) return;
      writePoints(result.state);
      reportEarnings(result.earnings, result.state.balance);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  return null;
}
