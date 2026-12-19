// 6サイトの残高一覧（指示229追加、2026-12-19 確定の共有契約）。
// 残高の正本は従来どおりサイト別 localStorage（PointsState.balance）で、
// このモジュールは自サイトの残高を共有クッキーへ書き写す（ミラー）ことと、
// 他サイトの書き写しを読み取ることだけを行う。他サイトの値は読み取り専用で、
// 自サイトからは書き換えない。
//
// 共有契約（6サイト共通・厳密に一致させること）：
// - 共有クッキー：名前 manapick-points-balances（スタンプの manapick-stamps とは別）、
//   Path=/、Max-Age=31536000（365日）、SameSite=Lax、ホストが manapick.app または
//   その配下のとき Domain=.manapick.app、https では Secure。値は URL エンコードした JSON。
// - 値の形：{"v":1,"b":{"honke":120,"ai":45},"u":{"honke":"2026-12-19T01:23:45.000Z"}}
//   b はサイトキー → 残高（0以上の整数）、u はサイトキー → 最後に書き写した日時
//   （ISO 8601）。書き写したことのあるサイトのキーだけが入る。
// - 読み取り時は正規化する：未知のキーは捨てる、残高は0以上の整数へ丸める、
//   u は文字列でなければ捨てる、v が 1 でない・JSON でない場合は「記録なし」
//   として扱う（例外で落とさない）。
// - 書き出し／読み込みには含めない（書き出し形式の版数は2のまま）。GA4 の
//   新規イベントも追加しない。

export const BALANCE_COOKIE_NAME = "manapick-points-balances";

export const BALANCE_SITE_KEYS = ["honke", "ai", "career", "license", "company", "politics"] as const;
export type BalanceSiteKey = (typeof BALANCE_SITE_KEYS)[number];

export type BalanceSiteInfo = { site: BalanceSiteKey; label: string; url: string };

/** 残高一覧の6サイト（固定順 honke → ai → career → license → company → politics） */
export const BALANCE_SITES: BalanceSiteInfo[] = [
  { site: "honke", label: "本家 Manapick", url: "https://manapick.app/my/" },
  { site: "ai", label: "Manapick AI", url: "https://ai.manapick.app/points/" },
  { site: "career", label: "Manapick Career", url: "https://career.manapick.app/points/" },
  { site: "license", label: "Manapick License", url: "https://license.manapick.app/points/" },
  { site: "company", label: "Manapick Company", url: "https://company.manapick.app/points/" },
  { site: "politics", label: "Manapick Politics", url: "https://politics.manapick.app/points/" }
];

export type BalancesState = {
  v: 1;
  b: Partial<Record<BalanceSiteKey, number>>;
  u: Partial<Record<BalanceSiteKey, string>>;
};

export const EMPTY_BALANCES: BalancesState = { v: 1, b: {}, u: {} };

export function normalizeBalances(raw: unknown): BalancesState {
  if (!raw || typeof raw !== "object") return EMPTY_BALANCES;
  const value = raw as { v?: unknown; b?: unknown; u?: unknown };
  if (value.v !== 1) return EMPTY_BALANCES;
  const rawBalances = value.b && typeof value.b === "object" ? (value.b as Record<string, unknown>) : {};
  const rawUpdated = value.u && typeof value.u === "object" ? (value.u as Record<string, unknown>) : {};
  const b: Partial<Record<BalanceSiteKey, number>> = {};
  const u: Partial<Record<BalanceSiteKey, string>> = {};
  for (const key of BALANCE_SITE_KEYS) {
    const balance = Number(rawBalances[key]);
    if (!Number.isFinite(balance)) continue;
    b[key] = Math.max(0, Math.floor(balance));
    if (typeof rawUpdated[key] === "string") u[key] = rawUpdated[key];
  }
  return { v: 1, b, u };
}

export function readBalances(): BalancesState {
  if (typeof document === "undefined") return EMPTY_BALANCES;
  try {
    const prefix = `${BALANCE_COOKIE_NAME}=`;
    const entry = document.cookie.split("; ").find((part) => part.startsWith(prefix));
    if (!entry) return EMPTY_BALANCES;
    return normalizeBalances(JSON.parse(decodeURIComponent(entry.slice(prefix.length))));
  } catch {
    return EMPTY_BALANCES;
  }
}

function writeBalances(state: BalancesState) {
  if (typeof document === "undefined") return;
  try {
    const value = encodeURIComponent(JSON.stringify(normalizeBalances(state)));
    const attributes = [`${BALANCE_COOKIE_NAME}=${value}`, "Path=/", `Max-Age=${60 * 60 * 24 * 365}`, "SameSite=Lax"];
    // 本番（manapick.app 配下）では共通契約どおり Domain=.manapick.app を付ける。
    // それ以外のホスト（ローカル確認など）ではホスト単位のクッキーにする。
    if (window.location.hostname === "manapick.app" || window.location.hostname.endsWith(".manapick.app")) {
      attributes.push("Domain=.manapick.app");
    }
    if (window.location.protocol === "https:") attributes.push("Secure");
    document.cookie = attributes.join("; ");
  } catch {
    // Cookies can be unavailable; keep the UI usable.
  }
}

/**
 * 自サイトの残高を共有クッキーへ書き写す。読み取り → 自サイトのキーだけ
 * 差し替え → 書き戻しの順で行い、他サイトの b・u はそのまま保持する。
 * クッキーが使えない環境では何もしない。
 */
export function mirrorBalance(site: BalanceSiteKey, balance: number, updatedAt = new Date().toISOString()) {
  if (typeof document === "undefined") return;
  try {
    const current = readBalances();
    const next: BalancesState = {
      v: 1,
      b: { ...current.b, [site]: Math.max(0, Math.floor(Number(balance) || 0)) },
      u: { ...current.u, [site]: updatedAt }
    };
    writeBalances(next);
  } catch {
    // Cookies can be unavailable; keep the UI usable.
  }
}
