/**
 * サイトメニューの項目。並びは6サイト共通の部品（components/NetMenu）：よく使う6つ → 商店など → 折りたたみ。
 * match は「現在地」を判定するパスの先頭（省略時は href）。
 */
export type MenuItem = { href: string; label: string; note?: string; match?: string[] };
export type MenuTile = MenuItem & { icon: string };
export type MenuGroup = { key: string; title: string; icon: string; grid?: boolean; items: MenuItem[] };

export const menuMain: MenuTile[] = [
  { icon: "news", href: "/news/", label: "ニュース" },
  { icon: "guide", href: "/guide/", label: "ガイド" },
  { icon: "list", href: "/all/", label: "職業一覧", match: ["/all/", "/occupation/", "/career/"] },
  { icon: "rank", href: "/ranking/", label: "ランキング" },
  { icon: "compare", href: "/compare/", label: "職業を比べる" },
  { icon: "word", href: "/glossary/", label: "用語集" },
];

export const menuShop: MenuTile[] = [
  { icon: "shop", href: "/shop/", label: "manapi商店" },
  { icon: "premium", href: "/premium/", label: "プレミアム" },
  { icon: "point", href: "/points/", label: "ポイント" },
];

export const menuGroups: MenuGroup[] = [
  {
    key: "category", title: "カテゴリーから探す", icon: "category", grid: true,
    items: [
      { href: "/category/it-ai/", label: "IT・AI" },
      { href: "/category/data/", label: "データ" },
      { href: "/category/creative/", label: "クリエイティブ" },
      { href: "/category/marketing/", label: "マーケ" },
      { href: "/category/office-accounting/", label: "事務・会計" },
      { href: "/category/people-license/", label: "対人・資格" },
    ],
  },
  {
    key: "find", title: "自分に合う仕事を探す", icon: "find",
    items: [
      { href: "/route/", label: "働き方診断・入口案内", note: "3問で候補を探す・16タイプ診断" },
      { href: "/calendar/", label: "就活カレンダー", note: "28卒・29卒は、いつから何をする？" },
      { href: "/skills/", label: "スキルから探す" },
      { href: "/employers/", label: "企業の例から探す" },
    ],
  },
  {
    key: "money", title: "手取り・お金を調べる", icon: "money",
    items: [
      { href: "/tools/net-income/", label: "手取りシミュレーター", note: "年収から手取りの目安を試算" },
      { href: "/tools/bonus-net/", label: "ボーナスの手取り計算", note: "額面と前の月の給料から、引かれる額と手取りが出る" },
      { href: "/tools/childcare-leave/", label: "育休手当の計算", note: "月給と育休の長さから、合計と月ごとの額が出る" },
      { href: "/tools/maternity-pay/", label: "出産手当金の計算", note: "予定日から、産休の日にちともらえる額が分かる" },
      { href: "/tools/sick-pay/", label: "傷病手当金の計算", note: "病気で休んだ日数から、もらえる額が出る" },
      { href: "/tools/retirement-pay/", label: "退職金の手取り計算", note: "退職金と働いた年数から、税金と手取りが出る" },
      { href: "/tools/unemployment/", label: "失業保険の計算", note: "月給と年齢を入れると、1日の額・日数・合計が出る" },
      { href: "/tools/overtime/", label: "残業代の計算", note: "月給と残業時間から、もらえるはずの額が出る" },
      { href: "/tools/paid-leave/", label: "有給休暇の日数", note: "入社日から、次にもらえる日と期限が分かる" },
      { href: "/tools/minimum-wage/", label: "最低賃金チェック", note: "月給や日給を時給に直して、都道府県の最低賃金と比べる" },
      { href: "/tools/school-years/", label: "入学・卒業年の計算", note: "生まれた日から、入学と卒業の年月を西暦と和暦で出す" },
      { href: "/tools/resignation/", label: "退職届・退職願の作成", note: "名前と日付を入れるだけで、印刷できる形になる" },
      { href: "/tools/solo-work/", label: "ひとり仕事の時給", note: "1件の値段から、本当の時給を出す" },
      { href: "/research/", label: "賃金・雇用の資料の読み方" },
    ],
  },
  {
    key: "info", title: "よくある質問・サイト情報", icon: "info", grid: true,
    items: [
      { href: "/faq/", label: "よくある質問" },
      { href: "/contact/", label: "お問い合わせ" },
      { href: "/about-method/", label: "作成方法" },
      { href: "/operator/", label: "運営者" },
    ],
  },
];

const allItems: MenuItem[] = [...menuMain, ...menuShop, ...menuGroups.flatMap((group) => group.items)];

/** パスから現在地の項目を返す（最長一致）。 */
export function currentMenuItem(pathname: string) {
  const path = pathname.endsWith("/") ? pathname : `${pathname}/`;
  let best: MenuItem | undefined;
  let bestLength = -1;
  for (const item of allItems) {
    for (const prefix of item.match ?? [item.href]) {
      if (path.startsWith(prefix) && prefix.length > bestLength) { best = item; bestLength = prefix.length; }
    }
  }
  return best;
}

/** フッターと検索索引で使う一覧（メニューの見た目とは別。区分と説明つき） */
export type FooterItem = { href: string; label: string; description: string; match?: string[] };
export type MenuSection = { no: string; key: string; title: string; items: FooterItem[] };

export const menuTopItems: FooterItem[] = [
  { href: "/shop/", label: "manapi商店", description: "学び直し・面接・仕事準備の道具" },
  { href: "/premium/", label: "プレミアム", description: "購入者ページで読めるデジタル商品（各100円）・ポイント500ptでも交換可" },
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
