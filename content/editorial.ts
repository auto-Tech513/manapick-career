import { retainObservedNewsUrl } from "@/lib/publication-retention";
import retainedPublicNews from "./retained-public-news.json";
import expandedNewsData from "./news-expanded.json";
import expandedGuideData from "./guides-expanded.json";
import guideClaimData from "./guide-claim-registry.json";
import newsPublicationData from "./news-publication.json";
import { resolveContentCheckDate } from "@/lib/content-check-date.mjs";
import { networkUrl } from "@/lib/network";

export type EditorialSection = {
  id: string;
  heading: string;
  paragraphs: string[];
  points?: string[];
};

export type EditorialStatus = "draft" | "reviewed" | "published";

export type EditorialClaim = {
  claimId: string;
  text: string;
  sourceIds: string[];
  lastCheckedAt: string;
  freshnessDays: number;
  critical: boolean;
};

export type EditorialNetworkLinkReference = {
  siteId: "learning" | "ai" | "license" | "company";
  itemId: string;
  label: string;
  description: string;
};

export type EditorialNetworkLink = EditorialNetworkLinkReference & { href: string };

export type EditorialFaqItem = {
  question: string;
  answer: string;
};

export type Guide = {
  slug: string;
  title: string;
  summary: string;
  answer: string;
  category: string;
  readMinutes: number;
  publishedAt: string;
  checkedAt: string;
  author: string;
  editor: string;
  sourceIds: string[];
  relatedCareerSlugs: string[];
  keyPoints: string[];
  sections: EditorialSection[];
  status: "published";
  reviewedAt: string;
  reviewedBy: string;
  verifiedAt: string;
  claims: EditorialClaim[];
  networkLinks?: EditorialNetworkLink[];
  faq?: EditorialFaqItem[];
};

export type NewsItem = {
  slug: string;
  title: string;
  summary: string;
  answer: string;
  kind: "雇用統計" | "賃金・労働時間" | "人材育成" | "デジタル人材" | "採用動向" | "働き方" | "AI・DX" | "新卒採用" | "キャリア形成";
  publishedAt: string;
  checkedAt: string;
  author: string;
  editor: string;
  sourceIds: string[];
  relatedCareerSlugs: string[];
  keyPoints: string[];
  sections: EditorialSection[];
  status: "published";
  createdAt: string;
  sourcePublishedAt: string;
  primarySourceId: string;
  reviewedAt: string;
  reviewedBy: string;
  verifiedAt: string;
  reviewEvidence: string;
  claims: EditorialClaim[];
  networkLinks: EditorialNetworkLink[];
};

const author = "manapick career編集部";
const editor = "manapick編集責任者";
/** 2026-12-30: 誰が確かめたかの記録が残っていない初期の記事 */
const editorialRecord = "manapick編集部（確認者の記録なし）";
const publicationCheckDate = resolveContentCheckDate(process.env.CONTENT_CHECK_DATE);

type NewsPublicationRecord = {
  slug: string;
  createdAt: string;
  status: EditorialStatus;
  primarySourceId: string;
  sourcePublishedAt: string;
  publishedAt: string | null;
  reviewedAt: string | null;
  reviewedBy: string | null;
  verifiedAt: string | null;
  reviewEvidence: string | null;
  contentSha256?: string | null;
};

type NewsContent = Omit<NewsItem,
  "status" | "createdAt" | "sourcePublishedAt" | "primarySourceId" | "reviewedAt" | "reviewedBy" |
  "verifiedAt" | "reviewEvidence" | "claims" | "networkLinks" | "publishedAt"
> & { publishedAt?: string };

export type NewsReviewItem = Omit<NewsItem,
  "status" | "publishedAt" | "reviewedAt" | "reviewedBy" | "verifiedAt" | "reviewEvidence"
> & {
  status: EditorialStatus;
  publishedAt: string | null;
  reviewedAt: string | null;
  reviewedBy: string | null;
  verifiedAt: string | null;
  reviewEvidence: string | null;
  contentSha256?: string | null;
};

type ExpandedNewsSeed = Omit<NewsContent, "author" | "editor" | "sections"> & {
  publishedAt: string;
  whatHappened: string[];
  howToRead: string[];
  whatNotToConclude: string[];
  nextActions: string[];
  decisionSupport?: string[];
};

type ExpandedGuideSeed = Omit<Guide, "author" | "editor" | "claims" | "networkLinks" | "status" | "publishedAt" | "reviewedAt" | "reviewedBy" | "verifiedAt"> & {
  createdAt: string;
  status: EditorialStatus;
  publishedAt?: string;
  reviewedAt: string | null;
  reviewedBy: string | null;
  verifiedAt: string | null;
  networkLinks: EditorialNetworkLinkReference[];
};

type GuideClaimRecord = { guideSlug: string; claims: EditorialClaim[] };

const guideClaims = new Map((guideClaimData as GuideClaimRecord[]).map((record) => [record.guideSlug, record.claims]));
function claimsForGuide(slug: string) {
  return guideClaims.get(slug) ?? [];
}

function resolveNetworkLinks(links: EditorialNetworkLinkReference[]): EditorialNetworkLink[] {
  return links.map((link) => ({ ...link, href: networkUrl(link.itemId) }));
}

function newsNetworkLinksBase(item: Pick<NewsContent, "slug" | "kind">): EditorialNetworkLink[] {
  // 介護資格への深い導線は、介護職が関連記事の一つに含まれるだけでは出さない。
  // 試験公告そのものを扱う記事に限定し、ニュース本文の検索意図とリンク先を一致させる。
  if (item.slug === "care-worker-exam-39") return resolveNetworkLinks([
    { siteId: "learning", itemId: "learning:qualification", label: "manapickで資格学習の入口を探す", description: "制度要件を公式ページで確かめたうえで、基礎学習に使える動画を選びます。" },
    { siteId: "ai", itemId: "ai:notebooklm", label: "manapick AIで公式資料を整理する", description: "出典へ戻れる形を保ち、日程・要件・例外を混ぜずに確認します。" },
    { siteId: "license", itemId: "license:kaigo-fukushi", label: "manapick licenseで介護福祉士を確認", description: "受験資格、試験日、手数料は試験実施団体の最新表示と照合します。" },
  ]);
  if (item.kind === "AI・DX" || item.kind === "デジタル人材") return resolveNetworkLinks([
    { siteId: "learning", itemId: "learning:data", label: "manapickでデータ作業を小さく試す", description: "職業名ではなく、表の整理・可視化・説明という作業を動画で確かめます。" },
    { siteId: "ai", itemId: "ai:home", label: "manapick AIで用途と注意点を比較", description: "導入率を人気順位にせず、目的・データ・確認責任に合うAIを調べます。" },
    { siteId: "license", itemId: "license:it-passport", label: "manapick licenseでIT基礎を照合", description: "資格を採用保証にせず、業務と技術を結ぶ基礎用語の範囲を確認します。" },
  ]);
  if (item.kind === "人材育成" || item.kind === "キャリア形成") return resolveNetworkLinks([
    { siteId: "learning", itemId: "learning:qualification", label: "manapickで学び直しの入口を選ぶ", description: "教材の量ではなく、次に試す一つの作業から学習候補を絞ります。" },
    { siteId: "ai", itemId: "ai:notebooklm", label: "manapick AIで一次資料を読み比べる", description: "制度や調査の対象と例外を、出典へ戻れる形で整理します。" },
    { siteId: "license", itemId: "license:home", label: "manapick licenseで公式要件を確認", description: "受験資格・費用・日程を、申込み直前に実施団体の表示と照合します。" },
  ]);
  return resolveNetworkLinks([
    { siteId: "learning", itemId: "learning:office", label: "manapickで仕事の基礎作業を試す", description: "統計の見出しから離れ、文書・表計算・確認の作業を短く試します。" },
    { siteId: "ai", itemId: "ai:notebooklm", label: "manapick AIで調査資料を整理", description: "平均と個人条件を混ぜず、引用箇所と注記へ戻れる形で比較します。" },
    { siteId: "license", itemId: "license:mos", label: "manapick licenseで業務基礎を照合", description: "資格の有無を採用可能性へ置き換えず、表計算・文書作成の学習範囲を確認します。" },
  ]);
}

