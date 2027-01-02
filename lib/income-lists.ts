import incomeData from "@/content/occupation-income.json";
import { ageBandsByCode, formatManYen1dp } from "@/lib/occupation-income";

/**
 * 条件で絞った職業の一覧（2027-01-02）。「年収1,000万円以上の職業」「20代で年収が高い職業」のように、
 * 検索や AI で尋ねられる形で、賃金構造基本統計調査の確認済みデータだけから作る。
 * 1行＝統計の職種分類。職業ごとの年収ではなく、同じ分類に結ばれた職業は同じ金額になる。
 */
type Stat = (typeof incomeData.statistics)[number];
export type ListRow = { code: string; name: string; value: string; bar: number; sub: string; occupations: { id: string; name: string }[] };
export type IncomeList = { slug: string; title: string; heading: string; metric: string; lead: string; note: string; pick: () => ListRow[] };

const occupationsByCode = new Map<string, { id: string; name: string }[]>();
for (const item of incomeData.occupations) {
  if (item.status !== "available" || !item.classificationCode) continue;
  const list = occupationsByCode.get(item.classificationCode) ?? [];
  list.push({ id: item.catalogId, name: item.name });
  occupationsByCode.set(item.classificationCode, list);
}

const man = (yen: number) => `${formatManYen1dp(yen)}万円`;
// 推計人数が少ない年齢階級は、平均が数人の給与で大きく動くため並べない
const MIN_WORKERS = 1000;

function rows(entries: { stat: Stat; n: number; value: string; sub: string }[]): ListRow[] {
  return entries.map(({ stat, n, value, sub }) => ({ code: stat.classificationCode, name: stat.classificationName, value, bar: n, sub, occupations: occupationsByCode.get(stat.classificationCode) ?? [] }));
}
const sorted = <T extends { n: number; stat: Stat }>(list: T[], direction: "desc" | "asc" = "desc") =>
  [...list].sort((a, b) => (direction === "desc" ? b.n - a.n : a.n - b.n) || a.stat.classificationName.localeCompare(b.stat.classificationName, "ja"));

function byIncome(keep: (yen: number) => boolean, direction: "desc" | "asc" = "desc"): ListRow[] {
  return rows(sorted(incomeData.statistics.filter((stat) => keep(stat.annualizedMeanYen)).map((stat) => ({ stat, n: stat.annualizedMeanYen, value: man(stat.annualizedMeanYen), sub: `平均${stat.meanAge.toFixed(1)}歳` })), direction));
}
function bandOf(stat: Stat, band: string) {
  const found = ageBandsByCode.get(stat.classificationCode)?.find((item) => item.band === band);
  return found && (found.estimatedWorkers ?? 0) >= MIN_WORKERS ? found.annualizedMeanYen : null;
}
function byAge(band: string, limit = 50): ListRow[] {
  return rows(sorted(incomeData.statistics.flatMap((stat) => {
    const yen = bandOf(stat, band);
    return yen ? [{ stat, n: yen, value: man(yen), sub: `全年代の平均 ${man(stat.annualizedMeanYen)}` }] : [];
  })).slice(0, limit));
}

const INCOME_NOTE = "職業そのものの年収ではなく、公式の対応表で結ばれた「職種分類」の平均年収換算です。同じ分類の職業は同じ金額になります。税金や社会保険料を引く前の金額で、手取り・初任給・求人の提示額とは違います。独立して働く人の収入は含みません。";
const AGE_NOTE = `${INCOME_NOTE}年代別の金額は、その年代で働く人の推計が${MIN_WORKERS.toLocaleString("ja-JP")}人以上いる分類だけを並べました。`;

