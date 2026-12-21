// ポイント制度サイト内ポップアップ（指示229拡張・2026-12-19 共通契約）の状態と判定。
// 状態はサイト別 localStorage の manapick-points-popups に契約 §6 の形で保存し、
// 書き出し／読み込みデータには含めない（形式の版数は2のまま）。
// セッション上限は sessionStorage の同名キー {"popupShown":true} で判定する。
// 初回訪問者向け紹介ポップアップ（指示245・2026-12-21）は別種別 welcome として
// 同じ直列化に加える。表示済みフラグは契約 §6 の形を変えないよう別キー
// manapick-welcome-popup に持ち、部品・様式は career の既存ポップアップと共通。
// 依存を持たない純粋モジュール（判定ロジックを node --test で直接検証できる形）。
// 連続ボーナス表（lib/points の STREAK_BONUSES）とスタンプ総数（lib/stamps の
// STAMP_TOTAL）は呼び出し側が渡す。
export const POPUPS_KEY = "manapick-points-popups";
export const WELCOME_KEY = "manapick-welcome-popup";

export type PopupType = "reach500" | "welcome" | "intro" | "motivate";

export type PopupsState = {
  v: 1;
  pv: number;
  pointsSeen: boolean;
  f: { shown: boolean; at: string | null };
  m: { lastDate: string | null; lastAt: string | null; bal: number; stamps: number };
  r: { inEpisode: boolean; shown: number; lastAt: string | null };
};

export const EMPTY_POPUPS: PopupsState = {
  v: 1,
  pv: 0,
  pointsSeen: false,
  f: { shown: false, at: null },
  m: { lastDate: null, lastAt: null, bal: 0, stamps: 0 },
  r: { inEpisode: false, shown: 0, lastAt: null }
};

function asRecord(raw: unknown): Record<string, unknown> {
  return raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
}
function asStringOrNull(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}
function asCount(value: unknown): number {
  return Math.max(0, Math.floor(Number(value) || 0));
}

/** 読み取り時の正規化：欠けた項目は初期値で補い、未知の項目は捨てる。v≠1・非JSONは初期状態。 */
export function normalizePopups(raw: unknown): PopupsState {
  if (!raw || typeof raw !== "object") return structuredClone(EMPTY_POPUPS);
  const value = raw as Partial<PopupsState> & Record<string, unknown>;
  if (value.v !== 1) return structuredClone(EMPTY_POPUPS);
  const f = asRecord(value.f);
  const m = asRecord(value.m);
  const r = asRecord(value.r);
  return {
    v: 1,
    pv: asCount(value.pv),
    pointsSeen: value.pointsSeen === true,
    f: { shown: f.shown === true, at: asStringOrNull(f.at) },
    m: {
      lastDate: asStringOrNull(m.lastDate),
      lastAt: asStringOrNull(m.lastAt),
      bal: asCount(m.bal),
      stamps: asCount(m.stamps)
    },
    r: { inEpisode: r.inEpisode === true, shown: asCount(r.shown), lastAt: asStringOrNull(r.lastAt) }
  };
}

export function readPopups(): PopupsState {
  if (typeof window === "undefined") return structuredClone(EMPTY_POPUPS);
  try {
    const raw = window.localStorage.getItem(POPUPS_KEY);
    return normalizePopups(raw ? JSON.parse(raw) : null);
  } catch {
    return structuredClone(EMPTY_POPUPS);
  }
}

export function writePopups(state: PopupsState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(POPUPS_KEY, JSON.stringify(normalizePopups(state)));
  } catch {
    // localStorage can be unavailable; keep the UI usable.
  }
}

export function readPopupSessionShown(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = window.sessionStorage.getItem(POPUPS_KEY);
    if (!raw) return false;
    const value = JSON.parse(raw) as { popupShown?: unknown };
    return value.popupShown === true;
  } catch {
    return false;
  }
}

export function writePopupSessionShown() {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(POPUPS_KEY, JSON.stringify({ popupShown: true }));
  } catch {
    // sessionStorage can be unavailable; keep the UI usable.
  }
}

export type WelcomeState = { v: 1; shown: boolean; at: string | null };

export const EMPTY_WELCOME: WelcomeState = { v: 1, shown: false, at: null };

/** 紹介ポップアップ（指示245）の表示済みフラグの正規化：v≠1・非JSONは未表示として扱う。 */
export function normalizeWelcome(raw: unknown): WelcomeState {
  if (!raw || typeof raw !== "object") return { ...EMPTY_WELCOME };
  const value = raw as Partial<WelcomeState>;
  if (value.v !== 1) return { ...EMPTY_WELCOME };
  return { v: 1, shown: value.shown === true, at: asStringOrNull(value.at) };
}

export function readWelcomeShown(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = window.localStorage.getItem(WELCOME_KEY);
    return normalizeWelcome(raw ? JSON.parse(raw) : null).shown;
  } catch {
    return false;
  }
}

export function writeWelcomeShown(at: string) {
  if (typeof window === "undefined") return;
  try {
    const state: WelcomeState = { v: 1, shown: true, at };
    window.localStorage.setItem(WELCOME_KEY, JSON.stringify(state));
  } catch {
    // localStorage can be unavailable; keep the UI usable.
  }
}

