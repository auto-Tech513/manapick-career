/* career の計算（数字の根拠は text-career.ts の sources。正本は ops/kit/tools） */
import { addDays, addMonths, era, iso, jp, man, n, parse, yen, type Calc, type D, type Vals } from "./base";

/* ---------- 失業保険（基本手当）：令和8年8月1日からの額 ---------- */
const CAP: [number, number][] = [[29, 14900], [44, 16540], [59, 18220], [64, 17400], [200, 14900]];
export function dailyBenefit(monthly: number, age: number) {
  const cap = CAP.find(([a]) => age <= a)![1];
  const w = Math.min(cap, Math.max(3203, Math.floor((monthly * 6) / 180)));
  const old = age >= 60 && age <= 64;
  let y: number;
  if (w < 5480) y = w * 0.8;
  else if (old) y = w <= 12120 ? Math.min(0.8 * w - 0.35 * ((w - 5480) / 6640) * w, 0.05 * w + 4848) : w * 0.45;
  else y = w <= 13490 ? 0.8 * w - 0.3 * ((w - 5480) / 8010) * w : w * 0.5;
  return { w, y: Math.floor(y + 1e-6), capped: Math.floor((monthly * 6) / 180) > cap };
}
const T_SELF = [0, 90, 90, 120, 150];
const T_COMP: [number, number[]][] = [[29, [90, 90, 120, 180, 180]], [34, [90, 120, 180, 210, 240]], [44, [90, 150, 180, 240, 270]], [59, [90, 180, 240, 270, 330]], [64, [90, 150, 180, 210, 240]]];
export function benefitDays(age: number, yearIdx: number, reason: string) {
  if (age >= 65) return yearIdx === 0 ? 30 : 50;
  if (reason === "hard") return yearIdx === 0 ? 150 : age < 45 ? 300 : 360;
  if (reason === "comp") return T_COMP.find(([a]) => age <= a)![1][yearIdx];
  return T_SELF[yearIdx];
}
const unemployment: Calc = {
  fields: [
    { id: "pay", label: "辞める前6か月の月給（額面の平均）", kind: "num", unit: "円", def: "250000", min: 50000, max: 2000000, step: 10000, chips: [["200000", "20万"], ["250000", "25万"], ["300000", "30万"], ["400000", "40万"]], help: "残業代・通勤手当は入れる。ボーナスは入れない" },
    { id: "age", label: "辞めたときの年齢", kind: "num", unit: "歳", def: "32", min: 15, max: 80 },
    { id: "yrs", label: "雇用保険に入っていた期間", kind: "pick", def: "2", options: [["0", "1年未満"], ["1", "1〜5年"], ["2", "5〜10年"], ["3", "10〜20年"], ["4", "20年以上"]] },
    { id: "why", label: "辞めた理由", kind: "pick", def: "self", options: [["self", "自分の都合"], ["comp", "会社の都合"], ["hard", "就職が難しい人"]], help: "会社の都合＝倒産・解雇・雇い止めなど。就職が難しい人＝障害のある人など" }
  ],
  compute(v) {
    const age = n(v.age), i = +v.yrs, { w, y, capped } = dailyBenefit(n(v.pay), age), days = benefitDays(age, i, v.why);
    if (!days) return { label: "もらえる額の目安", main: "原則もらえません", sub: "自分の都合で辞めたときは、辞める前の2年間に、雇用保険に入っていた期間が合わせて12か月以上必要です。", rows: [["1日あたりの額（受け取れる場合）", yen(y)], ["会社の都合なら", "1年間に6か月以上で対象になります"]], warn: "体調や家族の介護など、正当な理由で辞めたときは、1年間に6か月以上で対象になることがあります。ハローワークで確かめてください。" };
    const old = age >= 65;
    return {
      label: old ? "一時金でもらえる額の目安" : "もらえる額の合計（目安）", main: man(y * days), sub: `1日 ${yen(y)} × ${days}日分`,
      bars: old ? undefined : [{ label: "辞める前の月給", value: n(v.pay), text: man(n(v.pay)), tone: 4 }, { label: "失業保険（28日分）", value: y * 28, text: man(y * 28), tone: 1 }], barsTitle: "月給とくらべる",
      rows: [["1日あたりの額（基本手当日額）", yen(y)], ["もらえる日数（所定給付日数）", `${days}日`], ["1日あたりの給料（賃金日額）", yen(w)], ["給料に対する割合", `約${Math.round((y / w) * 100)}%`]],
      line: old ? undefined : [{ when: "申し込み", what: "離職票を持ってハローワークへ" }, { when: "7日間", what: "待期。だれでも支給されません" }, ...(v.why === "self" ? [{ when: "原則1か月", what: "給付制限。決められた学び直しを受けると、無くなることがあります" }] : []), { when: "4週間ごと", what: `認定日のあとに振り込み。28日分なら ${yen(y * 28)}` }], lineTitle: "振り込みまでの流れ",
      warn: capped ? "給料が年齢ごとの上限を超えているため、上限の額で計算しています。" : undefined
    };
  }
};

