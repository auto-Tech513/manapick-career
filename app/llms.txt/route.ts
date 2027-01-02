import { categories, publishedJobs } from "@/content/jobs";
import professionalCareers from "@/content/professional-careers.json";
import { occupationCatalog, publishedOccupationCatalog } from "@/content/catalog";
import { guides, newsItems } from "@/content/editorial";
import { popularityMethod } from "@/content/popularity-ranking";
import { incomeLists } from "@/lib/income-lists";
import { absoluteUrl } from "@/lib/site";
import { formatManYen1dp, incomeMetadata, incomeOccupationByCatalogId, incomeStatisticByCode } from "@/lib/occupation-income";

function occupationLine(occupation: (typeof publishedOccupationCatalog)[number]) {
  const code = incomeOccupationByCatalogId.get(occupation.catalogId)?.classificationCode;
  const statistic = code ? incomeStatisticByCode.get(code) : undefined;
  const income = statistic
    ? ` 年収は${incomeMetadata.surveyYear}年賃金構造基本統計調査の対応分類「${statistic.classificationName}」による平均年収換算で${formatManYen1dp(statistic.annualizedMeanYen)}万円、平均年齢${statistic.meanAge}歳。`
    : "";
  return `- [${occupation.name}](${absoluteUrl(`/occupation/${occupation.catalogId}/`)}): ${occupation.summary}${income}`;
}

export const dynamic = "force-static";

export function GET() {
  const lines = [
    "# manapick career",
    "",
    "> 職業の仕事内容・必要スキル・学ぶ順番を公式情報から整理します。適性・採用可能性・年収・将来性は断定しません。",
    "",
    "## Occupation directory",
    `- [job tag出典の${occupationCatalog.length}職業名録](${absoluteUrl("/all/")}): job tag解説系データver.7.01の職業名・別名・分類・概要を検索し、仕事内容・入職条件・労働条件・関連資格をページ内で開ける単一ディレクトリ。配布データと独自解説を区別して掲載。`,
    "",
    "## Published careers (source-linked)",
    ...publishedJobs.map((job) => `- [${job.name}](${absoluteUrl(`/career/${job.slug}/`)}): ${job.conclusion[0]}`),
    ...professionalCareers.items.map((profile) => `- [${profile.name}](${absoluteUrl(`/career/${profile.slug}/`)}): ${profile.summary}`),
    "",
    ...(publishedOccupationCatalog.length ? [
      "## Published occupation pages (source-linked)",
      ...publishedOccupationCatalog.map((occupation) => occupationLine(occupation)),
      "",
    ] : []),
    "## Popularity methodology",
    `- [人気職業アクセスランキング](${absoluteUrl("/ranking/")}): ${popularityMethod.description} ${popularityMethod.limitation}`,
    ...incomeLists.map((item) => `- [${item.title}](${absoluteUrl(`/ranking/${item.slug}/`)}): ${item.lead}`),
    "",
    "## Guides",
    ...guides.map((guide) => `- [${guide.title}](${absoluteUrl(`/guide/${guide.slug}/`)}): ${guide.answer}`),
    "",
    ...(newsItems.length ? [
      "## Career news",
      ...newsItems.map((item) => `- [${item.title}](${absoluteUrl(`/news/${item.slug}/`)}): ${item.answer}`),
      "",
    ] : [
      "## Career news publication status",
      `- [公開準備状況](${absoluteUrl("/news/")}): 出典と掲載条件が記録された記事を案内します。自動取得日時は内容確認日へ転用しません。`,
      "",
    ]),
    "## Tools",
    `- [3問で候補を探す入口案内と16タイプ働き方診断](${absoluteUrl("/route/")}): 興味・作業・学習時間の3問から候補を提示する案内と、仕事場面での好みの12問から働き方の傾向と職業への入口を示す16タイプ働き方診断を統合したページ。どちらも適性や向き不向きの判定ではない。`,
    `- [就活カレンダー](${absoluteUrl("/calendar/")}): 卒業年ごとに、選考と正式内定の日までの日数と、時期ごとにすることを出す。29卒からの新ルールに対応。`,
    `- [手取りシミュレーター](${absoluteUrl("/tools/net-income/")}): 年収から手取りの目安を試算する。`,
    "",
    "## Glossary",
    `- [キャリア用語集](${absoluteUrl("/glossary/")}): 職業情報や公的統計、雇用制度を読むときに迷いやすい用語346語を、統計の読み方・賃金・労働統計・雇用制度・社会保険・年金・税金・手取り・働き方・資格の分野別に短く整理した用語集。`,
    "",
    "## Evidence room",
    `- [その数字、元の資料ではどう書いてある？雇用・賃金の一次資料の読み方](${absoluteUrl("/research/")}): 労働市場の数字を、示すこと・示さないこと・次に確認することへ分けて案内。`,
    "",
    "## Categories",
    ...categories.map((category) => `- [${category.label}](${absoluteUrl(`/category/${category.key}/`)}): ${category.description}`),
    "",
    "## Sister sites",
    `- [manapick](https://manapick.app/): 動画で作業の基礎を学ぶ。`,
    `- [manapick AI](https://ai.manapick.app/): AIツールと目的別の使い方を選ぶ。`,
    `- [manapick license](https://license.manapick.app/): 資格の要件と学習範囲を確認する。`,
    `- [manapick company](https://company.manapick.app/): 企業を物語と数字で読む。`,
    `- [manapick politics](https://politics.manapick.app/): 政治と法律を易しく学ぶ。職業ページから、関係する法律のページ（保険業法など）へリンクしています。`,
    `- [manapick psych](https://psych.manapick.app/): 有名な心理学の実験や心理効果が、今も正しいかを論文で確かめる。`,
    "",
    "## Optional",
    `- [manapi商店](${absoluteUrl("/shop/")}): 学び直し・面接・仕事準備の道具。PRは編集判断と分離。`,
    `- [作成方法・編集方針](${absoluteUrl("/about-method/")})`,
    `- [免責事項](${absoluteUrl("/disclaimer/")})`,
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