// 企業情報との接続が本文そのものにある記事に限り、既定の3枠へ company を
// 4枠目として足す（オーナー決定 2026-11-15）。対象は人的資本＝企業開示を
// 扱う記事、春闘＝企業側の賃上げ回答を扱う記事、中小企業白書の記事。
const companySlotSlugs = new Set(["human-investment-panel-2026", "spring-wage-settlement-2026", "sme-whitepaper-latest"]);

function newsNetworkLinks(item: Pick<NewsContent, "slug" | "kind">): EditorialNetworkLink[] {
  const base = newsNetworkLinksBase(item);
  if (!companySlotSlugs.has(item.slug)) return base;
  return [
    ...base,
    ...resolveNetworkLinks([
      { siteId: "company", itemId: "company:home", label: "manapick companyで企業情報を見る", description: "上場企業の業績・開示情報から、業界や企業の実際の姿を確認します。" },
    ]),
  ];
}

function newsClaims(item: Pick<NewsContent, "slug" | "kind" | "keyPoints" | "checkedAt">, primarySourceId: string): EditorialClaim[] {
  const critical = item.kind === "賃金・労働時間" || item.kind === "雇用統計";
  const freshnessDays = critical ? 45 : 120;
  return item.keyPoints.map((text, index) => ({
    claimId: `${item.slug}-claim-${index + 1}`,
    text,
    sourceIds: [primarySourceId],
    lastCheckedAt: item.checkedAt,
    freshnessDays,
    critical,
  }));
}

function claimIsFresh(claim: EditorialClaim) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(claim.lastCheckedAt) || !Number.isInteger(claim.freshnessDays) || claim.freshnessDays <= 0) return false;
  const checkedAt = new Date(`${claim.lastCheckedAt}T00:00:00Z`);
  if (Number.isNaN(checkedAt.valueOf()) || checkedAt > publicationCheckDate) return false;
  const expiresAt = new Date(checkedAt);
  expiresAt.setUTCDate(expiresAt.getUTCDate() + claim.freshnessDays);
  return expiresAt >= publicationCheckDate;
}

function networkLinksArePublishable(links: EditorialNetworkLink[]) {
  if (links.length < 3 || links.length > 4 || new Set(links.map((link) => link.itemId)).size !== links.length) return false;
  const siteIds = new Set<string>(links.map((link) => link.siteId));
  if (!["learning", "ai", "license"].every((siteId) => siteIds.has(siteId))) return false;
  // 4件目は company 枠のみ許可する（オーナー決定 2026-11-15）。既定の3枠は不変。
  if (links.length === 4 && links.filter((link) => link.siteId === "company").length !== 1) return false;
  try {
    return links.every((link) => link.href === networkUrl(link.itemId));
  } catch {
    return false;
  }
}

function buildExpandedNews(seed: ExpandedNewsSeed): NewsContent {
  // 旧publishedAtは記事ごとに意味が揃っていないため公開判断には使わない。
  // サイト公開日と一次資料公表日はnews-publication.jsonで明示し、ここでは本文だけを構築する。
  const {
    publishedAt: legacyDate,
    whatHappened,
    howToRead,
    whatNotToConclude,
    nextActions,
    decisionSupport = [],
    ...content
  } = seed;
  void legacyDate;
  return {
    ...content,
    author,
    editor,
    sections: [
      {
        id: "what-happened",
        heading: "公表内容と対象範囲",
        paragraphs: whatHappened,
      },
      {
        id: "how-to-read",
        heading: "数字・事例を判断材料へ変える読み方",
        paragraphs: howToRead,
      },
      {
        id: "limits",
        heading: "この情報だけでは決められないこと",
        paragraphs: whatNotToConclude,
      },
      {
        id: "next-actions",
        heading: "次に確認する三つの行動",
        paragraphs: nextActions,
      },
      ...(decisionSupport.length > 0 ? [{
        id: "decision-support",
        heading: "自分の条件へ置き換える判断メモ",
        paragraphs: decisionSupport,
      }] : []),
    ],
  };
}

