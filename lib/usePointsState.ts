"use client";

import { useEffect, useState } from "react";
import {
  EMPTY_POINTS,
  POINTS_EVENT,
  POINTS_KEY,
  jstDateKey,
  readPoints,
  recordDailyVisit,
  recordShare,
  reportEarnings,
  writePoints,
  type PointsState
} from "@/lib/points";

export function usePointsState() {
  const [state, setState] = useState<PointsState>(EMPTY_POINTS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const storageTimer = window.setTimeout(() => {
      setState(readPoints());
      setReady(true);
    }, 0);

    function sync() {
      setState(readPoints());
    }

    function handleStorage(event: StorageEvent) {
      if (!event.key || event.key === POINTS_KEY) sync();
    }

    window.addEventListener(POINTS_EVENT, sync);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.clearTimeout(storageTimer);
      window.removeEventListener(POINTS_EVENT, sync);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  /** 今日の閲覧分（5pt＋連続ボーナス）を記録する。記録済みなら何もしない */
  function visit() {
    const result = recordDailyVisit(readPoints(), jstDateKey());
    if (result.earnings.length === 0) return result;
    writePoints(result.state);
    setState(result.state);
    reportEarnings(result.earnings, result.state.balance);
    return result;
  }

  /** 記事の共有を記録する（同じ記事は1回まで） */
  function share(articleId: string) {
    const result = recordShare(readPoints(), articleId, jstDateKey());
    if (result.earnings.length === 0) return result;
    writePoints(result.state);
    setState(result.state);
    reportEarnings(result.earnings, result.state.balance);
    return result;
  }

  /** 読み込みなど、加工済みの状態をそのまま保存する */
  function save(next: PointsState) {
    writePoints(next);
    setState(next);
  }

  return { state, ready, visit, share, save };
}
