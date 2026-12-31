import data from "@/content/zukai.json";
import type { ZukaiEntry } from "@/lib/zukai-auto";

/** 記事ごとの図解。キーは「/news/○○/」のようなページの場所。at は何番目の節の先頭に置くか（-1 は本文の前） */
export function zukaiFor(pathname: string): ZukaiEntry[] {
  return (data as unknown as Record<string, ZukaiEntry[]>)[pathname] ?? [];
}