const baseGuides: Guide[] = [
  {
    slug: "how-to-read-career-pages",
    title: "職業選びで最初に見るのは名前じゃない。『毎日の作業』から読む順番",
    summary: "職業名の印象だけで決めず、作業、注意点、入口スキル、出典を順に読み、次に試す行動へつなげる方法です。",
    answer: "最初に見るのは職業名や華やかな将来像ではなく、毎日の作業と成果物です。次に注意点と確認責任を読み、入口スキルを小さく試し、最後に出典と確認日を確かめると、情報を自分の判断材料に変えられます。",
    category: "はじめての方へ",
    readMinutes: 9,
    publishedAt: "2026-07-12",
    checkedAt: "2026-07-12",
    status: "published",
    reviewedAt: "2026-07-12",
    reviewedBy: editorialRecord,
    verifiedAt: "2026-07-12",
    author,
    editor,
    claims: claimsForGuide("how-to-read-career-pages"),
    sourceIds: ["mhlw-jobtag-it-consultant", "ipa-dss-v2-press", "ipa-dss-v2-files"],
    relatedCareerSlugs: ["it-consultant", "data-analyst", "office-administration"],
    keyPoints: ["職業名より、繰り返す作業と成果物を先に見る", "良い面と注意点を同じ重さで読む", "申込みや転職判断の直前に一次情報を再確認する"],
    networkLinks: resolveNetworkLinks([
      { siteId: "learning", itemId: "learning:office", label: "manapickで仕事の基礎作業を動画で確かめる", description: "職業名から離れ、文書・表計算・確認などの入口作業を短い動画で試します。" },
      { siteId: "ai", itemId: "ai:notebooklm", label: "manapick AIで出典に戻れる整理方法を見る", description: "資料を要約する前に、引用元へ戻って確認できるAIの使い方と注意点を確認します。" },
      { siteId: "license", itemId: "license:it-passport", label: "manapick licenseでIT基礎の学習範囲を確認", description: "資格を採用保証にせず、仕事を読むためのIT基礎用語を公式要件から確認します。" },
    ]),
    sections: [
      {
        id: "start-with-tasks",
        heading: "1. 職業名ではなく、繰り返す作業から読む",
        paragraphs: [
          "同じ職業名でも、会社の規模、顧客、担当範囲、使う道具によって一日の仕事は変わります。『データアナリストだから分析だけをする』『Webマーケターだから広告だけを扱う』と決めつけず、何を受け取り、どんな手順で整え、誰へ何を渡す仕事なのかを確認します。職業ページでは、まず仕事内容とタスクを読み、自分が興味を持てる作業と、負担を感じそうな作業を分けてメモしてください。",
          "見るべきなのは、肩書きの魅力ではなく反復する行動です。たとえば『会議で提案する』だけでは実像が分かりません。その前に資料を集める、数字を確認する、関係者へ聞く、修正する、結果を説明する、といった作業があります。華やかに見える一場面だけで選ぶと、日常とのずれが生まれます。作業を三つ以上言い換えられるまで読むことが、最初の確認です。",
        ],
        points: ["入力・作業・成果物の三つに分ける", "誰のための仕事かを確認する", "一日の大半を占める地道な作業も見る"],
      },
      {
        id: "read-cautions",
        heading: "2. 可能性と注意点を、同じ画面で比べる",
        paragraphs: [
          "職業情報は、魅力だけを並べると広告に近づきます。締切の変動、顧客対応、法令や安全の確認、個人情報の扱い、継続学習の負担など、仕事を続ける上で避けにくい条件も判断材料です。注意点が自分に当てはまるからといって不適性だと断定する必要はありません。どの条件なら準備できるか、どこから先は避けたいかを言語化するために使います。",
          "『未経験可』『将来性が高い』『AIに代替されない』のような短い言葉は、条件を省くほど強く見えます。本サイトでは、職業を順位付けせず、採用可能性を保証しません。未経験者向けの募集が存在しても、必要な基礎や選考条件は求人ごとに異なります。断定的な言葉に出会ったら、対象期間、地域、職務範囲、調査母数が書かれているかを確かめましょう。",
        ],
      },
      {
        id: "test-entry-skill",
        heading: "3. 入口スキルは、習得リストではなく試す順番にする",
        paragraphs: [
          "必要スキルを見て、全部を学び終えてから行動しようとすると、範囲が広がり続けます。入口スキルは、最初の小さな成果物を作る順番として使います。表計算なら一つの表を整えてグラフにする、デザインなら一画面を模写して改善理由を書く、営業支援なら問い合わせ内容を分類して回答案を作る、といった完了を確認できる単位へ落とします。",
          "試した結果、楽しかったかだけでなく、どこで迷ったか、どの作業をもう一度やりたいか、説明できない部分は何かを記録します。上達実感は、連続ログインやポイントではなく、以前できなかった作業が自力でできたという証拠から生まれます。学習時間を増やす前に、成果物と振り返りを一組作る方が、次の選択を具体化できます。",
        ],
        points: ["30〜90分で終わる成果物を一つ作る", "できた点と不明点を分けて書く", "次に学ぶ項目は一つだけ選ぶ"],
      },
      {
        id: "check-sources",
        heading: "4. 出典、確認日、書かれていないことを確認する",
        paragraphs: [
          "公的な職業情報、資格の実施団体、製品の公式情報は、主張の根拠を確認する入口です。ただし、一次情報であっても、すべての職場や将来を保証するものではありません。資料が説明している範囲と、本サイトが編集上整理した部分を分けて読みます。年収、費用、資格要件、給付制度、試験日程は変わるため、具体的な申込みや契約の直前に公式ページを再確認してください。",
          "更新日が新しいだけで内容が最新とは限りません。本サイトはビルド日で確認日を自動更新せず、人が実際に本文とリンクを確認した日だけを表示します。古い情報を見つけた場合は訂正窓口へ連絡できます。どの資料にも書かれていない経験談や成功率を、運営者の実体験のように補うことはしません。",
        ],
      },
      {
        id: "thirty-minute-plan",
        heading: "5. 読んだ後の30分を、判断のために使う",
        paragraphs: [
          "最初の10分で気になる職業を三つ選び、仕事内容から共通する作業を一つ探します。次の10分で、その作業を試せる無料の素材や公式ドキュメントを一つ選びます。最後の10分で、今週いつ試すか、何ができれば完了かをメモします。職業を一つに決めることが目的ではなく、比較可能な経験を一つ増やすことが目的です。",
          "迷いが残るのは失敗ではありません。候補を保留する、別の作業を試す、学習をやめるという選択も含めて自分で決められる状態が大切です。読了率や滞在時間を伸ばすために不安を煽ったり、期限のない『今だけ』を表示したりはしません。情報を閉じても判断材料が手元に残る設計を、本サイトの基本にしています。",
        ],
      },
    ],
  },
  {
    slug: "build-a-learning-route-from-tasks",
    title: "何から学べばいいか分からない人へ。仕事の中身から作る学習の順番",
    summary: "広すぎる職業学習を作業単位へ分け、短い試作と振り返りから、自分に必要な学習範囲を決める方法です。",
    answer: "職業全体を一度に学ぼうとせず、興味のある作業を一つ選び、90分以内の試作品を作ります。完成条件と中止条件を先に決め、結果を記録してから、次の一週間に学ぶ一項目だけを選ぶと、惰性や教材の買い過ぎを避けられます。",
    category: "学び方",
    readMinutes: 10,
    publishedAt: "2026-07-12",
    checkedAt: "2026-07-12",
    status: "published",
    reviewedAt: "2026-07-12",
    reviewedBy: editorialRecord,
    verifiedAt: "2026-07-12",
    author,
    editor,
    claims: claimsForGuide("build-a-learning-route-from-tasks"),
    sourceIds: ["ipa-dss-v2-press", "ipa-dss-v2-files", "mhlw-human-development-2026", "ipa-dss-v2-fulltext"],
    relatedCareerSlugs: ["software-engineer", "web-designer", "data-analyst"],
    keyPoints: ["職業ではなく完了を確認できる作業を選ぶ", "開始前に完成条件と中止条件を決める", "教材の量ではなく自力で説明できる変化を記録する"],
    networkLinks: resolveNetworkLinks([
      { siteId: "learning", itemId: "learning:prog", label: "manapickで小さな制作課題を一本だけ選ぶ", description: "動画を見続けず、入力から出力まで一周できる小さな課題を選びます。" },
      { siteId: "ai", itemId: "ai:github-copilot", label: "manapick AIでコード補助の確認責任を知る", description: "生成結果をそのまま使わず、テストと説明を自分で行うための利用条件を確認します。" },
      { siteId: "license", itemId: "license:fe", label: "manapick licenseで基礎知識の範囲を照合", description: "基本情報技術者の公式範囲を、学習項目の抜けを調べる地図として利用します。" },
    ]),
    sections: [
      {
        id: "choose-one-task",
        heading: "1. 職業ではなく、作業を一つ選ぶ",
        paragraphs: [
          "『プログラミングを学ぶ』『マーケティングを身につける』では、範囲が広すぎて終わりが見えません。『CSVを読み込み、三つの集計結果を出す』『商品ページの見出しを三案作り、違いを説明する』のように、開始と終了を確認できる動詞へ変えます。選ぶ基準は流行や報酬ではなく、職業ページを読んで実際に一度やってみたいと思った作業です。",
          "一つに絞るのは適性を判定するためではありません。作業を経験すると、必要な知識、使う道具、分からない言葉が具体的になります。職業名だけを眺めている段階より、比較できる情報が増えます。初回は、仕事として販売できる品質ではなく、手順を最後まで一周することを目標にします。",
        ],
      },
      {
        id: "set-finish-and-stop",
        heading: "2. 完成条件と中止条件を、始める前に決める",
        paragraphs: [
          "完成条件は『一画面が表示できる』『五件を分類して理由を書ける』のように観察できる形にします。同時に、90分を超えたら一度止める、個人情報が必要になったら代替データを使う、有料契約が必要なら比較へ戻る、といった中止条件も決めます。止める基準がないと、費やした時間や購入額を惜しんで続けるサンクコスト効果に引かれやすくなります。",
          "教材の『あと少し』『今だけ』『残席わずか』が判断を急がせる場合は、公式ページで期限と条件を確認し、翌日にも同じ判断をするか考えます。本サイトは、ニアミス表示、ランダム報酬、連続記録の喪失、根拠のない希少性を学習継続に使いません。自分の目的と予算で止められることも、良い学習設計の一部です。",
        ],
        points: ["完成条件は第三者が確認できる言葉にする", "初回は90分以内で一度止める", "有料化・個人情報・公開の境界を先に決める"],
      },
      {
        id: "make-first-output",
        heading: "3. 入力・処理・出力を一度つなげる",
        paragraphs: [
          "最初から質を高めるより、素材を受け取り、道具で処理し、成果物として出す流れを一度つなげます。データ分析なら公開データを一表に整え、問いを一つ立て、グラフと短い説明を作ります。動画編集なら短い素材に不要部分のカット、音量調整、字幕を一度ずつ加えて書き出します。全工程を体験すると、自分が面白いと感じる部分と、準備が必要な部分が見えます。",
          "生成AIを使う場合は、答えを丸ごと作らせるより、目的の整理、複数案、確認項目の洗い出しに限定すると、学んだ内容を自分で説明しやすくなります。出力の根拠、著作権、機密情報、誤りの影響を確認し、元資料へ戻れる形で保存してください。AIを使った速さだけを上達と数えず、誤りを見つけて直せたかも記録します。",
        ],
      },
      {
        id: "review-evidence",
        heading: "4. 上達実感を、外から与えられる点数と分ける",
        paragraphs: [
          "学習サービスのポイント、順位、バッジは行動のきっかけになりますが、それ自体が実務能力の証明になるとは限りません。振り返りでは『見本を見ずに再現できた』『判断理由を三行で説明できた』『前回より確認漏れが一つ減った』のように、自分の作業で確認できる変化を書きます。これは内発的な上達実感を育て、外部の報酬がなくても次の練習を選びやすくします。",
          "うまくいかなかった結果も情報です。原因を、知識不足、道具の操作、素材の品質、時間配分、確認方法に分けます。能力全体の否定へ広げず、次に変えられる一要素へ戻します。失敗回数を煽る表示や、成功寸前に見せるニアミス演出は、判断を歪めるため使いません。",
        ],
      },
      {
        id: "plan-next-week",
        heading: "5. 次の一週間は、一項目だけ深める",
        paragraphs: [
          "初回の成果物から、最も影響が大きかった不足を一つ選びます。平日二回の30分で基礎を学び、週末の60分で同じ成果物を作り直す、といった小さな周期を作ります。学ぶ項目を増やすのは、作り直した結果から次の課題が明確になった後です。複数の講座を同時に始めるより、同じ作業を条件を変えて二度行う方が、理解の差を確認できます。",
          "四週間後に、続ける、範囲を変える、別の職業の作業を試す、いったん止める、の四つから選びます。続けた時間を正当化するためではなく、得た証拠から次を決めます。公的な職業訓練や教育訓練給付を検討する場合は、対象講座、受給要件、申請時期を厚生労働省の公式案内で確認し、広告の説明だけで契約しないでください。",
        ],
      },
    ],
  },
  {
    slug: "how-to-think-about-ai-and-work",
    title: "AIに仕事を奪われる？不安を『作業単位』に分けると答えが見える",
    summary: "代替率の断定から離れ、変化しやすい作業、人が確認する作業、学び直す技能を具体的に分けるガイドです。",
    answer: "AIの影響は職業名だけでは判断できません。情報整理、下書き、分類のように変化しやすい作業と、目的設定、例外判断、安全確認、説明責任のように人が担う確認を分け、利用条件と失敗時の影響まで見て学ぶ範囲を決めます。",
    category: "AI活用",
    readMinutes: 11,
    publishedAt: "2026-07-12",
    checkedAt: "2026-07-12",
    status: "published",
    reviewedAt: "2026-07-12",
    reviewedBy: editorialRecord,
    verifiedAt: "2026-07-12",
    author,
    editor,
    claims: claimsForGuide("how-to-think-about-ai-and-work"),
    sourceIds: ["ipa-dss-v2-press", "ipa-dss-v2-files"],
    relatedCareerSlugs: ["it-consultant", "software-engineer", "web-marketer"],
    keyPoints: ["AIの影響を職業全体の割合で断定しない", "目的設定・例外判断・説明責任を分けて見る", "機密性、検証方法、失敗時の影響を先に決める"],
    networkLinks: resolveNetworkLinks([
      { siteId: "learning", itemId: "learning:ai", label: "manapickでAIを使う前の基礎作業を学ぶ", description: "自動化する前の手順を理解し、変化した作業と残る確認を比較できる動画へ進みます。" },
      { siteId: "ai", itemId: "ai:chatgpt", label: "manapick AIでChatGPTの利用条件を確認", description: "機能だけでなく入力情報、保存、出力検証、公式ドキュメントへの導線を確認します。" },
      { siteId: "license", itemId: "license:g-kentei", label: "manapick licenseでAI基礎の確認範囲を見る", description: "資格を仕事の適性判定に使わず、AIの基礎と注意点を整理する学習目標として確認します。" },
    ]),
    sections: [
      {
        id: "split-into-tasks",
        heading: "1. 一つの職業を、判断できる作業へ分ける",
        paragraphs: [
          "一つの職業には、情報を集める、整理する、案を作る、相手へ説明する、承認を得る、結果を確認する、といった複数の作業があります。生成AIが一部の下書きを速めても、目的や前提が誤っていれば成果は改善しません。『この職業は何％代替される』という一つの数字より、どの入力を使い、誰が結果を検証し、誤りが起きたとき誰に影響するかを作業ごとに確認します。",
          "たとえば採用広報では、求人文の案を作る作業と、実際の労働条件が正しいか確認する作業は別です。データ分析では、コードの候補を作る作業と、集計対象や欠損の扱いを決める作業は別です。自動化できる工程が増えても、前後の判断や説明が残る場合があります。これは雇用の将来を保証する説明ではなく、今学ぶ作業を具体化するための枠組みです。",
        ],
      },
      {
        id: "changing-work",
        heading: "2. 変化しやすい作業と、人が担う確認を分ける",
        paragraphs: [
          "定型的な分類、要約、複数案の下書き、既知の形式への変換は、AIや自動化ツールによって手順が変化しやすい領域です。一方、目的が曖昧な場面で問いを立てる、例外を判断する、利害の異なる相手と合意する、安全性や公平性を確認する、結果を説明して責任を持つ作業は、利用場面に応じた人の関与が必要です。",
          "『人に残る作業』も固定ではありません。技術、制度、組織のルールが変われば分担も変わります。半年ごとに、自分の作業を『AIへ任せる』『AIと共同する』『人が直接行う』『行わなくなった』の四つに棚卸しし、理由と失敗例を記録します。変化を脅威だけで捉えず、確認の質や顧客との対話など、価値が増した作業も見つけます。",
        ],
      },
      {
        id: "risk-before-tool",
        heading: "3. 道具を選ぶ前に、情報と失敗の境界を決める",
        paragraphs: [
          "AIサービスを選ぶ前に、入力してよい情報、保存される範囲、学習利用の設定、出力の権利、組織の承認手順を確認します。顧客情報、未公開の売上、採用候補者の情報、医療や健康に関する情報などを、便利さだけを理由に外部サービスへ送ってはいけません。無料版と有料版でデータの扱いが異なる場合もあるため、利用規約と管理者向け設定を公式ページで確認します。",
          "次に、誤りを見つける方法を決めます。根拠資料との照合、計算の再実行、別の担当者によるレビュー、少数データでの試験など、作業に合う検証を用意します。誤りが公開、請求、採用、健康、安全へ影響する作業は、速さより検証を優先します。『AIがそう答えた』は説明責任の代わりにはなりません。",
        ],
        points: ["入力してよい情報か確認する", "元資料へ戻れる状態を保つ", "失敗時の影響が大きいほど人の確認を増やす"],
      },
      {
        id: "skills-to-learn",
        heading: "4. 操作方法より、評価と説明の技能を積む",
        paragraphs: [
          "画面の操作やプロンプト例は変化が速く、それだけを覚えても別の道具へ移りにくいことがあります。目的を一文で定義する、良い出力の条件を決める、入力データを整える、誤りを分類する、結果を相手へ説明する、といった技能は、道具が変わっても使いやすい基礎です。IPAのデジタルスキル標準も、生成AIの利用だけでなく、事業変革やデータ管理、役割間の連携を含めて人材像を更新しています。",
          "練習では、AIを使わない手順を一度理解した上で、どの工程を補助させるかを選びます。出力が速くなった時間だけでなく、修正にかかった時間、見逃した誤り、相手が理解できたかも記録します。便利さを数値化するときは、良い結果だけを選ばず、失敗例を同じ期間で集めます。",
        ],
      },
      {
        id: "career-action",
        heading: "5. キャリア判断では、予測より更新できる記録を持つ",
        paragraphs: [
          "将来の代替可能性を断定する記事を集め続けても、自分の次の行動が決まるとは限りません。今の仕事から一つの作業を選び、AIを使う前後の手順、時間、誤り、確認方法を記録します。その記録は、学ぶべき技能、職場で相談すべきルール、別の職業にも移せる経験を示します。",
          "不安を煽って講座やツールの購入を急がせる情報には注意してください。本サイトのAI関連リンクは用途を調べる入口であり、利用を保証する順位ではありません。価格、保存条件、機能、利用規約は変更されるため公式ページで確認します。変化に追いつくとは、毎回新しい道具を買うことではなく、目的とリスクに合わせて使うかどうかを判断できることです。",
        ],
      },
    ],
  },
  {
    slug: "how-to-use-556-occupation-directory",
    title: "556もあると余計に迷う。職業名録で候補を絞る5つの確認",
    summary: "500を超える職業名を眺め続けず、分類、別名、仕事内容、注意点、学びの接続へ進む方法です。",
    answer: "職業名録は選択肢の見落としを減らす一覧であり、適職を自動判定するものではありません。15分類から二領域を選び、別名を含めて六候補に絞り、公式の仕事内容を確認します。最後に業務・資格・企業例を整理した詳細解説と小さな作業へ進むと、広さと深さを混同せずに調べられます。",
    category: "職業の探し方",
    readMinutes: 10,
    publishedAt: "2026-07-13",
    checkedAt: "2026-07-13",
    status: "published",
    reviewedAt: "2026-07-13",
    reviewedBy: editorialRecord,
    verifiedAt: "2026-07-13",
    author,
    editor,
    claims: claimsForGuide("how-to-use-556-occupation-directory"),
    sourceIds: ["jilpt-jobtag-description-7-01", "mhlw-jobtag-download-terms"],
    relatedCareerSlugs: ["it-consultant", "web-designer", "office-administration"],
    keyPoints: ["556件は人手執筆記事数ではなくjob tag出典の職業名録収録数", "職業名と別名から仕事内容の一次情報へ進む", "候補を増やした後は小さく試せる作業へ絞る"],
    networkLinks: resolveNetworkLinks([
      { siteId: "learning", itemId: "learning:qualification", label: "manapickで候補職業につながる学びを探す", description: "名録で見つけた候補から、最初に試せる作業と資格学習の入口を動画で確認します。" },
      { siteId: "ai", itemId: "ai:notebooklm", label: "manapick AIで候補ごとの出典メモを整理", description: "複数の職業情報を混同せず、元資料へ戻れる比較メモを作る方法を確認します。" },
      { siteId: "license", itemId: "license:mos", label: "manapick licenseで事務系資格の要件を見る", description: "職業名録の候補と資格要件を混同せず、学習目標として使う範囲を公式情報から確認します。" },
    ]),
    sections: [
      { id: "not-a-diagnosis", heading: "1. 名録は診断ではなく、見落としを減らす地図", paragraphs: ["556職業名録は、JILPTが作成したjob tagの解説系ダウンロードデータver.7.01から、職業名、別名、職業分類、収録番号、概要を検索に使い、仕事内容、就業経路、労働条件、関連資格は名録内で開いて読めるようにしています。配布データの説明であること、出典・版・取得記録・解説更新年を示します。画像、動画、数値プロフィールは使用していません。掲載数が多いからといって、すべての職業を同じ深さで説明できているという意味でもありません。", "一覧の役割は、自分が知っている肩書きだけで検索して候補を狭め過ぎることを防ぐことです。適性、採用可能性、年収、将来性を判定しません。気になる名前を見つけたら、名録内の説明を開き、毎日の作業と条件を確かめます。独自の詳細解説がある仕事では、具体的な業務や成果物、資格の位置づけ、企業の公式な職種例まで読めます。" ] },
      { id: "choose-two", heading: "2. 15分類から二つだけ選ぶ", paragraphs: ["最初から556件を順に読む必要はありません。研究・技術、医療・看護、事務、販売・営業、福祉・介護、製造、建設など15分類から、現在知っている領域を一つ、これまで調べていなかった領域を一つ選びます。一つだけだと既知の選択肢へ戻りやすく、三つ以上だと比較の軸が増え過ぎるため、最初は二つで十分です。", "分類は仕事内容を完全に表すものではありません。情報を整理する、相手へ説明する、安全を確認する作業は複数分類に現れます。分類は入口として使い、候補を見つけた後は、入力、作業、成果物、関わる相手の四点へ分解してください。各分類から三職業ずつ選ぶと、六候補を同じ形式で比較できます。" ], points: ["既知の領域を一つ", "未探索の領域を一つ", "候補は各領域から三つまで"] },
      { id: "names-and-aliases", heading: "3. 別名と肩書きのずれを確認する", paragraphs: ["同じ仕事でも、職場や業界によって呼び方が変わります。名録では公式データに含まれる別名を最大三つ表示し、検索対象にも含めています。反対に、似た名称でも担当する作業が違う場合があります。名称が一致しただけで同じ職業と判断せず、公式説明と実際の求人票の仕事内容を照合します。", "企業独自の肩書きや、新しい技術を含む役割名は、公的な職業名と一対一に対応しないことがあります。以前掲載していた『AI・DX推進担当』も、職業名として曖昧だったため、job tagに実在する『ITコンサルタント』へ修正しました。DXは取り組みを表す場面がありますが、職業名として扱うと担当範囲を誤解しやすいためです。" ] },
      { id: "quality-gate", heading: "4. 公式データと独自解説を区別して読む", paragraphs: ["名録カードには仕事内容の概要があり、ボタンを押すと仕事内容、入職条件、労働条件、関連資格の公式配布データを読めます。これは企業例や個人の適性を新たに確認した独自記事ではありません。career詳細は、職業ごとの独自本文、公式出典、動画・AI・資格、企業例を整理したページとして区別します。定型文で個別URLを量産しません。", "検索エンジン向けのページ数を増やすことより、利用者が名称から正しい一次情報へ進めることを優先します。そのため、556件は単一の検索可能な名録にまとめ、個別URL、サイトマップ、Occupation構造化データは公開中の詳細解説だけに限定しています。名録件数と公開済み詳細件数を別々に表示するのも、この違いを隠さないためです。" ] },
      { id: "small-test", heading: "5. 六候補を、試せる三候補へ変える", paragraphs: ["六候補について、繰り返す作業、成果物、注意点、最初に試せる技能を一行ずつ書きます。名称の印象や人気順位ではなく、共通する作業と異なる責任を比べると、さらに調べたい理由が具体的になります。候補を一つに決める必要はなく、入口案内も最低三候補を理由付きで提示します。", "manapickの動画、manapick AI、manapick licenseへの接続は職業を魅力的に見せる加点ではありません。作業を試す教材、変化している作業を確認するAI情報、要件を公式に確かめる資格情報へ進む導線です。まず30〜90分で完了を判断できる成果物を一つ作り、できた点、迷った点、もう一度取り組みたい点を記録してください。", "職業名や分類は更新される可能性があります。本サイトは版と取込日を表示し、元データの版が変わったときに差分を確認できる生成スクリプトを保存しています。再ビルド日を出典確認日に置き換えません。ファイルの取得・一致確認と、追加本文のAIによる出典照合、過去の編集記録は別々に表示します。名称の誤りや分類のずれを見つけた場合は、訂正窓口から連絡できます。" ] },
    ],
  },
];

