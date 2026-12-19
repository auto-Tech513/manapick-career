import { trackEvent } from "@/lib/analytics";

// スタンプラリー（指示232、2026-12-19 組み替え後の確定仕様＋共通契約）。
// 土台はサ印帳の既存スタンプ機能（自己申告の押印・CSSで描く円形の印＋漢字1字・
// 読み込み時の正規化・置換＋確認つきの書き出し/読み込み）の応用。
// 本家（manapick）の lib/stamps.ts と同一の共通契約で、サイト固有の値
// （STAMP_SITE と設置する5個）だけが違う。
//
// 共通契約（6サイト共通・厳密に一致させること）：
// - 共有クッキー：名前 manapick-stamps、Domain=.manapick.app、Path=/、
//   値は URL エンコードした JSON
//   {"v":1,"got":{"honke":[],"ai":[],"career":[],"license":[],"company":[],"politics":[]},"done":false,"doneAt":null}
// - スタンプID：各サイトとも設置場所の指定順に s1〜s5。got の各配列には
//   取得済みIDだけを入れる。
// - 完了判定：got の合計が30に達し done=false のとき、その時点のサイト
//   （最後のスタンプを取得したサイト）の localStorage 残高へ 100pt を付与し、
//   done=true と doneAt（ISO日時）を記録する。付与は1回のみ。
// - GA4：取得時 stamp_add（stamp_id・site）、完了付与時 stamp_complete（site）。

export const STAMP_COOKIE_NAME = "manapick-stamps";
export const STAMP_EVENT = "manapick:stamps-change";
export const STAMP_TOTAL = 30;
export const STAMPS_PER_SITE = 5;
export const STAMP_COMPLETE_POINTS = 100;
export const STAMP_SITE = "career";

export const STAMP_SITE_KEYS = ["honke", "ai", "career", "license", "company", "politics"] as const;
export type StampSiteKey = (typeof STAMP_SITE_KEYS)[number];

export type StampSiteInfo = { site: StampSiteKey; label: string; url: string };

/**
 * スタンプのセットを構成する6サイト（進捗表示のリンク先）。
 * リンク先は各サイトのポイント画面（残高一覧の共有契約 §4 と同じ URL）。
 * この定数は進捗表示（components/PointsPanel.tsx）でのみ使う。姉妹サイト紹介など
 * 進捗表示以外の用途では使わないこと（使う場合は用途ごとに定数を分ける）。
 */
export const STAMP_SITES: StampSiteInfo[] = [
  { site: "honke", label: "本家 Manapick", url: "https://manapick.app/my/" },
  { site: "ai", label: "Manapick AI", url: "https://ai.manapick.app/points/" },
  { site: "career", label: "Manapick Career", url: "https://career.manapick.app/points/" },
  { site: "license", label: "Manapick License", url: "https://license.manapick.app/points/" },
  { site: "company", label: "Manapick Company", url: "https://company.manapick.app/points/" },
  { site: "politics", label: "Manapick Politics", url: "https://politics.manapick.app/points/" }
];

export type StampDef = {
  /** サイト内ID（設置場所の指定順に s1〜s5） */
  id: string;
  /** 印面の漢字1字 */
  kanji: string;
  label: string;
  href: string;
};

/** career に設置する5個（設置場所は career 指定、2026-12-19。IDは指定順に s1〜s5） */
export const CAREER_STAMPS: StampDef[] = [
  { id: "s1", kanji: "資", label: "ニュース記事（資金循環統計）", href: "/news/boj-flow-of-funds-q3-2026/" },
  { id: "s2", kanji: "積", label: "ガイド「NISAガイド」", href: "/guide/nisa-guide/" },
  { id: "s3", kanji: "護", label: "職業ページ「看護師」", href: "/career/nurse/" },
  { id: "s4", kanji: "語", label: "用語集", href: "/glossary/" },
  { id: "s5", kanji: "計", label: "手取り計算ツール", href: "/tools/net-income/" }
];

/** 共有クッキーの値（共通契約の形そのまま） */
export type StampState = {
  v: 1;
  got: Record<StampSiteKey, string[]>;
  done: boolean;
  doneAt: string | null;
};

export const EMPTY_STAMPS: StampState = {
  v: 1,
  got: { honke: [], ai: [], career: [], license: [], company: [], politics: [] },
  done: false,
  doneAt: null
};