/* ---------- 残業代 ---------- */
export function overtimePay(pay: number, hours: number, ot: number, night: number, hol: number) {
  const base = hours ? pay / hours : 0, a = Math.min(ot, 60), b = Math.max(0, ot - 60);
  const p = { base, normal: a * base * 1.25, over: b * base * 1.5, night: night * base * 0.25, hol: hol * base * 1.35 };
  return { ...p, sum: p.normal + p.over + p.night + p.hol };
}
const overtime: Calc = {
  fields: [
    { id: "pay", label: "月給（基本給＋毎月決まった手当）", kind: "num", unit: "円", def: "250000", min: 50000, max: 3000000, step: 10000, chips: [["220000", "22万"], ["250000", "25万"], ["300000", "30万"], ["350000", "35万"]], help: "通勤手当・家族手当・住宅手当・ボーナスは入れない" },
    { id: "h", label: "1か月の決められた労働時間（年間の平均）", kind: "num", unit: "時間", def: "160", min: 40, max: 180, step: 0.5, chips: [["155", "155"], ["160", "160"], ["165", "165"], ["173.8", "173.8"]], help: "就業規則や労働条件通知書で確認。分からなければ160で試す" },
    { id: "ot", label: "残業（1日8時間・週40時間を超えた分）", kind: "num", unit: "時間", def: "20", min: 0, max: 200, step: 0.5, chips: [["10", "10"], ["20", "20"], ["30", "30"], ["45", "45"]] },
    { id: "nt", label: "そのうち夜10時〜朝5時に働いた時間", kind: "num", unit: "時間", def: "0", min: 0, max: 200, step: 0.5 },
    { id: "hol", label: "法定休日（週1日の休み）に働いた時間", kind: "num", unit: "時間", def: "0", min: 0, max: 200, step: 0.5 }
  ],
  compute(v) {
    const ot = n(v.ot), r = overtimePay(n(v.pay), n(v.h), ot, n(v.nt), n(v.hol));
    const bars = ([["残業 25%増し", r.normal, 1], ["60時間超 50%増し", r.over, 2], ["深夜 25%足す", r.night, 3], ["休日 35%増し", r.hol, 4]] as [string, number, 1 | 2 | 3 | 4][]).filter((x) => x[1] > 0);
    return { label: "1か月の残業代（目安）", main: yen(r.sum), sub: `1時間あたり ${yen(r.base)} → 残業1時間は ${yen(r.base * 1.25)}`, barsTitle: "内訳", bars: bars.map(([label, value, tone]) => ({ label, value, text: yen(value), tone })),
      rows: [["1時間あたりの給料", yen(r.base)], ["残業1時間（25%増し）", yen(r.base * 1.25)], ["深夜の残業1時間（50%増し）", yen(r.base * 1.5)], ["1年続くと", man(r.sum * 12)]],
      warn: ot > 45 ? "月45時間は、残業の原則の上限です。超えられるのは、特別な事情があって労使で取り決めたときだけで、年6か月までです。" : undefined };
  }
};

