/**
 * サイトメニューの区分と項目。説明は各ページの見出し・説明文の言い回しに合わせる。
 * match は「現在地」を判定するパスの先頭（省略時は href）。
 * menuTopItems はドロワー最上部の強調カード（cm-shop）に出す固定2件（指示244）。
 * 区分は「きっかけを見つける」「調べ物をする」の2つ（指示244）。フッターと重複する
 * 会社情報系のページはメニューに置かず、フッター最下段のリンクからたどる。
 */
export type MenuItem = { href: string; label: string; description: string; match?: string[] };
export type MenuSection = { no: string; key: string; title: string; items: MenuItem[] };

export const menuTopItems: MenuItem[] = [
  { href: "/shop/", label: "manapi商店", description: "学び直し・面接・仕事準備の道具" },
  { href: "/premium/", label: "プレミアム", description: "購入者ページで読めるデジタル商品（各500円）・ポイント500ptでも交換可" },
];

export const menuSections: MenuSection[] = [
  {
    no: "01", key: "find", title: "きっかけを見つける",
    items: [
      { href: "/points/", label: "ポイント・スタンプラリー", description: "閲覧・共有でたまるポイントと6サイト共通スタンプの進捗" },
      { href: "/route/", label: "3問で候補を探す入口案内と16タイプ働き方診断", description: "3問の入口案内と16タイプ働き方診断" },
      { href: "/ranking/", label: "人気職業ランキング", description: "job tagのアクセス順と、統計で見る年収など" },
      { href: "/all/", label: "556職業の名録", description: "仕事内容・関連資格・年収の目安を出典つきで", match: ["/all/", "/occupation/", "/career/", "/category/"] },
      { href: "/employers/", label: "企業例のある職業", description: "企業・法人・公的機関の例を公式ページで確認" },
      { href: "/skills/", label: "仕事から見るスキル", description: "6群のスキルから、使う職業を探す" },
      { href: "/compare/", label: "職業を比較", description: "最大3つを仕事内容・資格・AI活用で並べる" },
    ],
  },
  {
    no: "02", key: "read", title: "調べ物をする",
    items: [
      { href: "/glossary/", label: "キャリア用語集", description: "統計・賃金・雇用制度の用語346語" },
      { href: "/guide/", label: "職業ガイド", description: "職業の違いと仕事の読み方を公式出典で確認" },
      { href: "/news/", label: "キャリアニュース", description: "雇用・賃金・制度の一次資料を読み解く" },
      { href: "/research/", label: "その数字、元の資料ではどう書いてある？雇用・賃金の一次資料の読み方", description: "一次資料の示すこと・示さないことを読む" },
      { href: "/tools/net-income/", label: "手取りシミュレーター", description: "年収から手取りの目安を試算する" },
      { href: "/faq/", label: "よくある質問", description: "使い方・出典・数字の読み方" },
    ],
  },
];

const allItems: { href: string; label: string; description: string; match?: string[]; section?: MenuSection }[] = [
  ...menuTopItems.map((item) => ({ ...item })),
  ...menuSections.flatMap((section) => section.items.map((item) => ({ ...item, section }))),
];

/** パスから現在地の項目を返す（最長一致）。 */
export function currentMenuItem(pathname: string) {
  const path = pathname.endsWith("/") ? pathname : `${pathname}/`;
  let best: (typeof allItems)[number] | undefined;
  let bestLength = -1;
  for (const item of allItems) {
    for (const prefix of item.match ?? [item.href]) {
      const hit = prefix === "/" ? path === "/" : path.startsWith(prefix);
      if (hit && prefix.length > bestLength) { best = item; bestLength = prefix.length; }
    }
  }
  return best;
}
