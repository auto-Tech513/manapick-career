import { trackEvent } from "@/lib/analytics";
import { mirrorBalance, type BalanceSiteKey } from "@/lib/balances";
import { normalizeStamps, stampCount, type StampState } from "@/lib/stamps";

// ポイント制度（指示229、確定仕様 2026-12-18）の画面側クライアント。
// 本家（manapick）の lib/points.ts と同一の共通形式（版数2）で、
// サイト固有の値（POINTS_SITE）だけが違う。
// - 保存は端末ローカル（localStorage）のみ。キーは manapick-points 系の
//   名前空間で、書き出し形式はサイト共通（残高はサイトごとに分かれる）。
// - 付与：閲覧 5pt/日（1日1回）、連続閲覧ボーナスは30日周期で繰り返す、
//   共有 5pt/件（同じ記事は1回まで）＋その日の共有数の節目ボーナス。
// - プレミアム交換の UI は components/PointsRedeemSection.tsx で接続済み。
//   実発行は Worker 側の対応表（C-8）とクーポン（C-7）が前提で、前提が
//   揃うまでは受け口がエラーを返し、差し引きは発行成功の後だけ行われる。

export const POINTS_KEY = "manapick-points:v1";
export const POINTS_EVENT = "manapick:points-change";
export const POINTS_SITE = "career";
export const POINTS_FORMAT = "manapick-points";
// 版数2：スタンプラリー（指示232）の取得状態を書き出し／読み込みの対象へ追加。
export const POINTS_FORMAT_VERSION = 2;

export const VIEW_POINTS = 5;
export const SHARE_POINTS = 5;

/** 連続閲覧ボーナス。連続日数を30日周期に畳んだ位置（1〜30）→ ボーナス pt */
export const STREAK_BONUSES: Record<number, number> = {
  3: 10,
  5: 20,
  10: 40,
  20: 80,
  30: 120
};

/** 共有の節目ボーナス。その日の共有件数 → ボーナス pt（累計の節目ボーナスは無い） */
export const SHARE_MILESTONES: Record<number, number> = {
  3: 5,
  5: 10,
  10: 20
};

export type PointsEarnKind = "view" | "streak" | "share" | "share_milestone" | "stamp_complete";
export type PointsEarning = { kind: PointsEarnKind; points: number };

export type PointsRedemption = {
  productSlug: string;
  code: string;
  redeemedAt: string;
  screenshotSent: boolean;
};

export type PointsState = {
  version: number;
  site: string;
  balance: number;
  /** 連続閲覧日数（暦日・日本時間。1日空くとリセット） */
  streakDays: number;
  lastVisitDate: string | null;
  /** 共有済みの記事（同じ記事の共有は1回まで） */
  sharedArticles: string[];
  /** sharesToday が属する日（日本時間の YYYY-MM-DD） */
  shareDate: string | null;
  sharesToday: number;
  redemptions: PointsRedemption[];
  updatedAt: string | null;
};

export const EMPTY_POINTS: PointsState = {
  version: POINTS_FORMAT_VERSION,
  site: POINTS_SITE,
  balance: 0,
  streakDays: 0,
  lastVisitDate: null,
  sharedArticles: [],
  shareDate: null,
  sharesToday: 0,
  redemptions: [],
  updatedAt: null
};

/** 日本時間の YYYY-MM-DD（本家の lib/retention.ts の jstDateKey と同じ実装） */
export function jstDateKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat("ja-JP", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function daysBetween(left: string, right: string) {
  const leftDate = Date.parse(left + "T00:00:00Z");
  const rightDate = Date.parse(right + "T00:00:00Z");
  if (!Number.isFinite(leftDate) || !Number.isFinite(rightDate)) return 0;
  return Math.round((leftDate - rightDate) / 86400000);
}

function normalizeRedemptions(raw: unknown): PointsRedemption[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const value = item as Partial<PointsRedemption>;
    if (typeof value.productSlug !== "string" || typeof value.code !== "string" || typeof value.redeemedAt !== "string") {
      return [];
    }
    return [
      {
        productSlug: value.productSlug,
        code: value.code,
        redeemedAt: value.redeemedAt,
        screenshotSent: value.screenshotSent === true
      }
    ];
  });
}