const expandedGuideSeeds = expandedGuideData as unknown as ExpandedGuideSeed[];

export const guideReviewQueue = expandedGuideSeeds.map((seed) => ({
  ...seed,
  claims: claimsForGuide(seed.slug),
}));

function isPublishableGuideSeed(seed: (typeof guideReviewQueue)[number]): seed is (typeof guideReviewQueue)[number] & {
  status: "published";
  publishedAt: string;
  reviewedAt: string;
  reviewedBy: string;
  verifiedAt: string;
} {
  return seed.status === "published"
    && Boolean(seed.publishedAt)
    && Boolean(seed.reviewedAt)
    && Boolean(seed.reviewedBy)
    && Boolean(seed.verifiedAt)
    && seed.sourceIds.length > 0
    && seed.claims.length > 0
    && seed.claims.every((claim) => claim.sourceIds.length > 0 && Boolean(claim.lastCheckedAt) && claim.freshnessDays > 0)
    && seed.networkLinks.length === 3;
}

const expandedPublishedGuides = guideReviewQueue.filter(isPublishableGuideSeed).map((seed): Guide => ({
  ...seed,
  status: "published",
  publishedAt: seed.publishedAt,
  reviewedAt: seed.reviewedAt,
  reviewedBy: seed.reviewedBy,
  verifiedAt: seed.verifiedAt,
  author,
  editor,
  networkLinks: resolveNetworkLinks(seed.networkLinks),
}));