/** 紹介ポップアップは初回訪問の1回限り。表示済みフラグが立っていなければ候補になる。 */
export function isWelcomeEligible(welcomeShown: boolean): boolean {
  return !welcomeShown;
}

/** 次の連続ボーナスまでの日数（30日周期）。節目ちょうどの日は次の節目までの日数を返す。 */
export function daysToNextStreakBonus(bonuses: Record<number, number>, streakDays: number): number {
  const bonusDays = Object.keys(bonuses).map(Number).sort((a, b) => a - b);
  if (streakDays <= 0) return bonusDays[0];
  const cycleDay = ((streakDays - 1) % 30) + 1;
  for (const day of bonusDays) {
    if (day > cycleDay) return day - cycleDay;
  }
  return 30 - cycleDay + bonusDays[0];
}

/**
 * M の2行目：次の節目のうち最も近いものを1つだけ。
 * career は第2段のため「あと◯ptで500ptです」は使わない（契約 §5）。
 * stampsLeft は残りスタンプ数（無い場合は null）、streakLeft は次の連続ボーナスまでの日数。
 */
export function motivateMilestoneLine(stampsLeft: number | null, streakLeft: number): string | null {
  const candidates: { n: number; order: number; line: string }[] = [];
  if (stampsLeft !== null && stampsLeft > 0) {
    candidates.push({ n: stampsLeft, order: 0, line: `スタンプはあと${stampsLeft}個です` });
  }
  candidates.push({ n: streakLeft, order: 1, line: `あと${streakLeft}日で連続ボーナスです` });
  candidates.sort((a, b) => a.n - b.n || a.order - b.order);
  return candidates[0]?.line ?? null;
}

export type PopupDecisionContext = {
  balance: number;
  streakDays: number;
  stampsTotal: number;
  today: string;
  isPointsPage: boolean;
  sessionShown: boolean;
  /** このページで付与（付与通知の候補）があるか */
  hasGrant: boolean;
  /** 紹介ポップアップ（指示245）を既に表示したか（端末側フラグ） */
  welcomeShown: boolean;
};

/** R の到達エピソードが未通知か（残高500以上で、そのエピソードの R をまだ出していない） */
export function isReach500Pending(state: PopupsState, balance: number): boolean {
  return balance >= 500 && !state.r.inEpisode;
}

export function isMotivateEligible(
  state: PopupsState,
  ctx: Pick<PopupDecisionContext, "balance" | "streakDays" | "stampsTotal" | "today">
): boolean {
  const hasRecord = ctx.balance >= 1 || ctx.streakDays >= 2 || ctx.stampsTotal > 0;
  if (!hasRecord) return false;
  // M の基準（前回表示時点の残高・スタンプ数）がまだ無いユーザーには出さない。
  // 基準が無いまま初期値（0）との差で「前進」と判定すると、新規ユーザーの2ページ目で
  // M が先行発火してセッション上限を消費し、F の3ページ目表示を奪うため。
  // 基準の記録は呼び出し側（PointsTracker）が初回の評価で行う。
  if (state.m.lastAt === null && state.m.lastDate === null) return false;
  if (state.m.lastDate === ctx.today) return false;
  const progressed = ctx.balance > state.m.bal || ctx.stampsTotal > state.m.stamps;
  return progressed;
}

export function isIntroEligible(state: PopupsState): boolean {
  return !state.f.shown && !state.pointsSeen && state.pv >= 3;
}

export type PopupDecision =
  | { kind: "reach500" }
  | { kind: "welcome" }
  | { kind: "grant" }
  | { kind: "motivate" }
  | { kind: "intro" }
  | { kind: "deferred-reach500" }
  | { kind: "none" };

/**
 * 優先順位 R ＞ 紹介（指示245）＞ 付与通知 ＞ M ＞ F と「1ページ最大1つ」
 * 「ポップアップは1セッション最大1つ（R は次ページ送り）」を適用した、
 * このページで出す浮き出し。紹介もポップアップとしてセッション上限の対象で、
 * そのセッションで他のポップアップを出していたら消費せず次の機会へ送る。
 * pv の加算と pointsSeen の記録は呼び出し側が先に行い、state.pv に反映済みで渡す。
 */
export function decidePopup(state: PopupsState, ctx: PopupDecisionContext): PopupDecision {
  if (ctx.isPointsPage) return { kind: "none" };
  if (isReach500Pending(state, ctx.balance)) {
    // R は到達ページ優先。ただしそのセッションで既に F/M を出していたら次ページへ送る。
    return ctx.sessionShown ? { kind: "deferred-reach500" } : { kind: "reach500" };
  }
  if (isWelcomeEligible(ctx.welcomeShown) && !ctx.sessionShown) return { kind: "welcome" };
  if (ctx.hasGrant) return { kind: "grant" };
  if (ctx.sessionShown) return { kind: "none" };
  if (isMotivateEligible(state, ctx)) return { kind: "motivate" };
  if (isIntroEligible(state)) return { kind: "intro" };
  return { kind: "none" };
}

/** 残高が500未満に戻ったら到達エピソードを終える（次回到達で新しいエピソード）。 */
export function syncReachEpisode(state: PopupsState, balance: number): PopupsState {
  if (balance < 500 && state.r.inEpisode) {
    return { ...state, r: { ...state.r, inEpisode: false } };
  }
  return state;
}
