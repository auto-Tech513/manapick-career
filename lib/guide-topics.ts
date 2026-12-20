// ガイドのテーマ定義と、ガイドの category からテーマへの変換。
// app/guide/page.tsx にあった定義を内容を変えずに切り出したもの（A-1 線2、2026-12-06）。
// 索引ページ側は従来どおり自身の定義を使い、このモジュールはテーマ別LPと sitemap が使う。
export const guideTopics = [
  { id: "check", label: "はじめの確認", title: "名前だけで決める前に｜仕事内容・条件・出典を先に確認するガイド", description: "名前や印象より先に、仕事内容・条件・出典を確認する" },
  { id: "diff", label: "職業の違い", title: "混同しやすい職業の違いを比べるガイド", description: "混同しやすい職業の組み合わせを、法律と公式出典で比べる" },
  { id: "try", label: "小さく試す", title: "いきなり応募する前に、小さく試す｜作業と成果物で仕事を確かめるガイド", description: "作業と成果物を小さく試し、経験を言葉にする" },
  { id: "learn", label: "学びを組み立てる", title: "何から学ぶ？動画・講座・学習時間の組み立て方ガイド", description: "動画・講座・学習時間を、無理のない順番へ整える" },
  { id: "ai", label: "AIと仕事を見直す", title: "AIで変わる仕事を見直すガイド", description: "変わる作業と人が確認する作業を分けて考える" },
  { id: "qualification", label: "資格・応募へつなぐ", title: "応募の条件、満たしてる？資格と応募の要件を確認するガイド", description: "要件と募集条件を一次情報へ戻って確認する" },
] as const;

export type GuideTopicId = (typeof guideTopics)[number]["id"];

export function topicForCategory(category: string): GuideTopicId {
  if (category === "職業の違い") return "diff";
  if (["AI活用", "AI検証"].includes(category)) return "ai";
  if (["資格と応募", "資格の確認"].includes(category)) return "qualification";
  if (["学び方", "学習ルート", "学習計画", "学習設計", "動画学習", "上達確認", "講座比較"].includes(category)) return "learn";
  if (["職業を試す", "成果物づくり", "経験の棚卸し", "経験の伝え方"].includes(category)) return "try";
  return "check";
}