// 既存4本は各checkedAt時点で編集責任者が公開前確認済みとして移行した公開ガイド。
// 新規30本は人のレビュー証跡が揃うまでguideReviewQueueに留まり、公開面へ出さない。
export const publishedGuides = [...baseGuides, ...expandedPublishedGuides];
export const guides = publishedGuides;

const newsItemsData: NewsContent[] = [
  {
    slug: "job-openings-may-2026",
    title: "有効求人倍率1.17倍。この数字、転職判断にどう使う？",
    summary: "厚生労働省が公表した2026年5月の一般職業紹介状況を、数字の意味、限界、求職者が確認する順番に分けて解説します。",
    answer: "2026年5月の有効求人倍率（季節調整値）は1.17倍で、前月より0.01ポイント低下しました。ただし全国平均は、希望職種・地域・経験年数ごとの採用しやすさを示しません。景気の結論や転職成功率として使わず、地域と職種の情報を追加で確認する入口にします。",
    kind: "雇用統計",
    publishedAt: "2026-10-29",
    checkedAt: "2026-12-11",
    author,
    editor,
    sourceIds: ["mhlw-job-openings-2026-05"],
    relatedCareerSlugs: ["office-administration", "software-engineer", "registered-salesperson"],
    keyPoints: ["有効求人倍率は1.17倍、前月比0.01ポイント低下", "全国平均を個人の転職成功率へ置き換えない", "職種・地域・求人条件まで分けて確認する"],
    sections: [
      { id: "what-was-published", heading: "公表された数字", paragraphs: ["厚生労働省の一般職業紹介状況によると、2026年5月の有効求人倍率は季節調整値で1.17倍となり、前月から0.01ポイント低下しました。有効求人倍率は、公共職業安定所で扱う有効求人数を有効求職者数で割った指標です。数値が1を上回る状態は、集計上、求職者数より求人数が多いことを示します。", "この発表は全国の雇用状況を見る重要な一次情報ですが、民間求人媒体のすべてを含むものではありません。また、一件の求人が一人の求職者にそのまま対応するわけでもありません。求人の職種、勤務地、雇用形態、必要経験、労働条件が合うかを見なければ、個人の選択には使えません。" ] },
      { id: "do-not-overread", heading: "1.17倍から読み取れないこと", paragraphs: ["倍率が1を超えているから転職しやすい、前月から下がったから転職を待つべきだ、と個人の判断へ直結させるのは早計です。全国平均の中には、人手不足が強い職種と応募が集中する職種、求人が多い地域と少ない地域が混在しています。経験年数や勤務時間などの条件でも、応募できる求人の範囲は変わります。", "一か月の小さな変化だけで長期傾向を断定することもできません。前月比を見るときは、季節調整値か原数値か、過去数か月で同じ方向が続いているか、就業者数や失業率など別の統計と整合するかを確かめます。ニュース見出しの『改善』『悪化』より、元表の定義と期間を優先してください。" ] },
      { id: "how-to-use", heading: "転職を考える人が追加で確認する3項目", paragraphs: ["第一に、希望地域の求人状況を確認します。通勤圏を変えられるか、在宅勤務を含むかで候補数は変わります。第二に、職業名ではなく仕事内容で求人を分けます。同じ『事務』でも、受発注、経理補助、顧客対応、データ管理では必要な経験が異なります。第三に、賃金だけでなく、勤務時間、契約期間、試用期間、教育体制、業務変更の範囲を読みます。", "本サイトの職業ページは、求人件数の順位を示すものではありません。気になる作業を言葉にし、求人票で同じ作業がどのように書かれているかを調べるために使います。『未経験可』と書かれていても、選考や採用を保証する意味ではないため、実際の募集条件へ戻って確認します。" ], points: ["希望地域と通勤条件", "実際に担当する作業", "勤務・契約・教育の条件"] },
      { id: "action-plan", heading: "数字を見た後の行動", paragraphs: ["まず、希望する職業の求人を十件だけ集め、共通して書かれている作業と条件を表にします。次に、自分が既に経験した作業、学べば試せる作業、応募前に確認したい条件へ分類します。求人の多さを眺め続けるより、必要な準備を具体化できます。", "応募や退職を急がせる数字として使わず、候補を調べるきっかけとして使ってください。家計、健康、在職中の規定など個別事情がある場合は、統計だけで決めず、ハローワークや自治体の相談窓口、必要に応じて専門家へ確認します。次回公表時には、単月の上下より複数月の推移を見直します。" ] },
    ],
  },
  {
    slug: "digital-skills-standard-v2-2026",
    title: "デジタルスキル標準ver.2.0公開。AI時代の学び直しで何が変わった？",
    summary: "IPAが2026年4月に公開したデジタルスキル標準ver.2.0の改訂点を、職業選びと学習計画にどう反映するか解説します。",
    answer: "ver.2.0では、AIトランスフォーメーションの進展やデータマネジメントの重要性を踏まえ、DXを進める人材像と連携の考え方が更新されました。特定ツールの操作だけでなく、事業課題、データ、安全性、役割間の協働を一緒に学ぶ必要があります。",
    kind: "デジタル人材",
    publishedAt: "2026-10-29",
    checkedAt: "2026-10-26",
    author,
    editor,
    sourceIds: ["ipa-dss-v2-press", "ipa-dss-v2-files"],
    relatedCareerSlugs: ["it-consultant", "software-engineer", "data-analyst"],
    keyPoints: ["AI活用を事業変革と結び付けて整理", "データマネジメントの役割を強化", "職種を越えた連携を学習計画へ含める"],
    sections: [
      { id: "release", heading: "IPAが公開したver.2.0とは", paragraphs: ["経済産業省と情報処理推進機構（IPA）は2026年4月16日、デジタルスキル標準ver.2.0の公表を発表しました。デジタルスキル標準は、すべてのビジネスパーソン向けのDXリテラシー標準と、DXを推進する人材向けのDX推進スキル標準で構成されます。今回の改訂は、生成AIを含む技術の普及だけでなく、組織が事業や業務を変える際に必要な役割と連携を見直すものです。", "標準は資格や採用条件を一律に定めるものではありません。企業が人材育成を検討し、学ぶ人が必要な役割や技能を整理する共通言語です。ページに並ぶスキルをすべて習得しなければならない、と読むのではなく、自分が担当したい作業と周囲の役割を理解する地図として使います。" ] },
      { id: "changes", heading: "改訂で注目したい三つの変化", paragraphs: ["第一は、AIトランスフォーメーションの進展を踏まえ、AIを単なる効率化ツールではなく事業や組織の変革と結び付けている点です。第二は、データを継続的に整備・管理し、信頼できる形で活用するデータマネジメントの重要性です。第三は、ビジネスアーキテクトやデザイナーなど複数の役割が、課題設定から実装、評価まで協働する視点です。", "AIの操作例だけを学ぶと、目的やデータの品質、現場への導入、安全性の確認が抜ける可能性があります。反対に、技術を使わず概念だけを学んでも、実際の制約を理解しにくくなります。小さな実証を行い、目的、データ、利用者、リスク、評価を一枚に整理する練習が、役割間の橋渡しになります。" ] },
      { id: "for-learners", heading: "学ぶ人は何を変えるか", paragraphs: ["学習計画を『Pythonを学ぶ』『生成AIを使う』だけで終わらせず、誰のどんな課題を変えるのか、使うデータをどう確認するのか、出力を誰が評価するのかを追加します。たとえば問い合わせ分類を試すなら、分類軸を決め、個人情報を除いたデータを用意し、誤分類が業務へ与える影響を確認します。", "成果物には、完成した画面やコードだけでなく、目的、前提、試した方法、失敗例、確認方法、次の改善を添えます。職業選びでは、作る役割だけでなく、課題を定義する、データを管理する、利用者へ説明する役割にも目を向けます。自分がどの接点に関心を持つかが、次に深める技能を選ぶ手掛かりになります。" ], points: ["事業・業務の目的を書く", "データの出所と品質を確認する", "別の役割へ説明できる記録を残す"] },
      { id: "limits", heading: "標準を採用保証や将来予測に使わない", paragraphs: ["デジタルスキル標準に書かれた人材類型と、企業の求人名は必ずしも一致しません。標準を学んだから採用される、特定の役割が将来も安全だ、と保証するものでもありません。実際の求人では、担当範囲、業界知識、経験、勤務条件を確認する必要があります。", "本サイトでは、標準を職業ページの根拠の一つとして使い、職業そのものの点数や将来性順位には使いません。IPAは関連資料を更新する可能性があるため、研修設計や応募書類へ引用するときは、公式ダウンロードページで版番号と公表日を再確認してください。" ] },
    ],
  },
  {
    slug: "manufacturing-midcareer-hiring-2026",
    title: "人材不足のものづくり企業、69.0%が中途採用を強化。その現場を読む",
    summary: "JILPTの2026年調査を基に、人材不足のものづくり企業の対応策と、中途採用を考える人が数字の先に確認すべき条件を整理します。",
    answer: "JILPTの調査で、ものづくり人材が『不足』『やや不足』と答えた3,092社に人手不足への対応方法を尋ねたところ、『中途採用の強化』が69.0%で最も多く、『初任給や賃金等の処遇の引き上げ』は50.5%、『働きやすい職場環境の整備』は36.2%、『人材育成・能力開発の強化』は19.5%でした。対象は製造業11業種の従業員30人以上の企業で、業種や企業規模で差があり、個別企業の採用や待遇を保証しません。",
    kind: "採用動向",
    publishedAt: "2026-10-29",
    checkedAt: "2026-10-26",
    author,
    editor,
    sourceIds: ["jilpt-manufacturing-workforce-2026"],
    relatedCareerSlugs: ["software-engineer", "data-analyst", "office-administration"],
    keyPoints: ["有効回答4,342社のうち人材不足と答えた3,092社への質問", "中途採用の強化69.0%、処遇の引き上げ50.5%", "人材育成・能力開発の強化は19.5%で、教育条件の個別確認が必要"],
    sections: [
      { id: "survey", heading: "調査の対象と主な結果", paragraphs: ["労働政策研究・研修機構（JILPT）が2026年5月27日に公表した『ものづくり産業における人材確保・定着と技能継承に関する調査』は、製造業のうちプラスチック製品、金属製品、機械器具、電子部品、輸送用機械器具など11業種で従業員30人以上の企業2万社を対象とし、4,342社（21.7%）から有効回答を得ました。このうち、ものづくり人材が『不足』『やや不足』と答えた3,092社に人手不足への対応方法を尋ねたところ（複数回答）、『中途採用の強化』が69.0%で最も高く、『初任給や賃金等の処遇の引き上げ』が50.5%、『働きやすい職場環境の整備』が36.2%、『人材育成・能力開発の強化』が19.5%でした。", "複数回答のため、割合を合計して企業の優先順位とみなすことはできません。また、対象は製造業11業種・従業員30人以上の企業のうち人材不足と答えた企業で、製造業全体の平均ではありません。業種、従業員規模、地域、職種によって状況は異なります。『製造業なら未経験で転職しやすい』という意味ではなく、人材不足を感じる企業が採用チャネルや待遇を見直していることを示す資料です。" ] },
      { id: "why-midcareer", heading: "中途採用強化の数字をどう読むか", paragraphs: ["中途採用の強化には、経験者を即戦力として採る場合だけでなく、年齢構成の変化、事業転換、デジタル化、新しい設備への対応など複数の背景が考えられます。調査結果だけから理由を一つに決めず、応募先がどの部署で、どの作業を担う人材を求めているかを求人票と企業情報で確認します。", "特に『DX人材』『データ人材』という広い言葉は、現場改善、システム導入、分析、保守、教育など役割が異なります。製造現場の知識とデジタル技能を組み合わせる求人もあれば、専門的な開発経験を求める求人もあります。職業名より、扱う設備やデータ、成果物、関係部署を読み分けます。" ] },
      { id: "conditions", heading: "賃金だけでなく、育成と職場条件を見る", paragraphs: ["処遇の引き上げで対応する企業が50.5%ある一方、人材育成・能力開発の強化は19.5%でした。この差だけで教育が不足していると断定はできませんが、転職者は入社後の研修、資格取得支援、OJTの担当者、独り立ちまでの期間を個別に確認する必要があります。給与の金額だけでなく、交替勤務、休日、勤務地変更、安全教育、作業環境も合わせて比較します。", "未経験者向けと書かれている場合は、未経験の範囲を確認します。業界経験が不要なのか、職種経験が不要なのか、特定資格が入社後でもよいのかで意味が変わります。面接では『最初の三か月に担当する作業』『評価される成果』『困ったときの相談先』を質問すると、教育体制を具体的に把握できます。" ], points: ["未経験の範囲", "初期研修と安全教育", "交替勤務・勤務地・業務変更の範囲"] },
      { id: "candidate-action", heading: "応募前に作れる経験", paragraphs: ["製造業へ関心がある場合、品質、納期、安全、原価、設備、データのどれに関心があるかを一つ選びます。公開データを表にまとめる、手順書を読みやすく直す、架空の不良原因を分類するなど、機密情報を使わない小さな成果物を作ります。現場経験の代わりにはなりませんが、関心と学習過程を具体的に説明できます。", "調査は市場全体の入口であり、個別求人の推薦ではありません。応募する企業の有価証券報告書、採用ページ、求人票、労働条件通知書など、段階に応じた一次情報へ進みます。待遇や制度の最新情報は企業へ直接確認し、調査結果の数字だけで退職や応募を急がないでください。" ] },
    ],
  },
  {
    slug: "reskilling-support-2026",
    title: "学び直し支援、選ぶ前に知る順番。2026年の公的制度と講座の確認ポイント",
    summary: "経済産業省のリスキリング支援事業と厚生労働省の人材開発情報を基に、対象、費用、転職支援を確認する手順を整理します。",
    answer: "支援制度は『誰でも無料』ではありません。対象者、対象講座、申請時期、自己負担、修了条件、転職支援の範囲が制度ごとに異なります。広告の還元額から選ばず、まず公式の事業ページと講座一覧で条件を確認し、仕事内容から必要な学習だけを選びます。",
    kind: "人材育成",
    publishedAt: "2026-10-30",
    checkedAt: "2026-10-30",
    author,
    editor,
    sourceIds: ["meti-reskilling-careerup-2026", "mhlw-human-development-2026"],
    relatedCareerSlugs: ["software-engineer", "web-marketer", "registered-salesperson"],
    keyPoints: ["公的支援でも対象と条件がある", "給付や補助の確定前に契約を急がない", "職業名ではなく必要な作業から講座を比べる"],
    sections: [
      { id: "current-programs", heading: "2026年に確認できる公的な学び直し支援", paragraphs: ["経済産業省は2026年3月、リスキリングを通じたキャリアアップ支援事業（六次公募）の追加採択結果を公表しました。この事業は、在職者のキャリア相談、リスキリング、転職支援を一体的に行う事業者を支援する枠組みです。採択された事業や講座であっても、受講者が利用できる条件、負担額、支援の流れは同一ではありません。", "厚生労働省にも、教育訓練給付、ハロートレーニング、キャリア形成・リスキリング推進事業など複数の案内があります。雇用保険の加入状況、離職中か在職中か、対象講座、申請時期などで利用可否が変わります。名称が似ていても制度は別なので、公式ページの対象者と手続を一つずつ確認します。" ] },
      { id: "check-order", heading: "講座を比べる前の五つの確認", paragraphs: ["第一に、学びたい職業ではなく、身につけたい作業を一つ書きます。第二に、その作業を小さく無料で試します。第三に、独学では不足する指導や環境を決めます。第四に、公的制度の対象講座か、申請は受講前か、支給条件は何かを公式ページで確認します。第五に、制度を利用できない場合でも払える総額かを確認します。", "『最大○％還元』『実質無料』は、条件を満たした後の金額である場合があります。途中退会、転職の成立、受講期間、出席、課題提出などが関係する可能性があるため、表示の近くにある注記と利用規約を読みます。給付や補助が確定していない段階で、還元後の金額だけを予算にしないでください。" ], points: ["対象者と申請時期", "受講前後の支給条件", "制度を使わない場合の総支払額"] },
      { id: "compare-learning", heading: "講座の比較は、成果物と支援範囲で行う", paragraphs: ["教材の本数や学習時間の長さだけでは、必要な作業を身につけられるか判断できません。課題の内容、講師から受けられるフィードバック、質問の方法、成果物の公開範囲、学習環境の期限を確認します。転職支援がある場合は、求人紹介の有無、面談の回数、地域や職種の範囲、修了後の期間を分けて読みます。", "キャリア相談と職業紹介は役割が異なります。個別求人の推薦やマッチングを受ける場合は、サービス提供者の表示や規約を確認します。本サイトはv1で求人票、応募、履歴書登録、企業との連絡仲介を行いません。講座へのPRリンクがある場合も、編集上の職業比較とは別データで表示し、報酬額を掲載順に使いません。" ] },
      { id: "avoid-pressure", heading: "焦りや損失感で契約しないための止まり方", paragraphs: ["転職への不安が強いときは、残席、締切、割引、受講者の成功例が通常より魅力的に見えることがあります。期限が本当に制度上のものか、次回募集があるか、返金条件は何かを確認し、一度画面を閉じて翌日に再評価します。既に説明会へ時間を使った、申込金を払ったという理由だけで、目的に合わない契約を続けないよう中止条件を決めます。", "良い支援は、利用者が自分で比較し、質問し、断れる情報を提供します。本サイトも、ランダムな特典、ニアミス、偽のカウントダウン、解除で失う連続記録を使いません。まず無料の一次情報と小さな試作を提供し、追加の支援が必要な人だけがPRを含む選択肢を確認できる順番にします。" ] },
      { id: "final-check", heading: "申込み直前のチェックリスト", paragraphs: ["申込先の正式名称、運営会社、問い合わせ先、総額、分割手数料、解約・返金、教材の利用期限、個人情報の利用目的を確認します。公的支援を使う場合は、対象講座番号や指定状況、申請期限、必要書類を制度の公式ページで照合します。口頭説明と規約が異なる場合は、書面で確認できるまで契約を進めません。", "最後に、修了後にできるようになりたい作業を一文で書き、その練習とフィードバックが講座に含まれているかを見直します。資格取得や修了証は学習の記録になりますが、採用を保証しません。費用、無料体験、給付対象は変更されるため、本記事の確認日ではなく、申込み当日の公式表示を優先してください。" ] },
    ],
  },
  {
    slug: "career-break-white-paper-2025",
    title: "キャリアブレイク白書2025：休む・学ぶ・戻るを数字だけで決めない読み方",
    summary: "311人調査を、対象者、期間、心身の変化、経済的不安、復職・転職の違いに注意して読み解きます。",
    answer: "白書では、1か月以上仕事から離れた経験者311人を対象に、休養、学習、心身の変化、復職・転職などを調査しています。肯定的な変化を報告する人が多い一方、経済的不安や将来不安も大きく、休職・離職を一律に勧める根拠にはなりません。対象と限界を確認し、自分の制度・家計・健康条件を別に確かめる必要があります。",
    kind: "人材育成",
    publishedAt: "2026-07-13",
    checkedAt: "2026-07-13",
    author,
    editor,
    sourceIds: ["career-break-whitepaper-2025", "career-break-prtimes-2025"],
    relatedCareerSlugs: ["office-administration", "it-consultant", "web-designer"],
    keyPoints: ["対象は1か月以上仕事から離れた経験者311人", "休養・睡眠73.0%、学習35.0%、リスキリング23.2%", "経済的不安69.5%、将来のキャリア不安68.8%も同時に確認"],
    sections: [
      { id: "scope", heading: "調査対象と、最初に確認したい範囲", paragraphs: ["一般社団法人キャリアブレイク研究所の『キャリアブレイク白書2025』は、1か月以上の休暇・休職・離職によって働くことから離れた経験者を対象に、2025年9月18日から30日までWebアンケートを行い、18〜60歳の311人から回答を得た調査です。白書独自の調査上の対象と、引用されている学術上の定義には差があるため、どの範囲の話かを読み分けます。", "回答者は経験者に限られ、無作為抽出された全国の労働者全体ではありません。白書が示す割合を、日本のすべての労働者の割合や、個人が休職・離職した場合の成功確率へ置き換えることはできません。経験の多様さと確認すべき論点を知る資料として使います。" ] },
      { id: "activities", heading: "期間中にしたこと：休養が最多、学習だけではない", paragraphs: ["複数回答の『期間中にやったこと』では、休養・睡眠が73.0%で最多でした。内省・自己探求51.8%、人間関係の見直し・新しい出会い49.2%、趣味・創作活動49.2%、旅行45.7%と続き、学習は35.0%、リスキリングは23.2%、資格取得は16.4%でした。", "この結果は、キャリアブレイクを講座受講や資格取得だけに結び付ける見方を修正します。回復が必要な時期に学習量を増やすことが適切とは限りません。医療、休職制度、家計、家族の支援など個別条件を先に確認し、学習する場合も短い作業から負担を確かめます。" ] },
      { id: "both-sides", heading: "肯定的な変化と、不安を同じ重さで読む", paragraphs: ["心身の状態について79.7%が改善と回答し、満足度の平均は8.0点、条件付きも含め96.4%が他人に勧めたいと回答しました。一方、悩みでは経済的不安69.5%、将来のキャリア不安68.8%が上位でした。満足度が低い回答には、孤立、収入減、自責感、計画の不足なども記録されています。", "高い満足度だけを見て休職や退職を勧めることも、不安だけを見て立ち止まる選択を否定することもできません。調査は両方の経験を示しています。本人の健康状態に関わる判断は記事で断定せず、医療機関、職場の制度窓口、行政の相談先など適切な専門窓口へ確認します。" ] },
      { id: "after", heading: "その後の進路は一つではない", paragraphs: ["調査では異業種転職35.7%、元の会社への復職21.2%、独立起業19.9%など複数の接続がありました。年収は下がった回答が47.3%、変わらない23.2%、上がった25.7%でした。キャリアブレイクを取れば年収が上がる、転職が成功するという結果ではありません。", "復職、同業種転職、異業種転職、独立では準備が異なります。候補を一つに固定せず、生活費、社会保険、利用できる制度、再接続の時期、試せる作業を表にします。求人件数や成功談だけでなく、労働条件、仕事内容、教育体制を個別に確認します。" ] },
      { id: "use", heading: "自分の判断へ使う四つの質問", paragraphs: ["第一に、今必要なのは回復、役割の見直し、学習、求職準備のどれかを分けます。第二に、離れる前に確認できる制度と家計期間を調べます。第三に、期間中に連絡できる相談先や人との接点を決めます。第四に、復職や転職を含む複数の戻り方を残します。", "白書の平均や分類へ自分を無理に当てはめず、変化した条件を定期的に見直します。本サイトの入口案内は健康、家族、収入などのセンシティブ情報を質問・保存せず、職業適性を保証しません。必要な支援がある場合は、情報サイトだけで完結させず、専門窓口へ進んでください。" ], points: ["今必要な役割を分ける", "制度・家計・相談先を確認する", "復職・転職・保留を含む複数案を持つ"] },
    ],
  },
];