export function normalizePoints(raw: unknown): PointsState {
  if (!raw || typeof raw !== "object") return EMPTY_POINTS;
  const value = raw as Partial<PointsState>;
  return {
    version: POINTS_FORMAT_VERSION,
    site: POINTS_SITE,
    balance: Math.max(0, Math.floor(Number(value.balance) || 0)),
    streakDays: Math.max(0, Math.floor(Number(value.streakDays) || 0)),
    lastVisitDate: typeof value.lastVisitDate === "string" ? value.lastVisitDate : null,
    sharedArticles: Array.isArray(value.sharedArticles)
      ? Array.from(new Set(value.sharedArticles.filter((item): item is string => typeof item === "string")))
      : [],
    shareDate: typeof value.shareDate === "string" ? value.shareDate : null,
    sharesToday: Math.max(0, Math.floor(Number(value.sharesToday) || 0)),
    redemptions: normalizeRedemptions(value.redemptions),
    updatedAt: typeof value.updatedAt === "string" ? value.updatedAt : null
  };
}

export function readPoints(): PointsState {
  if (typeof window === "undefined") return EMPTY_POINTS;
  try {
    const raw = window.localStorage.getItem(POINTS_KEY);
    return normalizePoints(raw ? JSON.parse(raw) : null);
  } catch {
    return EMPTY_POINTS;
  }
}

export function writePoints(state: PointsState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(POINTS_KEY, JSON.stringify(state));
    // 6サイト残高一覧の共有クッキーへ、自サイト（career）の残高だけを書き写す
    // （他サイトの値は保持される。lib/balances.ts の mirrorBalance が担保）。
    // 保存の集約点はここだけなので、閲覧・連続・共有・節目・スタンプ完了・
    // 読み込み置き換えの全経路が自動で対象になる。
    mirrorBalance(POINTS_SITE as BalanceSiteKey, state.balance);
    window.dispatchEvent(new CustomEvent(POINTS_EVENT));
  } catch {
    // localStorage can be unavailable; keep the UI usable.
  }
}

/** 獲得したポイントを GA4（points_earn）へ送る */
export function reportEarnings(earnings: PointsEarning[], balance: number) {
  for (const earning of earnings) {
    trackEvent("points_earn", { kind: earning.kind, points: earning.points, balance });
  }
}

/**
 * その日の閲覧分を記録する。1日1回だけ 5pt、連続日数が節目（30日周期）に
 * 当たれば連続ボーナスも付ける。今日分が記録済みなら何もしない。
 */
export function recordDailyVisit(previous: PointsState, today = jstDateKey()) {
  const current = normalizePoints(previous);
  if (current.lastVisitDate === today) {
    return { state: current, earnings: [] as PointsEarning[] };
  }
  const streakDays = current.lastVisitDate && daysBetween(today, current.lastVisitDate) === 1 ? current.streakDays + 1 : 1;
  const earnings: PointsEarning[] = [{ kind: "view", points: VIEW_POINTS }];
  const cycleDay = ((streakDays - 1) % 30) + 1;
  const streakBonus = STREAK_BONUSES[cycleDay];
  if (streakBonus) earnings.push({ kind: "streak", points: streakBonus });
  const gained = earnings.reduce((total, earning) => total + earning.points, 0);
  const state: PointsState = {
    ...current,
    balance: current.balance + gained,
    streakDays,
    lastVisitDate: today,
    updatedAt: new Date().toISOString()
  };
  return { state, earnings };
}

/**
 * 記事の共有を記録する。同じ記事は1回まで 5pt。その日の共有件数が節目
 * （3・5・10件目）に当たれば節目ボーナスも付ける。日付が変わると
 * その日の件数は数え直しになる。
 */
export function recordShare(previous: PointsState, articleId: string, today = jstDateKey()) {
  const current = normalizePoints(previous);
  if (!articleId || current.sharedArticles.includes(articleId)) {
    return { state: current, earnings: [] as PointsEarning[] };
  }
  const sharesToday = current.shareDate === today ? current.sharesToday + 1 : 1;
  const earnings: PointsEarning[] = [{ kind: "share", points: SHARE_POINTS }];
  const milestone = SHARE_MILESTONES[sharesToday];
  if (milestone) earnings.push({ kind: "share_milestone", points: milestone });
  const gained = earnings.reduce((total, earning) => total + earning.points, 0);
  const state: PointsState = {
    ...current,
    balance: current.balance + gained,
    sharedArticles: [...current.sharedArticles, articleId],
    shareDate: today,
    sharesToday,
    updatedAt: new Date().toISOString()
  };
  return { state, earnings };
}

