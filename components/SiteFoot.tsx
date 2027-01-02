import type { ReactNode } from "react";
import data from "../content/site-foot.json";
import FootGroup from "./FootGroup";
import popular from "../content/popular-pages.json";
import sisters from "../content/sister-picks.json";
import s from "./SiteFoot.module.css";

/**
 * フッター（7サイト共通の部品、2027-01-01）。
 * 上から：探し直す（検索と、よく調べられているページ）→ サイトの案内 → 8サイトのつながり → お知らせ・規約。
 * 中身は content/site-foot.json。元の部品：~/llm-work/ops/kit/globalnav/（直すときは元を直して配る）
 */
type Link = { href: string; label: string; ext?: boolean };
const foot = data.foot as unknown as { lead: string; groups: { title: string; items: Link[] }[]; notes: string[]; season: { until: string; path: string; label: string }[]; legal: Link[]; sns: Link[]; copy: string };

const SITES = [
  { key: "mp", name: "manapick", role: "動画で学ぶ", href: "https://manapick.app/", color: "#4f78e6" },
  { key: "ai", name: "manapick AI", role: "AIを選ぶ", href: "https://ai.manapick.app/", color: "#ff4438" },
  { key: "li", name: "manapick license", role: "資格を選ぶ", href: "https://license.manapick.app/", color: "#2fae60" },
  { key: "ca", name: "manapick career", role: "仕事を知る", href: "https://career.manapick.app/", color: "#ffd700" },
  { key: "co", name: "manapick company", role: "企業を読む", href: "https://company.manapick.app/", color: "#ee4f93" },
  { key: "po", name: "manapick politics", role: "政治と法律", href: "https://politics.manapick.app/", color: "#a277f5" },
  { key: "ps", name: "manapick psych", role: "心を知る", href: "https://psych.manapick.app/", color: "#1fb2c8" },
  { key: "sa", name: "サ印帳", role: "サウナを探す", href: "https://saincho.jp/", color: "#e8806f" }
];

/** サイトを作り直した日（日本時間） */
const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);

/** 検索結果用の長い題名を、入口の名前として読める長さにする（数字・名前は変えない） */
const short = (label: string) => label.replace(/は上場している？.*$/, "").split(/[｜—―：（]|とは[？、]/)[0].replace(/とは$/, "").replace("の勉強におすすめ無料YouTube動画", "の無料動画").trim();

function A({ link, points }: { link: Link; points?: (link: Link) => ReactNode }) {
  if (points && /points/.test(link.href)) return <>{points(link)}</>;
  return link.ext ? <a href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a> : <a href={link.href} {...(/points/.test(link.href) ? { "data-points-entry": "footer" } : {})}>{link.label}</a>;
}

export default function SiteFoot({ brand, points }: { brand: ReactNode; points?: (link: Link) => ReactNode }) {
  // 時期のページ（終わりの日まで）を先に、残りは実測の順
  const season = foot.season.filter((item) => item.until >= today);
  const items = [...season, ...popular.items.filter((item) => !season.some((x) => x.path === item.path)).map((item) => ({ path: item.path, label: short(item.label) }))].filter((item, i, all) => item.label.length >= 4 && all.findIndex((x) => x.label === item.label) === i).slice(0, 8);
  return (
    <footer className={`${s.foot} ${s[`site_${data.site}`] ?? ""} google-anno-skip`}>
      <div className={s.find}>
        <div className={s.in}>
          <div className={s.ask}>
            <h2>ほかに、調べたいことは？</h2>
            <button type="button" className={s.box} data-net-search="">
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>
              <span>8サイトをまとめて検索</span>
            </button>
          </div>
          {items.length >= 4 ? (
            <nav className={s.pop} aria-label="よく調べられているページ">
              <h3>よく調べられているページ</h3>
              <ul>{items.map((item) => <li key={item.path}><a href={item.path}>{item.label}</a></li>)}</ul>
            </nav>
          ) : null}
        </div>
      </div>

      <div className={s.in}>
        <div className={s.guide}>
          <div className={s.brand}>{brand}<p>{foot.lead}</p></div>
          <nav className={s.cols} aria-label="サイトの案内">
            {foot.groups.map((group) => (
              <FootGroup key={group.title} title={group.title}>{group.items.map((link) => <li key={link.href + link.label}><A link={link} points={points} /></li>)}</FootGroup>
            ))}
            {/* 姉妹サイトで実際に読まれているページ（ops/bin/sister_picks.py が日替わりで選ぶ） */}
            <FootGroup title="姉妹サイトで読まれているページ">{sisters.items.map((item) => <li key={item.href}><a href={item.href}><small>{item.site}</small>{item.label}</a></li>)}</FootGroup>
          </nav>
        </div>

        <nav className={s.net} aria-label="manapickの8サイト">
          <h3>つながっている8サイト</h3>
          <ul>
            {SITES.map((site) => {
              const inner = <><i aria-hidden="true" /><b>{site.name}</b><small>{site.role}</small></>;
              return <li key={site.key} style={{ ["--c" as string]: site.color }}>{site.key === data.site ? <span className={s.here} aria-current="page">{inner}</span> : <a href={site.href} target="_blank" rel="noopener">{inner}</a>}</li>;
            })}
          </ul>
        </nav>

        <div className={s.end}>
          {foot.notes.map((note) => { const [head, ...rest] = note.split("。"); return <p key={note}>{rest.length > 1 ? <><b>{head}。</b>{rest.join("。")}</> : note}</p>; })}
          <ul className={s.sns} aria-label="公式アカウント">{foot.sns.map((link) => <li key={link.href}><A link={{ ...link, ext: true }} /></li>)}</ul>
          <ul className={s.legal} aria-label="運営・規約">{foot.legal.map((link) => <li key={link.href + link.label}><A link={link} /></li>)}</ul>
          <p className={s.copy}>{foot.copy}</p>
        </div>
      </div>
      <script src="/fold.js?v=8597fa67" defer />
    </footer>
  );
}
