"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { usePointsState } from "@/lib/usePointsState";
import PointsRedeemSection from "@/components/PointsRedeemSection";
import {
  POINTS_EVENT,
  SHARE_MILESTONES,
  SHARE_POINTS,
  STREAK_BONUSES,
  VIEW_POINTS,
  buildExportText,
  parseImportText,
  readPoints,
  type PointsImportSummary
} from "@/lib/points";
import { BALANCE_SITES, mirrorBalance, readBalances, type BalancesState } from "@/lib/balances";
import {
  CAREER_STAMPS,
  STAMPS_PER_SITE,
  STAMP_EVENT,
  STAMP_SITES,
  STAMP_TOTAL,
  hasStamp,
  readStampState,
  stampCount,
  stampCountForSite,
  writeStampState,
  type StampState
} from "@/lib/stamps";

const tileMarkStyle = (got: boolean): CSSProperties => ({
  position: "relative",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  width: 78,
  height: 78,
  borderRadius: "50%",
  border: got ? "3px solid var(--ca-ink)" : "3px solid #bdc6c2",
  background: got ? "var(--paper)" : "#f1f3f1",
  color: got ? "var(--ca-ink)" : "#96a19d",
  filter: got ? undefined : "grayscale(0.8)",
  transform: "rotate(-5deg)"
});

const tileRingStyle = (got: boolean): CSSProperties => ({
  position: "absolute",
  inset: 9,
  borderRadius: "50%",
  border: got ? "2px dashed rgba(102, 85, 0, 0.6)" : "2px dashed rgba(150, 161, 157, 0.6)",
  pointerEvents: "none"
});

