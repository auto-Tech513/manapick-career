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
