import { formatManYen1dp } from '@/lib/income-format';
import type { IncomeStatistic } from '@/lib/occupation-income';
// classificationOccupationCount：この統計分類に対応する職業の数（lib/occupation-income の classificationOccupationCounts の値）。
// クライアント部品（OccupationCatalog）から使うとき、統計データ全体を JS に入れないよう呼び出し側から渡す（perf-1205）
export function IncomeFigure({ statistic, name, compact = false, classificationOccupationCount }: { statistic?: IncomeStatistic; name: string; compact?: boolean; classificationOccupationCount?: number }) {
  return <aside className={`income-figure${compact ? ' is-compact' : ''}`} aria-label={`${name}の対応分類の年収統計`}>
    <span className="income-label">対応する統計分類の<wbr />平均年収換算 · <span className="nw">2025年統計</span></span>
    {statistic ? <><p className="income-classification">統計分類：{statistic.classificationName}{(classificationOccupationCount ?? 0) >= 2 ? `（この分類には${classificationOccupationCount}職業が対応し、同じ値が表示されます）` : ""}</p><strong className="income-amount">{formatManYen1dp(statistic.annualizedMeanYen)}<span>万円／年</span></strong><p className="income-note">全国・男女計・企業規模10人以上の一般労働者の平均値です。分類に複数の職業を含む場合があります。</p>{!compact ? <dl className="income-basis"><div><dt>6月の平均給与<small>（月額・残業代等含む）</small></dt><dd>{(Number(statistic.monthlyCashThousandYen)/10).toFixed(2)}万円</dd></div><div><dt>平均の年間賞与・特別給与</dt><dd>{(Number(statistic.annualBonusThousandYen)/10).toFixed(2)}万円</dd></div><div><dt>集計された人の平均年齢</dt><dd>{statistic.meanAge.toFixed(1)}歳</dd></div><div><dt>推計労働者数<small>（標本人数ではない）</small></dt><dd>{statistic.estimatedWorkers.toLocaleString('ja-JP')}人</dd></div></dl> : null}<p className="income-population">全国・男女計・企業10人以上・一般労働者（短時間以外）</p></> : <><strong className="income-unavailable">対応する年収統計なし</strong><p className="income-note">公式対応表に賃金統計の分類がありません。他職種の平均や求人給与で補っていません。</p></>}
    <a className="income-source" href="https://www.e-stat.go.jp/stat-search/files?layout=datalist&stat_infid=000040421116" target="_blank" rel="noopener noreferrer">厚生労働省・賃金構造基本統計調査 第1表</a>{statistic ? <a className="income-source" href={`/tools/net-income/?yen=${statistic.annualizedMeanYen}`}>この年収の手取りを試算する</a> : null}
  </aside>;
}
