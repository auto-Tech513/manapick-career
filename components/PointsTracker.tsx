"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import { trackEvent } from "@/lib/analytics";
import { jstDateKey, readPoints, recordDailyVisit, reportEarnings, STREAK_BONUSES, writePoints } from "@/lib/points";
import {
  daysToNextStreakBonus,
  decidePopup,
  motivateMilestoneLine,
  readPopupSessionShown,
  readPopups,
  readWelcomeShown,
  syncReachEpisode,
  writePopupSessionShown,
  writePopups,
  writeWelcomeShown,
  type PopupType
} from "@/lib/points-popups";
import { readStampState, stampCount, STAMP_TOTAL } from "@/lib/stamps";

/**
 * ポイントの閲覧分（5pt/日＋連続ボーナス）を全ページで記録し、浮き出しを
 * 共通契約（指示229拡張・2026-12-19）の優先順位 R ＞ 付与通知 ＞ M ＞ F に、
 * 初回訪問者向け紹介ポップアップ（指示245・2026-12-21）を R の次へ差し込んだ
 * R ＞ 紹介 ＞ 付与通知 ＞ M ＞ F で直列化して出す
 * （1ページ最大1つ、ポップアップは1セッション最大1つ）。
 * 表示の土台は入口追加の付与通知カード（上部・全体リンク・6.5秒）。
 * ポップアップ（R/紹介/F/M）には閉じるボタンを付け、自動消去は R 15秒・紹介/F/M 10秒。
 * 紹介は career の既存ポップアップと同じカード部品・様式で出し、リンクだけを
 * 3件の行き先別リンク行にする。表示済みフラグは lib/points-popups の
 * manapick-welcome-popup に持ち、表示した時点で記録して以後は出さない。
 * 付与通知カード自体の形（閉じるボタンなし・6.5秒）は変えない。
 */

type GrantNotice = {
  total: number;
  balance: number;
  streakDays: number;
  withStreakBonus: boolean;
};

type PopupNotice = {
  type: PopupType;
  heading: string;
  lines: string[];
  /** 紹介ポップアップ用：行き先別のリンク行（ある場合はカード全体リンクにしない） */
  links?: { label: string; href: string }[];
};

