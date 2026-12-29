import Link from "next/link";
import popular from "@/content/popular-pages.json";
import styles from "./PopularPages.module.css";

/**
 * 検索（Google・Bing）とAIの引用で実際に見られているページへの入口。
 * 元データは運用側が週1回、実測から作り直す（content/popular-pages.json）。
 * prefix を渡すと、その種類のページを先に並べる（一覧ページ用）。
 */
export function PopularPages({ limit, prefix, className }: { limit: number; prefix?: string; className?: string }) {
  const items = prefix
    ? [...popular.items.filter((item) => item.path.startsWith(prefix)), ...popular.items.filter((item) => !item.path.startsWith(prefix))]
    : popular.items;
  if (items.length < 4) return null;
  return (
    <nav className={className ? `${styles.wrap} ${className}` : styles.wrap} aria-labelledby="popular-pages-title">
      <h2 className={styles.title} id="popular-pages-title">検索でよく見られているページ</h2>
      <ul className={styles.list}>
        {items.slice(0, limit).map((item) => (
          <li key={item.path}>
            <Link href={item.path} prefetch={false}>{item.label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
