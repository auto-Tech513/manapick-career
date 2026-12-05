import income from '@/content/occupation-income.json';
import ageIncome from '@/content/occupation-income-age.json';
import scopes from '@/content/career-income-scope.json';
export type AgeBand = { band: string; annualizedMeanYen: number; estimatedWorkers: number | null };
export const ageBandsByCode = new Map<string, AgeBand[]>(
  ageIncome.classifications.map((item) => [item.classificationCode, item.bands as AgeBand[]]),
);
export const ageIncomeNote = ageIncome.note;
export type IncomeStatistic = (typeof income.statistics)[number];
export const incomeStatistics = income.statistics;
export const incomeStatisticByCode = new Map(income.statistics.map(item => [item.classificationCode,item]));
export const classificationOccupationCounts = new Map<string, number>();
for (const occupation of income.occupations) {
  if (occupation.classificationCode) classificationOccupationCounts.set(occupation.classificationCode, (classificationOccupationCounts.get(occupation.classificationCode) ?? 0) + 1);
}
export const incomeOccupationByRecord = new Map(income.occupations.map(item => [item.recordNumber,item]));
export const incomeOccupationByCatalogId = new Map(income.occupations.map(item => [item.catalogId,item]));
export const incomeMetadata = { surveyYear: income.surveyYear, population: income.population, formula: income.formula, limitations: income.limitations, sources: income.sources, annualMedian: income.annualMedian };
export { formatManYen1dp } from './income-format';
export function careerIncome(slug: string) {
  const scope=scopes.items.find(item => item.slug===slug);
  return { explanation: scope?.explanation ?? 'このページに対応する職業単位の給与統計は未確認です。', items: (scope?.recordNumbers ?? []).flatMap(number => { const occupation=incomeOccupationByRecord.get(number); const statistic=occupation?.classificationCode ? incomeStatisticByCode.get(occupation.classificationCode) : undefined; return occupation ? [{name:occupation.name,statistic}] : []; }) };
}