const noticeCardStyle: CSSProperties = {
  position: "fixed",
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

const noticeBodyStyle: CSSProperties = {
  display: "block",
  marginTop: 2,
  fontWeight: 500,
  fontSize: 13,
  lineHeight: 1.6
};

const noticeLinkStyle: CSSProperties = {
  display: "block",
  marginTop: 2,
  fontWeight: 700,
  fontSize: 12.5,
  color: "var(--primary)"
};

const popupCloseStyle: CSSProperties = {
  position: "absolute",
  top: 4,
  right: 4,
  width: 32,
  height: 32,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  border: "none",
  borderRadius: "var(--radius-2)",
  background: "transparent",
  color: "#fff",
  fontSize: 18,
  lineHeight: 1,
  cursor: "pointer"
};

const POPUP_TIMEOUT: Record<PopupType, number> = { reach500: 15000, welcome: 10000, intro: 10000, motivate: 10000 };
const POPUP_DELAY: Record<PopupType, number> = { reach500: 0, welcome: 1500, intro: 1500, motivate: 2000 };

function grantLine(grant: GrantNotice): string {
  return grant.withStreakBonus
    ? `ポイント +${grant.total}pt（連続${grant.streakDays}日ボーナス込み）｜残高 ${grant.balance}pt`
    : `閲覧ポイント +${grant.total}pt｜残高 ${grant.balance}pt`;
}

/** 入口（フッター・ドロワー・トップ紹介節）の /points/ リンクかをクリック対象から判定する */
function entryKindFor(target: HTMLElement): "footer" | "drawer" | "top_section" | null {
  const anchor = target.closest("a");
  if (!anchor) return null;
  let pathname = "";
  try {
    pathname = new URL(anchor.href, window.location.href).pathname;
  } catch {
    return null;
  }
  if (pathname !== "/points/") return null;
  if (anchor.closest("footer")) return "footer";
  if (anchor.closest(".cm-drawer")) return "drawer";
  if (anchor.closest('section[aria-labelledby="points-intro-title"]')) return "top_section";
  return null;
}

export default function PointsTracker() {
  const [grant, setGrant] = useState<GrantNotice | null>(null);
  const [popup, setPopup] = useState<PopupNotice | null>(null);

  // 入口クリック計測 points_entry_click（入口追加の3点のみ。同等の既存計測は無かったため追加）
  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (!(event.target instanceof HTMLElement)) return;
      const entry = entryKindFor(event.target);
      if (entry) trackEvent("points_entry_click", { site: "career", entry });
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => {
      timers.push(window.setTimeout(fn, ms));
    };

    later(() => {
      const today = jstDateKey();
      const isPointsPage = window.location.pathname === "/points/" || window.location.pathname === "/points";
      const before = readPoints();
      const result = recordDailyVisit(before, today);
      let points = before;
      let grantNotice: GrantNotice | null = null;
      if (result.earnings.length > 0) {
        writePoints(result.state);
        reportEarnings(result.earnings, result.state.balance);
        points = result.state;
        grantNotice = {
          total: result.earnings.reduce((sum, earning) => sum + earning.points, 0),
          balance: result.state.balance,
          streakDays: result.state.streakDays,
          withStreakBonus: result.earnings.some((earning) => earning.kind === "streak")
        };
      } else {
        points = readPoints();
      }

      let popups = readPopups();
      popups = { ...syncReachEpisode(popups, points.balance), pv: popups.pv + 1 };
      if (isPointsPage) popups = { ...popups, pointsSeen: true };

      // M の基準（前回表示時点の残高・スタンプ数）がまだ無いユーザーについては、
      // 最初の評価で現在の残高・スタンプ数を基準として記録するだけで、その場では出さない
      // （lastAt を基準を記録した印とし、lastDate は表示した日ではないので null のまま）。
      // 基準が無いまま初期値（0）との差で「前進」と判定すると、新規ユーザーの2ページ目で
      // M が先行発火してセッション上限を消費し、F の3ページ目表示が奪われるため。
      const stampsTotalForBaseline = stampCount(readStampState());
      const hasPointsRecord = points.balance >= 1 || points.streakDays >= 2 || stampsTotalForBaseline > 0;
      if (hasPointsRecord && popups.m.lastAt === null && popups.m.lastDate === null) {
        popups = {
          ...popups,
          m: { lastDate: null, lastAt: new Date().toISOString(), bal: points.balance, stamps: stampsTotalForBaseline }
        };
      }
      writePopups(popups);

      // 検索やSNSから記事に直接来た人の本文を隠さないため、初回の案内はトップページだけで出す（2026-12-30）
      const isTop = window.location.pathname === "/";
      if (isPointsPage || (popups.pv <= 1 && !isTop)) return;

      const stampsTotal = stampCount(readStampState());
      const sessionShown = readPopupSessionShown();
      const decision = decidePopup(popups, {
        balance: points.balance,
        streakDays: points.streakDays,
        stampsTotal,
        today,
        isPointsPage,
        sessionShown,
        hasGrant: grantNotice !== null,
        welcomeShown: readWelcomeShown() || !isTop
      });

      const showPopup = (notice: PopupNotice, delay: number) => {
        later(() => {
          const now = new Date().toISOString();
          if (notice.type === "welcome") {
            // 紹介は表示した時点で表示済みフラグを記録し、以後は出さない（指示245）。
            writeWelcomeShown(now);
          } else {
            const current = readPopups();
            let next = current;
            if (notice.type === "reach500") {
              next = { ...next, r: { inEpisode: true, shown: next.r.shown + 1, lastAt: now } };
            } else if (notice.type === "intro") {
              next = { ...next, f: { shown: true, at: now } };
            } else {
              next = {
                ...next,
                m: { lastDate: today, lastAt: now, bal: points.balance, stamps: stampsTotal }
              };
            }
            writePopups(next);
          }
          writePopupSessionShown();
          trackEvent("points_popup_show", { popup_type: notice.type, site: "career" });
          setPopup(notice);
        }, delay);
      };

      if (decision.kind === "reach500") {
        const lines: string[] = [];
        if (grantNotice && before.balance < 500) lines.push(grantLine(grantNotice));
        lines.push("残高はサイトごとに分かれています。プレミアムとの交換は、交換対象の商品があるサイトで、サイトごとの残高（500pt）で行います。");
        showPopup({ type: "reach500", heading: "このサイトで500pt到達", lines }, POPUP_DELAY.reach500);
        return;
      }
      if (decision.kind === "welcome") {
        showPopup(
          {
            type: "welcome",
            heading: "manapick career へようこそ",
            lines: [
              "仕事と資格の『調べ物』と『きっかけ探し』のサイトです。職業ごとの年収やなり方、雇用保険・年金といった手続きのガイド、用語集を、初めての人にも分かる言葉でまとめています。"
            ],
            links: [
              { label: "職業を探す", href: "/career/" },
              { label: "ガイドを読む", href: "/guide/" },
              { label: "用語を調べる", href: "/glossary/" }
            ]
          },
          POPUP_DELAY.welcome
        );
        return;
      }
      if (decision.kind === "deferred-reach500") {
        if (grantNotice) setGrant(grantNotice);
        return;
      }
      if (decision.kind === "grant") {
        if (grantNotice) setGrant(grantNotice);
        return;
      }
      if (decision.kind === "motivate") {
        const lines = [`残高 ${points.balance}pt・連続${points.streakDays}日`];
        const milestone = motivateMilestoneLine(STAMP_TOTAL - stampsTotal, daysToNextStreakBonus(STREAK_BONUSES, points.streakDays));
        if (milestone) lines.push(milestone);
        showPopup({ type: "motivate", heading: "ポイントの進捗", lines }, POPUP_DELAY.motivate);
        return;
      }
      if (decision.kind === "intro") {
        showPopup(
          {
            type: "intro",
            heading: "ポイント・スタンプラリー",
            lines: [
              "読むだけでポイントがたまります。閲覧で1日5pt、共有で1件5pt、6サイトのスタンプを全部（30個）集めると100pt。500ptでプレミアムと交換できます。"
            ]
          },
          POPUP_DELAY.intro
        );
      }
    }, 0);
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, []);

  useEffect(() => {
    if (!grant) return;
    const timer = window.setTimeout(() => setGrant(null), 6500);
    return () => window.clearTimeout(timer);
  }, [grant]);

  useEffect(() => {
    if (!popup) return;
    const timer = window.setTimeout(() => {
      trackEvent("points_popup_close", { popup_type: popup.type, site: "career", method: "timeout" });
      setPopup(null);
    }, POPUP_TIMEOUT[popup.type]);
    return () => window.clearTimeout(timer);
  }, [popup]);

  const closePopup = () => {
    if (popup) {
      trackEvent("points_popup_close", { popup_type: popup.type, site: "career", method: "button" });
    }
    setPopup(null);
  };

  if (popup) {
    return (
      <div style={{ ...noticeCardStyle, paddingRight: 40 }} role="status">
        <button type="button" style={popupCloseStyle} aria-label="閉じる" onClick={closePopup}>
          ×
        </button>
        {popup.links ? (
          <>
            <span style={noticeMainStyle}>{popup.heading}</span>
            {popup.lines.map((line) => (
              <span key={line} style={noticeBodyStyle}>
                {line}
              </span>
            ))}
            {popup.links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                style={noticeLinkStyle}
                onClick={() =>
                  trackEvent("points_popup_click", { popup_type: popup.type, site: "career", link: link.href })
                }
              >
                {link.label} →
              </Link>
            ))}
          </>
        ) : (
          <Link
            href="/points/"
            style={{ display: "block", color: "inherit", textDecoration: "none" }}
            onClick={() => trackEvent("points_popup_click", { popup_type: popup.type, site: "career" })}
          >
            <span style={noticeMainStyle}>{popup.heading}</span>
            {popup.lines.map((line) => (
              <span key={line} style={noticeBodyStyle}>
                {line}
              </span>
            ))}
            <span style={noticeLinkStyle}>ポイントと進捗を見る →</span>
          </Link>
        )}
      </div>
    );
  }

  if (!grant) return null;
  return (
    <Link href="/points/" style={noticeCardStyle} role="status">
      <span style={noticeMainStyle}>{grantLine(grant)}</span>
      <span style={noticeLinkStyle}>ポイントと進捗を見る →</span>
    </Link>
  );
}