function formatDateTime(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("ja-JP", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(date);
}

export default function PointsPanel() {
  const points = usePointsState();
  const [stampState, setStampState] = useState<StampState | null>(null);
  const [balancesState, setBalancesState] = useState<BalancesState | null>(null);
  const [exportCopied, setExportCopied] = useState(false);
  const [importText, setImportText] = useState("");
  const [importSummary, setImportSummary] = useState<PointsImportSummary | null>(null);
  const [importError, setImportError] = useState("");
  const [importDone, setImportDone] = useState(false);
  const importFileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setStampState(readStampState()), 0);
    function sync() {
      setStampState(readStampState());
    }
    window.addEventListener(STAMP_EVENT, sync);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(STAMP_EVENT, sync);
    };
  }, []);

  // 残高一覧：表示時に自サイト（career）の残高を localStorage（正本）から
  // 共有クッキーへ書き写し直し（クッキーが消えていた場合などの自己回復）、
  // そのうえで他サイトの書き写しを読み取る。
  useEffect(() => {
    const timer = window.setTimeout(() => {
      mirrorBalance("career", readPoints().balance);
      setBalancesState(readBalances());
    }, 0);
    function sync() {
      setBalancesState(readBalances());
    }
    window.addEventListener(POINTS_EVENT, sync);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(POINTS_EVENT, sync);
    };
  }, []);

  function handleExportDownload() {
    const text = buildExportText(points.state, readStampState());
    const blob = new Blob([text], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "manapick-points-career.json";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function handleExportCopy() {
    try {
      await navigator.clipboard.writeText(buildExportText(points.state, readStampState()));
      setExportCopied(true);
    } catch {
      setExportCopied(false);
    }
  }

  function checkImport(text: string) {
    setImportDone(false);
    if (!text.trim()) {
      setImportSummary(null);
      setImportError("");
      return;
    }
    const result = parseImportText(text);
    if (result.ok) {
      setImportSummary(result.summary);
      setImportError("");
    } else {
      setImportSummary(null);
      setImportError(result.error);
    }
  }

  async function handleImportFile(file: File | null) {
    if (!file) return;
    const text = await file.text();
    setImportText(text);
    checkImport(text);
  }

  function confirmImport() {
    const result = parseImportText(importText);
    if (!result.ok) {
      setImportError(result.error);
      setImportSummary(null);
      return;
    }
    // 完了フラグは端末間のどちらかで完了済みなら維持し、二重付与を防ぐ
    // （本家のポイント画面と同じ扱い）。
    const current = readStampState();
    const mergedStamps: StampState =
      current.done && !result.stamps.done
        ? { ...result.stamps, done: true, doneAt: current.doneAt }
        : result.stamps;
    points.save(result.state);
    writeStampState(mergedStamps);
    setStampState(mergedStamps);
    setImportSummary(null);
    setImportText("");
    setImportDone(true);
    if (importFileRef.current) importFileRef.current.value = "";
  }

  const balance = points.ready ? points.state.balance : 0;
  const streakDays = points.ready ? points.state.streakDays : 0;
  // 合計は記録のあるサイト分だけの単純合計（自サイトは localStorage の正本、
  // 他サイトは共有クッキーの書き写し。記録の無いサイトは含めない）。
  const balancesTotal = BALANCE_SITES.reduce((total, info) => {
    if (info.site === "career") return total + balance;
    const recorded = balancesState?.b[info.site];
    return recorded === undefined ? total : total + recorded;
  }, 0);
  const stampsReady = stampState !== null;
  const currentStampState = stampState ?? readStampState();

  return (
    <>
      <section aria-labelledby="points-balance-title">
        <h2 id="points-balance-title">いまのポイント</h2>
        <dl>
          <div>
            <dt>残高</dt>
            <dd>
              <strong>{balance}pt</strong>
            </dd>
          </div>
          <div>
            <dt>連続閲覧</dt>
            <dd>{streakDays}日</dd>
          </div>
          <div>
            <dt>最終訪問日</dt>
            <dd>{points.state.lastVisitDate ?? "まだありません"}</dd>
          </div>
        </dl>
        <p>
          ポイントはこの端末のブラウザに保存されます（アカウント登録は不要です）。残高はサイトごとに
          分かれています。500ptたまると、下の「プレミアムと交換する」から対象商品と交換できます。
        </p>
      </section>

      <section aria-labelledby="points-balances-title">
        <h2 id="points-balances-title">6サイトの残高一覧</h2>
        <ul>
          {BALANCE_SITES.map((info) => {
            const isOwn = info.site === "career";
            const recorded = isOwn ? balance : balancesState?.b[info.site];
            return (
              <li key={info.site}>
                <a href={info.url} target="_blank" rel="noopener noreferrer">
                  {info.label}
                </a>
                {isOwn ? <>（このサイト）</> : null}：{recorded === undefined ? "—" : `${recorded} pt`}
              </li>
            );
          })}
        </ul>
        <p>
          <strong>合計 {balancesTotal} pt</strong>
        </p>
        <p>
          残高はサイトごとに分かれています。合計は記録のあるサイト分を足した目安で、プレミアムとの交換はサイトごとの残高（500pt）で行います。
        </p>
      </section>

      <section aria-labelledby="points-rules-title">
        <h2 id="points-rules-title">ポイントのつき方</h2>
        <ul>
          <li>サイトを見ると1日1回 {VIEW_POINTS}pt。</li>
          <li>
            連続で見ると節目でボーナス：3日 +{STREAK_BONUSES[3]}pt／5日 +{STREAK_BONUSES[5]}pt／10日 +
            {STREAK_BONUSES[10]}pt／20日 +{STREAK_BONUSES[20]}pt／30日 +{STREAK_BONUSES[30]}pt
            （30日周期で繰り返し。1日空くと連続日数は最初から）。
          </li>
          <li>
            記事を共有すると1件 {SHARE_POINTS}pt（同じ記事は1回まで）。その日の共有が3件目 +
            {SHARE_MILESTONES[3]}pt／5件目 +{SHARE_MILESTONES[5]}pt／10件目 +{SHARE_MILESTONES[10]}pt
            のボーナス（日付が変わるとその日の件数は数え直し）。
          </li>
          <li>
            スタンプラリー：6サイトのスタンプ全{STAMP_TOTAL}個を集めると、最後のスタンプを取得した
            サイトの残高へ100pt（1回のみ）。
          </li>
        </ul>
      </section>

      <section aria-labelledby="points-stamps-title">
        <h2 id="points-stamps-title">スタンプラリー（6サイト共通）</h2>
        <p>
          集めたスタンプ：{stampsReady ? stampCount(currentStampState) : 0}/{STAMP_TOTAL}個
          {currentStampState.done ? (
            <>（全{STAMP_TOTAL}個そろいました。100ptは最後のスタンプを取得したサイトの残高に加わっています）</>
          ) : (
            <>（あと{STAMP_TOTAL - stampCount(currentStampState)}個。全{STAMP_TOTAL}個そろうと、最後のスタンプを取得したサイトへ100pt）</>
          )}
        </p>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(132px, 1fr))",
            gap: 12,
            margin: "12px 0"
          }}
        >
          {CAREER_STAMPS.map((stamp) => {
            const got = hasStamp(currentStampState, "career", stamp.id);
            return (
              <div
                key={stamp.id}
                style={{
                  minHeight: 174,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  textAlign: "center",
                  padding: 10
                }}
              >
                <span style={tileMarkStyle(got)} aria-hidden="true">
                  <span style={tileRingStyle(got)} aria-hidden="true" />
                  <span style={{ fontSize: 30, fontWeight: 900, lineHeight: 1 }}>{stamp.kanji}</span>
                </span>
                <strong>{stamp.label}</strong>
                {got ? <span>取得済み</span> : <Link href={stamp.href}>探しに行く</Link>}
              </div>
            );
          })}
        </div>
        <ul>
          {STAMP_SITES.filter((info) => info.site !== "career").map((info) => {
            const count = stampCountForSite(currentStampState, info.site);
            return (
              <li key={info.site}>
                <strong>{info.label}</strong>：{count}/{STAMPS_PER_SITE}個
                {count < STAMPS_PER_SITE ? (
                  <>
                    {" "}
                    <a href={info.url} target="_blank" rel="noopener noreferrer">
                      スタンプを探しに行く
                    </a>
                  </>
                ) : (
                  <>（全部そろっています）</>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <PointsRedeemSection />

      <section aria-labelledby="points-transfer-title">
        <h2 id="points-transfer-title">書き出し・読み込み</h2>
        <p>
          ポイントはこの端末のブラウザにだけ保存されます。機種変更のときは、先に書き出して、
          新しい端末で読み込んでください。読み込みは今の内容との合算ではなく、
          書き出した内容への置き換えです。スタンプの取得状態も一緒に書き出されます。
        </p>
        <p>
          <button type="button" onClick={handleExportDownload}>
            ファイルに書き出す（JSON）
          </button>{" "}
          <button type="button" onClick={handleExportCopy}>
            {exportCopied ? "コピー済み" : "テキストをコピー"}
          </button>
        </p>
        <div>
          <label htmlFor="points-import-text">読み込むデータ（ファイルを選ぶか、テキストを貼り付け）</label>
          <input
            ref={importFileRef}
            id="points-import-file"
            type="file"
            accept="application/json,.json,.txt"
            onChange={(event) => handleImportFile(event.target.files?.[0] ?? null)}
          />
          <textarea
            id="points-import-text"
            rows={5}
            value={importText}
            onChange={(event) => setImportText(event.target.value)}
            onBlur={() => checkImport(importText)}
            placeholder="書き出したテキストをここに貼り付け"
            style={{ width: "100%" }}
          />
          {importError ? (
            <p role="alert" style={{ color: "var(--ca-ink)" }}>
              {importError}
            </p>
          ) : null}
          {importSummary ? (
            <div>
              <p>
                読み込む内容：{importSummary.balance}pt／連続 {importSummary.streakDays}日／最終訪問日{" "}
                {importSummary.lastVisitDate ?? "なし"}／スタンプ {importSummary.stampCount}個／書き出し日時{" "}
                {formatDateTime(importSummary.exportedAt)}
              </p>
              <p>今の端末のポイントは、この内容に置き換わります。</p>
              <button type="button" onClick={confirmImport}>
                この内容で置き換える
              </button>
            </div>
          ) : null}
          {importDone ? <p role="status">読み込みました。</p> : null}
        </div>
      </section>
    </>
  );
}