// ---- 書き出し／読み込み（機種変更対策。形式はサイト共通） ----

export type PointsExport = {
  format: typeof POINTS_FORMAT;
  version: number;
  site: string;
  exportedAt: string;
  data: {
    balance: number;
    streakDays: number;
    lastVisitDate: string | null;
    sharedArticles: string[];
    shareDate: string | null;
    sharesToday: number;
    redemptions: PointsRedemption[];
    /** スタンプラリーの取得状態（共有クッキーの状態そのまま。版数2で追加） */
    stamps: {
      got: Record<string, string[]>;
      done: boolean;
      doneAt: string | null;
    };
  };
  checksum: string;
};

function checksumOf(text: string) {
  // FNV-1a 32bit。壊れたデータ・貼り間違いの検出用（改ざん対策ではない）。
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

function exportPayload(state: PointsState, stamps: StampState, exportedAt: string): Omit<PointsExport, "checksum"> {
  const current = normalizePoints(state);
  const stampState = normalizeStamps(stamps);
  return {
    format: POINTS_FORMAT,
    version: POINTS_FORMAT_VERSION,
    site: POINTS_SITE,
    exportedAt,
    data: {
      balance: current.balance,
      streakDays: current.streakDays,
      lastVisitDate: current.lastVisitDate,
      sharedArticles: current.sharedArticles,
      shareDate: current.shareDate,
      sharesToday: current.sharesToday,
      redemptions: current.redemptions,
      stamps: {
        got: stampState.got,
        done: stampState.done,
        doneAt: stampState.doneAt
      }
    }
  };
}

export function buildExportText(state: PointsState, stamps: StampState) {
  const payload = exportPayload(state, stamps, new Date().toISOString());
  const checksum = checksumOf(JSON.stringify(payload));
  const full: PointsExport = { ...payload, checksum };
  return JSON.stringify(full, null, 2);
}

export type PointsImportSummary = {
  balance: number;
  streakDays: number;
  lastVisitDate: string | null;
  exportedAt: string;
  stampCount: number;
};

export type PointsImportResult =
  | { ok: true; summary: PointsImportSummary; state: PointsState; stamps: StampState }
  | { ok: false; error: string };

/**
 * 書き出しテキストを検証する。チェック値が合わない・形式や版数が違う・
 * 別のサイトのデータの場合は理由を返す。読み込みは合算ではなく置き換え。
 */
export function parseImportText(text: string): PointsImportResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text.trim());
  } catch {
    return { ok: false, error: "テキストを読み取れませんでした。書き出した内容をそのまま貼ってください。" };
  }
  if (!parsed || typeof parsed !== "object") {
    return { ok: false, error: "ポイントのデータではないようです。" };
  }
  const value = parsed as Partial<PointsExport>;
  if (value.format !== POINTS_FORMAT) {
    return { ok: false, error: "ポイントのデータではないようです。" };
  }
  if (value.version !== POINTS_FORMAT_VERSION) {
    return { ok: false, error: "データの形式の版数が違うため読み込めません。" };
  }
  if (value.site !== POINTS_SITE) {
    return { ok: false, error: "別のサイトのポイントデータです。残高はサイトごとに分かれているため読み込めません。" };
  }
  if (typeof value.checksum !== "string" || typeof value.exportedAt !== "string" || !value.data) {
    return { ok: false, error: "データが壊れているようです（必要な項目がありません）。" };
  }
  const payload: Omit<PointsExport, "checksum"> = {
    format: POINTS_FORMAT,
    version: value.version,
    site: value.site,
    exportedAt: value.exportedAt,
    data: value.data
  };
  if (checksumOf(JSON.stringify(payload)) !== value.checksum) {
    return { ok: false, error: "データが壊れているようです（チェック値が一致しません）。" };
  }
  const state = normalizePoints({ ...value.data, version: POINTS_FORMAT_VERSION, site: POINTS_SITE });
  // スタンプ分は共有クッキーの状態（got・done・doneAt）をそのまま復元する。
  const stampData = value.data.stamps;
  const stamps = normalizeStamps({
    v: 1,
    got: stampData?.got,
    done: stampData?.done,
    doneAt: stampData?.doneAt
  });
  return {
    ok: true,
    summary: {
      balance: state.balance,
      streakDays: state.streakDays,
      lastVisitDate: state.lastVisitDate,
      exportedAt: value.exportedAt,
      stampCount: stampCount(stamps)
    },
    state,
    stamps
  };
}