export const incomeLists: IncomeList[] = [
  { slug: "income-1000", title: "年収1,000万円以上の職業一覧", heading: "平均年収1,000万円以上の職業", metric: "平均年収", lead: "国の統計で、平均年収の換算が1,000万円以上になる職種の一覧です。", note: INCOME_NOTE, pick: () => byIncome((yen) => yen >= 10_000_000) },
  { slug: "income-800", title: "年収800万円以上の職業一覧", heading: "平均年収800万円以上の職業", metric: "平均年収", lead: "国の統計で、平均年収の換算が800万円以上になる職種の一覧です。", note: INCOME_NOTE, pick: () => byIncome((yen) => yen >= 8_000_000) },
  { slug: "income-600", title: "年収600万円以上の職業一覧", heading: "平均年収600万円以上の職業", metric: "平均年収", lead: "国の統計で、平均年収の換算が600万円以上になる職種の一覧です。", note: INCOME_NOTE, pick: () => byIncome((yen) => yen >= 6_000_000) },
  { slug: "income-500", title: "年収500万円以上の職業一覧", heading: "平均年収500万円以上の職業", metric: "平均年収", lead: "国の統計で、平均年収の換算が500万円以上になる職種の一覧です。", note: INCOME_NOTE, pick: () => byIncome((yen) => yen >= 5_000_000) },
  { slug: "age-20s", title: "20代で年収が高い職業ランキング", heading: "20代後半の平均年収が高い職業", metric: "25〜29歳の平均年収", lead: "25〜29歳の平均年収換算が高い順に並べました。", note: AGE_NOTE, pick: () => byAge("25～29歳") },
  { slug: "age-30s", title: "30代で年収が高い職業ランキング", heading: "30代後半の平均年収が高い職業", metric: "35〜39歳の平均年収", lead: "35〜39歳の平均年収換算が高い順に並べました。", note: AGE_NOTE, pick: () => byAge("35～39歳") },
  { slug: "age-40s", title: "40代で年収が高い職業ランキング", heading: "40代後半の平均年収が高い職業", metric: "45〜49歳の平均年収", lead: "45〜49歳の平均年収換算が高い順に並べました。", note: AGE_NOTE, pick: () => byAge("45～49歳") },
  {
    slug: "income-rise", title: "年齢とともに年収が上がる職業ランキング", heading: "20代から50代で年収が大きく上がる職業", metric: "20代後半と50代前半の差", lead: "25〜29歳と50〜54歳の平均年収換算を比べ、差が大きい順に並べました。", note: `${AGE_NOTE}同じ人の変化ではなく、いまの20代と50代を比べた差です。`,
    pick: () => rows(sorted(incomeData.statistics.flatMap((stat) => {
      const young = bandOf(stat, "25～29歳");
      const senior = bandOf(stat, "50～54歳");
      return young && senior && senior > young ? [{ stat, n: senior - young, value: `＋${man(senior - young)}`, sub: `${man(young)} → ${man(senior)}` }] : [];
    })).slice(0, 50)),
  },
  {
    slug: "bonus", title: "ボーナスが多い職業ランキング", heading: "ボーナスが多い職業", metric: "年間のボーナス", lead: "年間の賞与（その他特別給与額）の平均が多い順に並べました。", note: `${INCOME_NOTE}賞与は業績や制度で変わり、支給されない職場もあります。`,
    pick: () => rows(sorted(incomeData.statistics.map((stat) => ({ stat, n: Number(stat.annualBonusThousandYen) * 1000, value: man(Number(stat.annualBonusThousandYen) * 1000), sub: `平均年収 ${man(stat.annualizedMeanYen)}` })).filter((item) => Number.isFinite(item.n))).slice(0, 50)),
  },
  {
    slug: "young", title: "若い人が多い職業ランキング", heading: "平均年齢が若い職業", metric: "平均年齢", lead: "働く人の平均年齢が低い順に並べました。", note: `${INCOME_NOTE}若い人が多いことと、未経験で入りやすいことは別です。`,
    pick: () => rows(sorted(incomeData.statistics.map((stat) => ({ stat, n: stat.meanAge, value: `${stat.meanAge.toFixed(1)}歳`, sub: `平均年収 ${man(stat.annualizedMeanYen)}` })), "asc").slice(0, 50)),
  },
  {
    slug: "workers", title: "働く人が多い職業ランキング", heading: "働く人が多い職業", metric: "働く人の数（推計）", lead: "その職種で働く人の推計人数が多い順に並べました。", note: `${INCOME_NOTE}人数は企業規模10人以上で働く一般労働者の推計で、求人数ではありません。`,
    pick: () => rows(sorted(incomeData.statistics.map((stat) => ({ stat, n: stat.estimatedWorkers, value: `約${(Math.round(stat.estimatedWorkers / 1000) / 10).toLocaleString("ja-JP")}万人`, sub: `平均年収 ${man(stat.annualizedMeanYen)}` }))).slice(0, 50)),
  },
];

export const incomeListBySlug = new Map(incomeLists.map((item) => [item.slug, item]));
export const incomeListMeta = { surveyYear: incomeData.surveyYear, population: incomeData.population, formula: incomeData.formula, source: incomeData.sources[0], retrievedAt: incomeData.retrievedAt };
