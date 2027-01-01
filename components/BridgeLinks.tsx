import bridge from "../content/bridge.json";
import styles from "./BridgeLinks.module.css";
import CalcCard from "./CalcCard";
import Omakase from "./Omakase";

const DATA = bridge as unknown as Record<string, [string, string][]>;
const SITE: Record<string, string> = {
  "manapick.app": "動画・ガイド",
  "ai.manapick.app": "AI",
  "license.manapick.app": "資格",
  "career.manapick.app": "仕事",
  "company.manapick.app": "企業",
  "politics.manapick.app": "法律",
  "psych.manapick.app": "心理"
};

/**
 * 記事の終わりに出す「同じ題材のページ」（最大3本。姉妹サイトも含む）。
 * 表は運用側が作る（~/llm-work/ops/bin/bridge.py → content/bridge.json）。題材が合うものが無いページには出さない。
 */
export default function BridgeLinks({ path }: { path: string }) {
  const items = DATA[path];
  if (!items?.length) return <><CalcCard path={path} /><Omakase path={path} /></>;
  return (
    <>
    <CalcCard path={path} />
    <nav className={styles.wrap} aria-label="同じ題材のページ">
      <h2 className={styles.title}>同じ題材をもっと知る</h2>
      <ul className={styles.list}>
        {items.map(([label, href]) => {
          const host = href.startsWith("http") ? href.split("/")[2] : "";
          return (
            <li key={href}>
              <a href={href}>
                <span>{label}</span>
                {host ? <small>{SITE[host]}</small> : null}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
    <Omakase path={path} />
    </>
  );
}