const expandedNewsItems = (expandedNewsData as unknown as ExpandedNewsSeed[]).map(buildExpandedNews);
const newsPublicationRecords = (newsPublicationData as unknown as { records: NewsPublicationRecord[] }).records;
const newsPublicationBySlug = new Map(newsPublicationRecords.map((record) => [record.slug, record]));

export const newsReviewQueue: NewsReviewItem[] = [...newsItemsData, ...expandedNewsItems].map((item) => {
  const { publishedAt: legacyDate, ...content } = item;
  void legacyDate;
  const publication = newsPublicationBySlug.get(item.slug) ?? {
    slug: item.slug,
    createdAt: item.checkedAt,
    status: "draft" as const,
    primarySourceId: "",
    sourcePublishedAt: "",
    publishedAt: null,
    reviewedAt: null,
    reviewedBy: null,
    verifiedAt: null,
    reviewEvidence: null,
    contentSha256: null,
  };
  return {
    ...content,
    ...publication,
    claims: newsClaims(item, publication.primarySourceId),
    networkLinks: newsNetworkLinks(item),
  };
});

function isPublishableNews(item: NewsReviewItem, retainPublishedUrl = false): item is NewsItem {
  const bodyLength = item.sections.flatMap((section) => section.paragraphs).join("").length;
  return item.status === "published"
    && Boolean(item.publishedAt)
    && Boolean(item.reviewedAt)
    && Boolean(item.reviewedBy)
    && Boolean(item.verifiedAt)
    && /^git:[0-9a-f]{7,40}$/i.test(item.reviewEvidence ?? "")
    && /^[0-9a-f]{64}$/i.test(item.contentSha256 ?? "")
    && Boolean(item.sourcePublishedAt)
    && item.sourceIds.includes(item.primarySourceId)
    && bodyLength >= 1000
    && item.claims.length >= 3
    && item.claims.every((claim) => claim.sourceIds.includes(item.primarySourceId) && (claimIsFresh(claim) || retainPublishedUrl))
    && networkLinksArePublishable(item.networkLinks);
}

export function newsNeedsRefresh(item: Pick<NewsItem, "claims">) { return !item.claims.every(claimIsFresh); }

// An age threshold can show an archive warning; it cannot withdraw an observed URL without approval.
export const publishedNews = newsReviewQueue
  .filter((item) => isPublishableNews(item, retainObservedNewsUrl(item, retainedPublicNews.slugs)))
  .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || b.sourcePublishedAt.localeCompare(a.sourcePublishedAt));
export const newsItems = publishedNews;
export const newsModifiedAt = (item: Pick<NewsItem, "publishedAt" | "reviewedAt" | "checkedAt">) =>
  [item.publishedAt, item.reviewedAt, item.checkedAt].sort().at(-1) ?? item.publishedAt;
export const guideBySlug = (slug: string) => guides.find((item) => item.slug === slug);
export const newsBySlug = (slug: string) => publishedNews.find((item) => item.slug === slug);