function normalizeIdList(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return Array.from(new Set(raw.filter((item): item is string => typeof item === "string" && item.length > 0)));
}

/** 読み込み時は欠けた項目を既定値で補う（サ印帳の normalizeState と同じ考え方） */
export function normalizeStamps(raw: unknown): StampState {
  if (!raw || typeof raw !== "object") return EMPTY_STAMPS;
  const value = raw as Partial<StampState> & { got?: Partial<Record<StampSiteKey, unknown>> };
  const got = {} as Record<StampSiteKey, string[]>;
  for (const key of STAMP_SITE_KEYS) {
    got[key] = normalizeIdList(value.got?.[key]);
  }
  return {
    v: 1,
    got,
    done: value.done === true,
    doneAt: typeof value.doneAt === "string" ? value.doneAt : null
  };
}

export function readStampState(): StampState {
  if (typeof document === "undefined") return EMPTY_STAMPS;
  try {
    const prefix = `${STAMP_COOKIE_NAME}=`;
    const entry = document.cookie.split("; ").find((part) => part.startsWith(prefix));
    if (!entry) return EMPTY_STAMPS;
    return normalizeStamps(JSON.parse(decodeURIComponent(entry.slice(prefix.length))));
  } catch {
    return EMPTY_STAMPS;
  }
}

export function writeStampState(state: StampState) {
  if (typeof document === "undefined") return;
  try {
    const value = encodeURIComponent(JSON.stringify(normalizeStamps(state)));
    const attributes = [`${STAMP_COOKIE_NAME}=${value}`, "Path=/", `Max-Age=${60 * 60 * 24 * 365}`, "SameSite=Lax"];
    // 本番（manapick.app 配下）では共通契約どおり Domain=.manapick.app を付ける。
    // それ以外のホスト（ローカル確認など）ではホスト単位のクッキーにする。
    if (window.location.hostname === "manapick.app" || window.location.hostname.endsWith(".manapick.app")) {
      attributes.push("Domain=.manapick.app");
    }
    if (window.location.protocol === "https:") attributes.push("Secure");
    document.cookie = attributes.join("; ");
    window.dispatchEvent(new CustomEvent(STAMP_EVENT));
  } catch {
    // Cookies can be unavailable; keep the UI usable.
  }
}

export function stampCount(state: StampState) {
  return STAMP_SITE_KEYS.reduce((total, key) => total + state.got[key].length, 0);
}

export function stampCountForSite(state: StampState, site: StampSiteKey) {
  return state.got[site].length;
}

export function hasStamp(state: StampState, site: StampSiteKey, stampId: string) {
  return state.got[site].includes(stampId);
}

/**
 * スタンプを取得する（自己申告の押印。即時取得・確認ダイアログなし・
 * 対象ごとに1回）。合計が30に達し done でない瞬間だけ completedNow が立ち、
 * done=true と doneAt が記録される（100pt の付与は呼び出し側が
 * そのサイトの localStorage 残高へ行う）。
 */
export function collectStamp(previous: StampState, site: StampSiteKey, stampId: string) {
  const current = normalizeStamps(previous);
  if (current.got[site].includes(stampId)) {
    return { state: current, already: true, completedNow: false };
  }
  const got = { ...current.got, [site]: [...current.got[site], stampId] };
  const total = STAMP_SITE_KEYS.reduce((sum, key) => sum + got[key].length, 0);
  const completedNow = total >= STAMP_TOTAL && !current.done;
  const state: StampState = {
    v: 1,
    got,
    done: current.done || completedNow,
    doneAt: completedNow ? new Date().toISOString() : current.doneAt
  };
  return { state, already: false, completedNow };
}

/** 取り消し（誤って押したときの救済。サ印帳と同じ）。完了付与は取り消さない */
export function removeStamp(previous: StampState, site: StampSiteKey, stampId: string) {
  const current = normalizeStamps(previous);
  if (!current.got[site].includes(stampId)) return current;
  return {
    ...current,
    got: { ...current.got, [site]: current.got[site].filter((id) => id !== stampId) }
  };
}

export function reportStampCollect(stampId: string, site: StampSiteKey) {
  trackEvent("stamp_add", { stamp_id: stampId, site });
}

export function reportStampComplete(site: StampSiteKey) {
  trackEvent("stamp_complete", { site });
}
