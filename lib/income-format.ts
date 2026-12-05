// 年収換算（円）を万円・小数第1位へ四捨五入して表示する。浮動小数点の toFixed は
// 673.15万円のような境界値で切り捨て方向へ倒れるため、整数演算で丸める。
// （クライアント部品から使うため、統計データを読み込まない別モジュールに分けた。perf-1205）
export function formatManYen1dp(yen: number): string {
  const q = Math.floor((yen + 500) / 1000);
  return `${Math.floor(q / 10).toLocaleString('ja-JP')}.${q % 10}`;
}