/* ---------- 有給休暇 ---------- */
export const LEAVE: Record<string, number[]> = { "5": [10, 11, 12, 14, 16, 18, 20], "4": [7, 8, 9, 10, 12, 13, 15], "3": [5, 6, 6, 8, 9, 10, 11], "2": [3, 4, 4, 5, 6, 6, 7], "1": [1, 2, 2, 2, 3, 3, 3] };
const paidLeave: Calc = {
  fields: [
    { id: "in", label: "入社した日", kind: "date", def: "2025-04-01" },
    { id: "wk", label: "働く日数", kind: "pick", def: "5", options: [["5", "週5日以上（または週30時間以上）"], ["4", "週4日"], ["3", "週3日"], ["2", "週2日"], ["1", "週1日"]], help: "週4日以下でも、週30時間以上なら左端を選ぶ" }
  ],
  compute(v, today) {
    const s = parse(v.in), t = parse(today); if (!s || !t) return { label: "次の有給", main: "入社日を入れてください" };
    const L = LEAVE[v.wk], g = Array.from({ length: 45 }, (_, i) => ({ at: addMonths(s, 6 + 12 * i) as D, d: L[Math.min(i, 6)], i }));
    const next = g.find((x) => iso(x.at) > iso(t))!, got = g.filter((x) => iso(x.at) <= iso(t)), live = got.filter((x) => iso(addMonths(x.at, 24)) > iso(t));
    return { label: "次に有給がもらえる日", main: jp(next.at), sub: `${next.d}日分（働きはじめて${next.i ? `${next.i}年` : ""}6か月）`,
      rows: [["いま期限が切れていない分（使っていない場合）", `${live.reduce((a, x) => a + x.d, 0)}日`], ...live.map((x) => [`${jp(x.at, false)}にもらった${x.d}日の期限`, `${jp(addDays(addMonths(x.at, 24), -1), false)}まで`] as [string, string]), ["会社が取らせる義務（年5日）", next.d >= 10 || live.some((x) => x.d >= 10) ? "あります" : "もらう日数が10日未満なら、ありません"]],
      lineTitle: "これからもらえる日数", line: g.slice(next.i, next.i + 5).map((x) => ({ when: jp(x.at, false), what: `${x.d}日` })), warn: "決められた出勤日の8割以上に出勤していることが条件です。会社によっては、入社日にまとめて出すなど、法律より早い決まりがあります。" };
  }
};

/* ---------- 最低賃金（令和8年度） ---------- */
export const WAGE: [string, number, number, string][] = [["北海道", 1131, 1075, "10-01"], ["青森", 1090, 1029, "10-29"], ["岩手", 1090, 1031, "12-01"], ["宮城", 1098, 1038, "10-01"], ["秋田", 1090, 1031, "10-14"], ["山形", 1092, 1032, "10-30"], ["福島", 1094, 1033, "10-16"], ["茨城", 1136, 1074, "10-18"], ["栃木", 1125, 1068, "10-01"], ["群馬", 1120, 1063, "10-03"], ["埼玉", 1196, 1141, "10-01"], ["千葉", 1195, 1140, "10-01"], ["東京", 1280, 1226, "10-01"], ["神奈川", 1279, 1225, "10-01"], ["新潟", 1108, 1050, "10-01"], ["富山", 1119, 1062, "10-01"], ["石川", 1113, 1054, "10-03"], ["福井", 1112, 1053, "10-04"], ["山梨", 1113, 1052, "11-01"], ["長野", 1117, 1061, "10-02"], ["岐阜", 1121, 1065, "10-01"], ["静岡", 1154, 1097, "10-15"], ["愛知", 1195, 1140, "10-01"], ["三重", 1143, 1087, "10-01"], ["滋賀", 1136, 1080, "10-03"], ["京都", 1180, 1122, "11-16"], ["大阪", 1231, 1177, "10-01"], ["兵庫", 1172, 1116, "10-01"], ["奈良", 1107, 1051, "10-04"], ["和歌山", 1101, 1045, "10-03"], ["鳥取", 1090, 1030, "10-03"], ["島根", 1092, 1033, "10-10"], ["岡山", 1104, 1047, "10-02"], ["広島", 1141, 1085, "10-11"], ["山口", 1101, 1043, "10-08"], ["徳島", 1103, 1046, "11-01"], ["香川", 1092, 1036, "10-01"], ["愛媛", 1093, 1033, "11-01"], ["高知", 1086, 1023, "10-29"], ["福岡", 1114, 1057, "10-04"], ["佐賀", 1095, 1030, "11-15"], ["長崎", 1087, 1031, "11-02"], ["熊本", 1092, 1034, "12-01"], ["大分", 1096, 1035, "11-01"], ["宮崎", 1085, 1023, "10-24"], ["鹿児島", 1090, 1026, "10-25"], ["沖縄", 1086, 1023, "12-02"]];
const minWage: Calc = {
  fields: [
    { id: "pref", label: "働いている場所", kind: "select", def: "東京", options: WAGE.map(([p]) => [p, p]) },
    { id: "kind", label: "給料の決まり方", kind: "pick", def: "m", options: [["m", "月給"], ["d", "日給"], ["h", "時給"]] },
    { id: "pay", label: "金額", kind: "num", unit: "円", def: "200000", min: 100, max: 3000000, step: 1000, help: "残業代・通勤手当・家族手当・皆勤手当・ボーナスは入れない" },
    { id: "h", label: "1か月の決められた労働時間（年間の平均）", kind: "num", unit: "時間", def: "160", min: 1, max: 180, step: 0.5, show: (v) => v.kind === "m" },
    { id: "hd", label: "1日の決められた労働時間", kind: "num", unit: "時間", def: "8", min: 1, max: 12, step: 0.5, show: (v) => v.kind === "d" }
  ],
  compute(v) {
    const [p, now, old, day] = WAGE.find(([x]) => x === v.pref) ?? WAGE[12], pay = n(v.pay), h = v.kind === "m" ? n(v.h) : v.kind === "d" ? n(v.hd) : 1, per = h ? pay / h : 0, gap = per - now;
    return { label: "時給にすると", main: yen(Math.floor(per)), sub: gap >= 0 ? `${p}の最低賃金 ${yen(now)} を ${yen(Math.floor(gap))} 上回っています` : `${p}の最低賃金 ${yen(now)} に ${yen(Math.ceil(-gap))} 足りません`,
      barsTitle: "最低賃金とくらべる", bars: [{ label: "あなたの時給", value: per, text: yen(Math.floor(per)), tone: gap >= 0 ? 1 : 2 }, { label: `${p}の最低賃金`, value: now, text: yen(now), tone: 4 }, { label: "全国の平均", value: 1177, text: "1,177円", tone: 3 }],
      rows: [[`${p}の最低賃金`, `${yen(now)}（${+day.slice(0, 2)}月${+day.slice(3)}日から）`], ["前の年度から", `${now - old}円上がった`], ...(v.kind === "m" ? [["最低でも必要な月給", yen(Math.ceil(now * h))] as [string, string]] : v.kind === "d" ? [["最低でも必要な日給", yen(Math.ceil(now * h))] as [string, string]] : []), ["足りない額（1か月160時間なら）", gap < 0 ? yen(-gap * 160) : "ありません"]],
      warn: gap < 0 ? "最低賃金より低い額で働く約束は、法律で無効です。最低賃金との差額を請求できます。労働基準監督署に、無料で相談できます。" : undefined };
  }
};

