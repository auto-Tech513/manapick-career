import { ageBandsByCode, classificationOccupationCounts, incomeOccupationByCatalogId, incomeStatisticByCode, incomeStatistics, type IncomeStatistic } from "@/lib/occupation-income";
import { careerIncome } from "@/lib/occupation-income";
import Link from "next/link";
import css from "./PayMap.module.css";

/** 平均年収の「位置」と「中身」を図で見せる（2026-12-31）。数字は賃金構造基本統計調査（職種第1表）の掲載値だけ */
const man = (yen: number) => `${Math.round(yen / 10000).toLocaleString("ja-JP")}万円`;
const sorted = [...incomeStatistics].sort((a, b) => a.annualizedMeanYen - b.annualizedMeanYen);
const middle = sorted[Math.floor(sorted.length / 2)].annualizedMeanYen;
const CAP = sorted[Math.floor(sorted.length * 0.97)].annualizedMeanYen, LOW = sorted[0].annualizedMeanYen;
const at = (v: number) => 16 + ((Math.min(v, CAP) - LOW) / (CAP - LOW)) * 568;

function Position({ s }: { s: IncomeStatistic }) {
  const rank = sorted.filter((x) => x.annualizedMeanYen > s.annualizedMeanYen).length + 1, i = sorted.indexOf(s), stack = new Map<number, number>();
  const up = sorted[i + 1], down = sorted[i - 1], diff = s.annualizedMeanYen - middle, x = at(s.annualizedMeanYen), mx = at(middle);
  return (
    <figure className={css.card}>
      <figcaption>{sorted.length}の職種の中で、どのあたり？</figcaption>
      <svg viewBox="0 0 600 170" role="img" aria-label={`平均年収換算${man(s.annualizedMeanYen)}。${sorted.length}職種の中で高いほうから${rank}番目、真ん中は${man(middle)}`}>
        {sorted.map((v) => { const k = Math.round(at(Math.min(v.annualizedMeanYen, CAP)) / 13), n = stack.get(k) ?? 0; stack.set(k, n + 1); return n < 9 ? <circle key={v.classificationCode} cx={k * 13} cy={112 - n * 10} r="4.4" className={css.dot} /> : null; })}
        <path d="M10 120h580" className={css.axis} />
        <path d={`M${mx} 24v96`} className={css.mid} />
        <text x={Math.min(480, Math.max(110, mx))} y="18" textAnchor="middle" className={css.t}>真ん中 {man(middle)}</text>
        <path d={`M${x} 121l-11 18h22z`} className={css.me} />
        <text x={Math.min(500, Math.max(100, x))} y="163" textAnchor="middle" className={css.b}>ここ {man(s.annualizedMeanYen)}</text>
      </svg>
      <p>高いほうから{rank}番目です。真ん中の職種より{man(Math.abs(diff))}{diff >= 0 ? "高い" : "低い"}水準です。{up && down ? `近い水準の職種は、${down.classificationName}（${man(down.annualizedMeanYen)}）や${up.classificationName}（${man(up.annualizedMeanYen)}）です。` : ""}</p>
    </figure>
  );
}
function Inside({ s }: { s: IncomeStatistic }) {
  const month = Number(s.monthlyCashThousandYen) * 1000, bonus = Number(s.annualBonusThousandYen) * 1000, base = Number(s.scheduledCashThousandYen) * 1000, over = Math.max(0, month - base);
  const parts = [["基本の月給×12", base * 12, css.p1], ["残業代など×12", over * 12, css.p2], ["ボーナスなど", bonus, css.p3]] as const, total = parts.reduce((a, p) => a + p[1], 0);
  return (
    <figure className={css.card}>
      <figcaption>年収の中身は？</figcaption>
      <div className={css.stack} aria-hidden="true">{parts.map(([name, v, c]) => <i key={name} className={c} style={{ width: `${(v / total) * 100}%` }} />)}</div>
      <ul className={css.legend}>{parts.map(([name, v, c]) => <li key={name}><i className={c} aria-hidden="true" /><span>{name}</span><b>{man(v)}</b><small>{Math.round((v / total) * 100)}%</small></li>)}</ul>
      <p>1か月の平均は{(month / 10000).toFixed(1)}万円、ボーナスなどは月給の約{(bonus / month).toFixed(1)}か月分です。税金や保険料が引かれる前の金額です。</p>
    </figure>
  );
}
function Age({ s }: { s: IncomeStatistic }) {
  const bands = (ageBandsByCode.get(s.classificationCode) ?? []).filter((b) => b.annualizedMeanYen > 0);
  if (bands.length < 5) return null;
  const max = Math.max(...bands.map((b) => b.annualizedMeanYen)), top = bands.find((b) => b.annualizedMeanYen === max)!, first = bands[0];
  return (
    <figure className={css.card}>
      <figcaption>年齢でどう変わる？</figcaption>
      <ol className={css.age}>{bands.map((b) => <li key={b.band} data-top={b === top ? "" : undefined}><b>{Math.round(b.annualizedMeanYen / 10000)}</b><i style={{ height: `${Math.max(4, (b.annualizedMeanYen / max) * 100)}px` }} /><span>{/^[〜～~]/.test(b.band) ? "〜19" : b.band.match(/^\d+/)?.[0]}</span></li>)}</ol>
      <p>横は年齢（5歳ごと）、上の数字は万円です。いちばん高いのは{top.band}の{man(max)}、{first.band}は{man(first.annualizedMeanYen)}です。同じ人の昇給ではなく、いま働いている人を年齢で分けた平均です。</p>
    </figure>
  );
}
/** 職業ページ用。slug の代表の統計1つを図にする */
export function PayMap({ slug, name }: { slug: string; name: string }) {
  const s = careerIncome(slug).items.find((x) => x.statistic)?.statistic;
  if (!s) return null;
  const n = classificationOccupationCounts.get(s.classificationCode) ?? 0;
  return (
    <section className={css.box} aria-labelledby="pay-map">
      <h2 id="pay-map">図で見る、{name}の年収</h2>
      <div className={css.grid}><Position s={s} /><Inside s={s} /><Age s={s} /></div>
      <p className={css.hint}>横に動かすと、年収の中身と年齢別のグラフが見られます。</p>
      <p className={css.note}>統計の職種「{s.classificationName}」{n >= 2 ? `（${n}の職業をまとめた分類）` : ""}の平均です。出典：厚生労働省「令和7年賃金構造基本統計調査」。</p>
    </section>
  );
}
/** 分野・企業例の一覧ページ用。その分野の職業を、平均年収換算の高い順に並べる */
export function FieldPay({ label, items }: { label: string; items: { catalogId: string; name: string; published: boolean }[] }) {
  const seen = new Map<string, { names: { catalogId: string; name: string; published: boolean }[]; s: IncomeStatistic }>();
  for (const it of items) {
    const code = incomeOccupationByCatalogId.get(it.catalogId)?.classificationCode, s = code ? incomeStatisticByCode.get(code) : undefined;
    if (!s) continue;
    const row = seen.get(s.classificationCode) ?? { names: [], s };
    row.names.push(it); seen.set(s.classificationCode, row);
  }
  const rows = Array.from(seen.values()).sort((a, b) => b.s.annualizedMeanYen - a.s.annualizedMeanYen);
  if (rows.length < 1) return null;
  const max = Math.max(rows[0].s.annualizedMeanYen, middle), show = rows.slice(0, 8), last = rows[rows.length - 1];
  return (
    <section className={css.box} aria-labelledby="field-pay">
      <h2 id="field-pay">図で見る、{label}の仕事の年収</h2>
      <figure className={css.card}>
        <figcaption>平均年収が高い仕事は？</figcaption>
        <ol className={css.bars}>
          {show.map(({ names, s }) => {
            const link = names.find((n) => n.published) ?? names[0];
            return <li key={s.classificationCode}><span>{link.published ? <Link href={`/occupation/${link.catalogId}/`}>{link.name}</Link> : <strong>{link.name}</strong>}{names.length > 1 ? <small>ほか{names.length - 1}職業（統計の分類：{s.classificationName}）</small> : null}</span><b>{man(s.annualizedMeanYen)}</b><i style={{ width: `${(s.annualizedMeanYen / max) * 100}%` }} /></li>;
          })}
          <li data-mid=""><span><strong>すべての職種の真ん中</strong></span><b>{man(middle)}</b><i style={{ width: `${(middle / max) * 100}%` }} /></li>
        </ol>
        <p>{rows.length === 1 ? `この分野の職業は、統計では「${rows[0].s.classificationName}」の1つにまとめられています。平均年収換算は${man(rows[0].s.annualizedMeanYen)}で、すべての職種の真ん中（${man(middle)}）より${man(Math.abs(rows[0].s.annualizedMeanYen - middle))}${rows[0].s.annualizedMeanYen >= middle ? "高い" : "低い"}水準です。` : <>{label}でいちばん高いのは「{rows[0].s.classificationName}」の{man(rows[0].s.annualizedMeanYen)}、低いほうは「{last.s.classificationName}」の{man(last.s.annualizedMeanYen)}です。</>}</p>
      </figure>
      <p className={css.note}>統計の職種ごとの平均で、複数の職業をまとめた分類を含みます。出典：厚生労働省「令和7年賃金構造基本統計調査」。</p>
    </section>
  );
}
/** 556職業のページ用。年収の節に置く（位置・中身・年齢・同じ分野の仕事とのくらべ） */
export function OccupationPay({ catalogId, name, fieldLabel, peers }: { catalogId: string; name: string; fieldLabel: string; peers: { catalogId: string; name: string }[] }) {
  const code = incomeOccupationByCatalogId.get(catalogId)?.classificationCode, s = code ? incomeStatisticByCode.get(code) : undefined;
  if (!s) return null;
  // 同じ統計の分類は1つにまとめ、この職業の金額に近い順に選ぶ
  const seen = new Set([s.classificationCode]), rows = peers.flatMap((p) => { const c = incomeOccupationByCatalogId.get(p.catalogId)?.classificationCode, v = c ? incomeStatisticByCode.get(c) : undefined; if (!v || seen.has(v.classificationCode)) return []; seen.add(v.classificationCode); return [{ ...p, s: v }]; })
    .sort((a, b) => Math.abs(a.s.annualizedMeanYen - s.annualizedMeanYen) - Math.abs(b.s.annualizedMeanYen - s.annualizedMeanYen)).slice(0, 5);
  const list = [...rows, { catalogId, name, s }].sort((a, b) => b.s.annualizedMeanYen - a.s.annualizedMeanYen), max = Math.max(...list.map((x) => x.s.annualizedMeanYen));
  return (
    <div className={css.occ}>
      <div className={css.grid}>
        <Position s={s} /><Inside s={s} /><Age s={s} />
        {rows.length >= 2 ? (
          <figure className={css.card}>
            <figcaption>{fieldLabel}の、ほかの仕事とくらべると？</figcaption>
            <ol className={css.bars}>{list.map((x) => <li key={x.catalogId} data-me={x.catalogId === catalogId ? "" : undefined}><span>{x.catalogId === catalogId ? <strong>{name}</strong> : <Link href={`/occupation/${x.catalogId}/`}>{x.name}</Link>}</span><b>{man(x.s.annualizedMeanYen)}</b><i style={{ width: `${(x.s.annualizedMeanYen / max) * 100}%` }} /></li>)}</ol>
            <p>名前を押すと、その仕事のページが開きます。</p>
          </figure>
        ) : null}
      </div>
      <p className={css.hint}>横に動かすと、年収の中身・年齢別・ほかの仕事とのくらべが見られます。</p>
    </div>
  );
}
/** 職業ページの最初に置く「ひと目でわかる」。数字は掲載データだけ */
export function OccupationGlance({ catalogId, tools, qualifications }: { catalogId: string; tools: string[]; qualifications: string[] }) {
  const code = incomeOccupationByCatalogId.get(catalogId)?.classificationCode, s = code ? incomeStatisticByCode.get(code) : undefined;
  const rank = s ? sorted.filter((x) => x.annualizedMeanYen > s.annualizedMeanYen).length + 1 : 0;
  const cards = [
    s ? { k: "年収の目安", v: man(s.annualizedMeanYen), d: `${sorted.length}職種の中で、高いほうから${rank}番目`, href: "#income" } : null,
    s ? { k: "平均年齢", v: `${s.meanAge}歳`, d: "同じ統計の分類の平均", href: "#income" } : null,
    { k: "関連する資格", v: qualifications.length ? qualifications.slice(0, 2).join("、") : "特に示されていない", d: qualifications.length > 2 ? `ほか${qualifications.length - 2}つ` : qualifications.length ? "要るかどうかは「就くには」で確認" : "学歴・資格の要否は「就くには」で確認", href: qualifications.length ? "#qualifications" : "#entry" },
    tools.length ? { k: "よく使う道具", v: tools.slice(0, 3).map((t) => t.replace(/[（(][^（()）]*[）)]/g, "").trim() || t).join("、"), d: tools.length > 3 ? `ほか${tools.length - 3}つ` : "", href: "#tools" } : null,
  ].filter((x) => x !== null);
  return (
    <section className={css.glance} aria-label="ひと目でわかる">
      <h2>ひと目でわかる</h2>
      <ul>{cards.map((c) => <li key={c.k}><a href={c.href}><span>{c.k}</span><b data-long={[...c.v].length > 7 ? "" : undefined}>{c.v}</b>{c.d ? <small>{c.d}</small> : null}</a></li>)}</ul>
    </section>
  );
}
/** 「◇よく使う道具…」の行を、名前の一覧に分ける（かっこの中の読点では分けない） */
export function splitTools(line: string): string[] {
  const out: string[] = []; let depth = 0, cur = "";
  for (const ch of line.replace(/[。\s]+$/u, "")) {
    if ("（(「『".includes(ch)) depth++; else if ("）)」』".includes(ch)) depth = Math.max(0, depth - 1);
    if (ch === "、" && depth === 0) { if (cur.trim()) out.push(cur.trim()); cur = ""; } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}
export function ToolChips({ tools }: { tools: string[] }) {
  return <ul className={css.tools}>{tools.map((t) => <li key={t}>{t}</li>)}</ul>;
}
