import data from "@/content/zukai.json";
import tools from "../content/tool-links.json";
import type { ZukaiEntry } from "@/lib/zukai-auto";

/** 記事ごとの図解。キーは「/news/○○/」のようなページの場所。at は何番目の節の先頭に置くか（-1 は本文の前） */
export function zukaiFor(pathname: string): ZukaiEntry[] {
  const own = (data as unknown as Record<string, ZukaiEntry[]>)[pathname] ?? [], tool = (tools as unknown as Record<string, string[]>)[pathname];
  // 題材に合う計算ツールがあれば、最初の節に入口を出す（content/tool-links.json）
  return tool ? [{ at: 0, z: { t: "tool", title: tool[0], note: tool[1], href: tool[2] } }, ...own] : own;
}
