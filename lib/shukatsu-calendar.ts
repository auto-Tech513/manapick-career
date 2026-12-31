/**
 * 就活カレンダー。日程は政府の公表だけを使う。
 * - 2028年3月卒まで（2027年度卒まで）：3月1日 広報／6月1日 選考／10月1日 正式内定（関係省庁連絡会議 令和7年12月26日、要請 令和8年3月24日）
 * - 2029年3月卒から（2028年度以降）：広報は時期の限定なし／3年生の3月1日 選考／4年生の7月1日 正式内定（新卒就職・採用活動ガイドライン 令和8年12月15日）
 */
export const CHECKED = "2027-01-01";
export type Mile = { key: string; name: string; date: string | null; what: string };
export type Cohort = { grad: number; label: string; rule: "old" | "new"; miles: Mile[] };
const old = (y: number): Mile[] => [
  { key: "pr", name: "会社の広報が始まる", date: `${y - 1}-03-01`, what: "説明会やエントリーの受け付けが始まる" },
  { key: "sel", name: "面接などの選考が始まる", date: `${y - 1}-06-01`, what: "面接や筆記の試験が始まる" },
  { key: "offer", name: "正式な内定が出る", date: `${y - 1}-10-01`, what: "それまでの約束は「内々定」と呼ばれる" }
];
const neo = (y: number): Mile[] => [
  { key: "pr", name: "会社の広報", date: null, what: "時期の決まりがなくなった。3年生の3月より前でも、説明会が開かれる" },
  { key: "sel", name: "面接などの選考が始まる", date: `${y - 1}-03-01`, what: "3年生の終わりの3月。いままでより3か月早い" },
  { key: "offer", name: "正式な内定が出る", date: `${y - 1}-07-01`, what: "4年生の7月。いままでより3か月早い" }
];
export const COHORTS: Cohort[] = [2027, 2028, 2029, 2030].map((y) => ({ grad: y, label: `${String(y).slice(2)}卒`, rule: y >= 2029 ? "new" : "old", miles: y >= 2029 ? neo(y) : old(y) }));

/** 学年ごとにすること。at は「卒業する年の3月から何か月前に始まるか」 */
export type Step = { from: number; to: number; when: string; title: string; todo: string[]; links?: [string, string][] };
export const STEPS: Step[] = [
  { from: 36, to: 24, when: "2年生", title: "仕事の世界を広く見る", todo: ["気になる仕事を10個書き出して、仕事内容を読む", "アルバイトや授業で、続いたこと・苦にならなかったことをメモする", "1日で終わる仕事体験（オープン・カンパニー）に1回だけ出てみる"], links: [["16タイプの働き方診断", "/route/"], ["職業を一覧で見る", "/all/"]] },
  { from: 23, to: 21, when: "3年生の4月〜6月", title: "夏のインターンに申し込む", todo: ["行きたい業界を3つにしぼる", "学生時代に力を入れたことを、4行で書いてみる", "夏のインターンシップの募集を見て、締め切りを書き出す"], links: [["仕事経験を4行で書く", "/guide/work-story-with-verifiable-evidence/"]] },
  { from: 20, to: 18, when: "3年生の7月〜9月", title: "夏のインターンに行く", todo: ["1社は、第一志望と違う業界にも行く", "帰ったその日に、合っていた点と違った点を1つずつ書く"] },
  { from: 17, to: 15, when: "3年生の10月〜12月", title: "受ける会社を決め始める", todo: ["秋と冬のインターンに申し込む", "平均年収・残業・離職の数字を、気になる会社で見比べる", "筆記の試験の問題集を1冊始める"], links: [["会社を3社まで比べる", "https://company.manapick.app/compare/left/"]] },
  { from: 14, to: 13, when: "3年生の1月〜2月", title: "書類と面接の準備を終える", todo: ["応募書類の下書きを1枚仕上げて、人に見てもらう", "受ける会社の採用ページで、選考の日程を1社ずつ確かめる", "面接で聞きたいことを、会社ごとに3つ書く"], links: [["入学・卒業年の計算", "/tools/school-years/"], ["初任給ランキング", "https://company.manapick.app/ranking/starting-salary/"]] },
  { from: 12, to: 10, when: "3年生の3月〜4年生の5月", title: "説明会と選考が重なる時期", todo: ["1週間に受ける数を決めて、授業の時間を先に押さえる", "落ちた面接は、聞かれたことだけメモして次へ進む"], links: [["手取りシミュレーター", "/tools/net-income/"]] },
  { from: 9, to: 6, when: "4年生の6月〜9月", title: "内定をもらう・決める", todo: ["仕事内容・勤務地・初任給・休みを、表にして比べる", "辞退するときは、決めたその日に連絡する", "内定と引き換えに就活をやめるよう言われたら、大学の窓口か労働局に相談する"], links: [["退職金・ボーナスなどの計算", "/tools/"]] },
  { from: 5, to: 0, when: "4年生の10月〜3月", title: "正式な内定と、入社の準備", todo: ["労働条件の書面を受け取り、募集のときと違わないか確かめる", "まだ決まっていなければ、大学のキャリアセンターと新卒応援ハローワークを使う"], links: [["有給休暇の日数", "/tools/paid-leave/"]] }
];