/* ---------- 入学・卒業年 ---------- */
export function schoolYears(b: D, wait: number, stay: number) {
  const s = b.m > 4 || (b.m === 4 && b.d >= 2) ? b.y : b.y - 1, u = s + 19 + wait;
  return { 小学校: [s + 7, s + 13], 中学校: [s + 13, s + 16], 高校: [s + 16, s + 19], "短大・専門学校（2年）": [u, u + 2 + stay], "大学（4年）": [u, u + 4 + stay], "大学院（修士2年）": [u + 4 + stay, u + 6 + stay] } as Record<string, [number, number]>;
}
const schoolYear: Calc = {
  fields: [
    { id: "b", label: "生まれた日", kind: "date", def: "2000-05-10" },
    { id: "w", label: "浪人した年数", kind: "pick", def: "0", options: [["0", "なし"], ["1", "1年"], ["2", "2年"], ["3", "3年"]] },
    { id: "r", label: "留年・休学した年数（大学など）", kind: "pick", def: "0", options: [["0", "なし"], ["1", "1年"], ["2", "2年"]] }
  ],
  compute(v) {
    const b = parse(v.b); if (!b) return { label: "入学と卒業の年", main: "生まれた日を入れてください" };
    const r = schoolYears(b, +v.w, +v.r), names = ["小学校", "中学校", "高校", "短大・専門学校（2年）", "大学（4年）", "大学院（修士2年）"];
    return { label: "高校を卒業した年", main: `${r["高校"][1]}年3月`, sub: `${era(r["高校"][1], 3, 31)}3月。大学（4年）の卒業は ${r["大学（4年）"][1]}年3月（${era(r["大学（4年）"][1], 3, 31)}）`,
      lineTitle: "履歴書に書く年月", line: names.flatMap((k) => [...(k === "小学校" ? [] : [{ when: `${r[k][0]}年4月（${era(r[k][0], 4, 1)}）`, what: `${k} 入学` }]), { when: `${r[k][1]}年3月（${era(r[k][1], 3, 31)}）`, what: `${k} 卒業` }]),
      warn: b.m === 4 && b.d === 1 ? "4月1日生まれは、ひとつ上の学年です（年齢は、誕生日の前の日が終わるときに1つ増えるため）。" : undefined };
  }
};
/* ---------- ひとり仕事の時給 ---------- */
const WAGE_AVG = 1177; // 令和8年度 地域別最低賃金の全国加重平均
export function soloHourly(price: number, count: number, fee: number, cost: number, each: number, other: number) {
  const sales = price * count, cut = (sales * fee) / 100, left = sales - cut - cost, work = each * count, hours = work + other;
  return { sales, cut, left, work, hours, real: hours ? left / hours : 0, looks: work ? sales / work : 0 };
}
const soloWork: Calc = {
  fields: [
    { id: "price", label: "1件の値段", kind: "num", unit: "円", def: "5000", min: 100, max: 1000000, step: 500, chips: [["3000", "3,000"], ["5000", "5,000"], ["10000", "1万"], ["30000", "3万"]] },
    { id: "count", label: "1か月の件数", kind: "num", unit: "件", def: "8", min: 1, max: 300, chips: [["2", "2"], ["4", "4"], ["8", "8"], ["20", "20"]] },
    { id: "each", label: "1件の作業時間", kind: "num", unit: "時間", def: "2", min: 0.1, max: 200, step: 0.5, chips: [["1", "1"], ["2", "2"], ["4", "4"], ["8", "8"]] },
    { id: "other", label: "打ち合わせ・連絡・直し・移動（1か月の合計）", kind: "num", unit: "時間", def: "8", min: 0, max: 300, step: 0.5, help: "忘れやすい時間です。お客さん探しの時間も入れます" },
    { id: "fee", label: "仲介サイトなどの手数料", kind: "num", unit: "%", def: "10", min: 0, max: 60, step: 0.5, chips: [["0", "なし"], ["10", "10"], ["20", "20"]], help: "使っているサービスの料金表で確かめて入れます" },
    { id: "cost", label: "1か月の費用（ソフト・材料・交通費など）", kind: "num", unit: "円", def: "3000", min: 0, max: 1000000, step: 500 }
  ],
  compute(v) {
    const cost = n(v.cost), r = soloHourly(n(v.price), n(v.count), n(v.fee), cost, n(v.each), n(v.other)), year = r.left * 12;
    const need = Math.ceil((WAGE_AVG * r.hours + cost) / (1 - n(v.fee) / 100) / Math.max(1, n(v.count)) / 100) * 100;
    if (r.left <= 0) return { label: "本当の時給", main: "赤字です", sub: `売上 ${yen(r.sales)} より、手数料と費用の合計 ${yen(r.cut + cost)} のほうが多くなっています。`, rows: [["残るお金（1か月）", yen(r.left)]], warn: "値段を上げるか、費用を減らせないかを見直してください。" };
    return { label: "本当の時給（目安）", main: yen(r.real), sub: `残るお金 ${yen(r.left)} ÷ 使った時間 ${+r.hours.toFixed(1)}時間`, barsTitle: "時給をくらべる",
      bars: [{ label: "作業の時間だけで割ると", value: r.looks, text: yen(r.looks), tone: 4 }, { label: "全部の時間とお金を入れると", value: r.real, text: yen(r.real), tone: 1 }, { label: "最低賃金の全国平均", value: WAGE_AVG, text: yen(WAGE_AVG), tone: 3 }],
      rows: [["売上（1か月）", yen(r.sales)], ["手数料", `−${yen(r.cut)}`], ["費用", `−${yen(cost)}`], ["残るお金（1か月）", yen(r.left)], ["使った時間（1か月）", `${+r.hours.toFixed(1)}時間`], ["このペースで1年続くと残るお金", man(year)], ...(r.real < WAGE_AVG ? [["最低賃金の平均と同じになる値段", `1件 約${yen(need)}`] as [string, string]] : [])],
      warn: year > 200000 ? "会社員の場合、給与以外の所得が年20万円を超えると、所得税の確定申告が必要です。このペースで1年続くと、超える見込みです。" : "会社員で、給与以外の所得が年20万円以下のため所得税の確定申告をしない場合も、住民税の申告は必要です。" };
  }
};
export const CALC: Record<string, Calc> = { "solo-work": soloWork, unemployment, overtime, "paid-leave": paidLeave, "minimum-wage": minWage, "school-years": schoolYear };
export type { Vals };
