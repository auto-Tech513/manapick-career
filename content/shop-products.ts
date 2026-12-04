import settings from "./affiliate-settings.json";
export const careerShopPolicy = {
  checkedAt: "2026-12-04",
  associateTag: settings.amazonTag,
  disclosure: "PR：Amazonのアソシエイトとして、manapickは適格販売により収入を得ています。",
  independence: "報酬額、承認状況、EPC、在庫、レビュー数を掲載順に使いません。価格・在庫・配送・仕様は購入前に販売ページとメーカー公式ページで確認してください。",
};

/** Product images are Amazon-served files hot-linked from Amazon's media CDN
 *  (m.media-amazon.com) — never downloaded or re-hosted on this site. Delivery was
 *  switched on 2026-10-30 from the legacy Associates widget (ws-fe.amazon-adsystem.com),
 *  which rendered as blank frames for the site owner and in browser checks, to direct
 *  CDN URLs. Each image ID below was matched to its product from Amazon-indexed sources
 *  and visually verified against the product on 2026-10-30 (BenQ 41fmQI53UNL is from the
 *  amazon.com listing of the same ASIN B0DK59YKRS; Liberty 5 and SanDisk IDs are from
 *  Amazon listings of the same model). Anker PowerConf S500 was removed on 2026-10-30:
 *  Anker Japan's official page states a product recall for units sold 2022-12-29 to
 *  2025-10-21 and its official store lists it sold out.
 *  Four Impress exam books were added on 2026-11-29: each ASIN's title was matched
 *  and its main-image ID read on the live Amazon.co.jp product page in a real
 *  browser that day (ITパスポート 81CysmGxVQL, 基本情報技術者 科目B 81s4EqpkdbL,
 *  宅建士 51tjy4peTcL, FP3級 91bJncAnFCL). For the ITパスポート book the Amazon
 *  display title carries a bonus (特典) suffix; the listing name uses the plain
 *  book title as printed by the publisher, matching the plain-name style of the
 *  other entries.
 *  2026-12-03 expansion: the SanDisk entry's amazonUrl was switched from the
 *  old-model listing (B0C5SC2V95, whose Amazon title itself carries 旧モデル)
 *  to the current-model listing B08HN37XC1 (SDSSDE61-2T00); its main image is
 *  the same 61zuR3UMnWL this entry already displayed, re-confirmed on the
 *  B08HN37XC1 page that day. Two TAC exam books were added the same day: each
 *  ASIN's title was matched and its main-image ID read on the live Amazon.co.jp
 *  product page fetched that day (日商簿記3級 81c4-WogO+L, 日商簿記2級
 *  商業簿記 81-ZL2DgfzL), and each book's official page was confirmed on
 *  TAC出版 (tacpub.jp) by title and ISBN.
 *  Also added on 2026-12-03: the Sanwa Direct study slope stand 200-STN081
 *  (ASIN B0F17DV48L, the 書見台 category's #2 bestseller that day). Its title
 *  was matched and its main-image ID (31cDwxQBZTL, the gallery's first
 *  "large") read on the live Amazon.co.jp product page fetched that day, and
 *  the official product page was confirmed on サンワダイレクト
 *  (direct.sanwa.co.jp) by model number and product name. It replaces the
 *  category #1 viozon stand, which was held because no official maker page
 *  for it could be confirmed.
 *  Also added on 2026-12-04: the Mitsubishi Pencil Kurutoga Advance 0.5mm
 *  in blue (ASIN B06XSBYPT4). Its title was matched and its main-image ID
 *  (41Ccw6PVeSL, the gallery's first "large") read on the live Amazon.co.jp
 *  product page fetched that day via the Mac route, the model (ADVANCE,
 *  M5-559, 0.5mm, list price ¥550 plus tax, six barrel colors) and its
 *  features (W-Speed Engine, lead-break protection, metal clip and knock
 *  cover) were confirmed on Mitsubishi Pencil's official press room
 *  release, and a regular Rakuten Ichiba listing of the same model
 *  (M55591P, school fashion classroom) was confirmed the same day. */
const amazonImage = (imageId: string) =>
  `https://m.media-amazon.com/images/I/${imageId}._SL500_.jpg`;

export type ShopScene = "interview" | "desk" | "focus" | "repeat";

export const careerShopScenes: { key: ShopScene; title: string; lead: string }[] = [
  {
    key: "interview",
    title: "オンライン面接の第一印象",
    lead: "面接官が見ているのは、画質の良し悪しより「明るく、はっきり見えるか」。まず照明と置き場所を整え、それでも足りない部分を道具で補います。",
  },
  {
    key: "desk",
    title: "長く学び、長く働く机まわり",
    lead: "資格の勉強も書類づくりも、勝負は毎日の積み重ね。姿勢・明るさ・手の動きという、長時間作業の摩擦を減らす道具です。",
  },
  {
    key: "focus",
    title: "集中と、データの守り",
    lead: "周囲の音を抑えて教材に集中すること。そして、作った作品や書類を失わないこと。どちらも地味ですが、効き目は大きい領域です。",
  },
  {
    key: "repeat",
    title: "毎日の反復を軽くする",
    lead: "毎日同じ操作を繰り返しているなら、その手数を道具に肩代わりさせる選択肢があります。",
  },
];

export const careerShopProducts = [
  {
    id: "logicool-c920n",
    scene: "interview" as ShopScene,
    image: amazonImage("41lMwAXpAUL"),
    imageAlt: "ロジクール Webカメラ C920n の商品写真",
    imageCredit: "商品画像：Amazon.co.jp（PR）",
    category: "オンライン面接・映像",
    maker: "Logicool",
    name: "ロジクール Webカメラ C920n",
    hook: "ノートPCの内蔵カメラとは、明るさがまるで違う。",
    points: ["フルHD 1080pで顔映りをくっきり", "オートフォーカスで姿勢が動いても追従", "ステレオマイク内蔵で声も拾う"],
    fit: "オンライン面接で、ノートPC内蔵カメラより顔映りを明るくはっきりさせたい人",
    reason: "ロジクール公式でも現行販売が続く、Webカメラの定番です。面接では画質そのものより、顔に光が当たるか、目線の高さが合うかが効きます。先に今のカメラで照明と置き場所を調整し、それでも暗い・ぼやける場合の買い替え候補として整理しました。",
    checks: ["PCのUSBポートとOS対応", "照明とカメラの高さ", "面接で使う会議ツールの画質設定"],
    sourceId: "logicool-c920n-official",
    officialUrl: "https://item.rakuten.co.jp/logicool/c920n/",
    amazonUrl: "https://www.amazon.co.jp/dp/B07QQR6G5N",
  },
  {
    id: "logicool-mx-master-4",
    scene: "desk" as ShopScene,
    image: amazonImage("61BPuOamilL"),
    imageAlt: "Logicool MX Master 4（ワイヤレスマウス）の商品写真",
    imageCredit: "商品画像：Amazon.co.jp（PR）",
    category: "入力・資料整理",
    maker: "Logicool",
    name: "Logicool MX Master 4",
    hook: "長い表も、長い文書も、指先ひとつで駆け抜ける。",
    points: ["MagSpeedホイールで1秒間に1,000行スクロール", "親指エリアの触覚フィードバックで操作を振動で知らせる", "8,000dpiセンサーでガラス面でもトラッキング"],
    fit: "履歴書・職務経歴書の作成、長い求人情報や表計算の確認で、スクロールと定型操作が多い人",
    reason: "MX Master 3Sの後継となる現行フラッグシップ（2025年発売）です。高速スクロール、横スクロール、アプリ別のボタン設定に加え、触覚フィードバックが新しく加わりました。応募書類づくりや情報収集のように、長い文書と表を行き来する作業で操作の手数を減らす候補です。左右対称や小型を好む人には向きません。",
    checks: ["右手用形状と手の大きさ", "Bluetooth / Logi Bolt接続", "設定ソフト（Logi Options+）を使うか"],
    sourceId: "logicool-mx-master-4-official",
    officialUrl: "https://www.logicool.co.jp/ja-jp/shop/p/mx-master-4",
    amazonUrl: "https://www.amazon.co.jp/dp/B0FR8M3WS8",
  },
  {
    id: "flexispot-e7",
    scene: "desk" as ShopScene,
    image: amazonImage("615BO0n3kFS"),
    imageAlt: "FLEXISPOT E7 電動昇降デスク（天板セット）の商品写真",
    imageCredit: "商品画像：Amazon.co.jp（PR）",
    category: "学習環境・姿勢",
    maker: "FLEXISPOT",
    name: "FLEXISPOT E7（天板セット）",
    hook: "座り疲れたら、立って仕切り直す。それが続く理由になる。",
    points: ["電動昇降で座位と立位をワンタッチ切替", "天板付きセットで組み立て後すぐ使える", "勉強・在宅ワーク兼用の作業面を確保"],
    fit: "資格の勉強や学び直しで長時間机に向かう人、座りっぱなしを切り替えたい人",
    reason: "机を替えること自体は学習成果ではありません。一方で電動昇降で座位と立位を切り替えられると、集中が切れたときに姿勢を変えて仕切り直す習慣を作れます。すでに長時間の机作業があり、置き場所と搬入経路を確保できる場合に検討する道具です。掲載ページは天板付きセット（足：白、天板：ホワイト）です。",
    checks: ["天板サイズと部屋の奥行き", "体格に合う昇降範囲", "搬入と組み立て場所"],
    sourceId: "flexispot-e7-official",
    officialUrl: "https://www.flexispot.jp/standing-desk-E7-family",
    amazonUrl: "https://www.amazon.co.jp/dp/B092VWSH47",
  },
  {
    id: "benq-screenbar-halo-2",
    scene: "desk" as ShopScene,
    image: amazonImage("41fmQI53UNL"),
    imageAlt: "BenQ ScreenBar Halo 2（モニター掛けライト）の商品写真",
    imageCredit: "商品画像：Amazon.co.jp（PR）",
    category: "学習環境・明るさ",
    maker: "BenQ",
    name: "BenQ ScreenBar Halo 2",
    hook: "画面は眩しく、手元は暗い。その両方を一度に解く。",
    points: ["非対称配光で画面に映り込まず手元を照らす", "背面のバイアス照明で画面との明暗差をやわらげる", "周囲の明るさに合わせる自動調光センサー"],
    fit: "夜に資格勉強やPC作業をすることが多く、手元の暗さと目の疲れが気になる人",
    reason: "モニター上部に掛けるライトの現行フラッグシップです。デスクライトと違い置き場所を取らず、手元のテキストと画面の両方を見やすい明るさに整えます。明るさは学習の集中を支える土台ですが、まずはいまの部屋の照明と画面の輝度設定を見直してからでも遅くありません。",
    checks: ["モニター上部の厚みとベゼル形状", "USB給電の空きポート", "ワイヤレスリモコンの置き場所"],
    sourceId: "benq-screenbar-halo-2-official",
    officialUrl: "https://www.benq.com/ja-jp/lighting/monitor-light/screenbar-halo-2.html",
    amazonUrl: "https://www.amazon.co.jp/dp/B0DK59YKRS",
  },
  {
    id: "anker-liberty-5",
    scene: "focus" as ShopScene,
    image: amazonImage("51uvODKpE+L"),
    imageAlt: "Anker Soundcore Liberty 5（ワイヤレスイヤホン）の商品写真",
    imageCredit: "商品画像：Amazon.co.jp（PR）",
    category: "集中・移動学習",
    maker: "Anker",
    name: "Anker Soundcore Liberty 5",
    hook: "電車でもカフェでも、開いた時間全部を勉強時間に。",
    points: ["ノイズキャンセリングで周囲の音を抑える", "左右独立の完全ワイヤレスで片耳使用も可能", "充電ケース付きで外出先でも使える"],
    fit: "通勤・移動中に音声教材を聞く人、カフェなど周囲の音がある場所で問題演習に集中したい人",
    reason: "販売終了したSpace A40の後継としてAnker公式が案内する現行モデルです。音声講義や動画教材は、移動時間と相性のよい学習手段です。ただし歩行中や自転車での使用は周囲の音が聞こえにくくなるため、使う場面は座って学ぶ時間に限ってください。",
    checks: ["耳の形に合うイヤーチップ", "使うスマホ・PCとの接続方式", "ノイズキャンセリングを使う場面"],
    sourceId: "anker-soundcore-liberty-5-official",
    officialUrl: "https://www.ankerjapan.com/products/a3957",
    amazonUrl: "https://www.amazon.co.jp/dp/B0DRVB48LJ",
  },
  {
    id: "sandisk-extreme-portable-ssd",
    scene: "focus" as ShopScene,
    image: amazonImage("61zuR3UMnWL"),
    imageAlt: "SanDisk Extreme Portable SSD（2TB）の商品写真",
    imageCredit: "商品画像：Amazon.co.jp（PR）",
    category: "作品・バックアップ",
    maker: "SanDisk",
    name: "SanDisk Extreme Portable SSD 2TB",
    hook: "作品も書類も、「作る」と同じくらい「失わない」が大事。",
    points: ["2TBの大容量で作品データをまとめて保管", "ポケットサイズで持ち運びやすい携帯型", "USB接続でPCへすぐつながる"],
    fit: "ポートフォリオ、応募書類、学習データをPC本体とは別の場所にも保管したい人",
    reason: "制作物や応募書類は、作ることと同じくらい失わないことが重要です。2TBの携帯型SSDで、作品データの持ち運びと保管をまとめられます。ただし、これ1台を唯一の保存先にはせず、クラウドや別媒体との二重化を前提に選んでください。",
    checks: ["必要容量（2TBで足りるか）", "PC側のUSB仕様", "別のバックアップ先"],
    sourceId: "sandisk-extreme-official",
    officialUrl: "https://www.sandisk.com/ja-jp/products/ssd/external-ssd/portable-ssd-sandisk-extreme-usb-3-2?sku=61-200-25",
    amazonUrl: "https://www.amazon.co.jp/dp/B08HN37XC1",
  },
  {
    id: "elgato-stream-deck-neo",
    scene: "repeat" as ShopScene,
    image: amazonImage("61lMOu6N8lL"),
    imageAlt: "Elgato Stream Deck Neo（カスタマイズ可能なキー8個のコントローラー）の商品写真",
    imageCredit: "商品画像：Amazon.co.jp（PR）",
    category: "作業の反復操作",
    maker: "Elgato",
    name: "Elgato Stream Deck Neo",
    hook: "毎日押すその操作、1ボタンにまとめませんか。",
    points: ["カスタマイズ可能な8キーに定型操作を集約", "2つのインフォバーキーでタイマー等を表示", "アプリ起動やフォルダ開封をワンタッチ化"],
    fit: "説明会の申込確認、学習タイマー、資料フォルダ、よく使う検索など、毎日同じ操作を繰り返す人",
    reason: "カスタマイズ可能な8個のキーと2つのインフォバーキーに、アプリ起動や定型操作をまとめられます。仕事そのものを学ぶ道具ではないため、反復操作に時間を取られていると感じる場合に限って検討する周辺機器として位置づけます。",
    checks: ["毎日繰り返す操作があるか", "使うアプリが連携するか", "通常のショートカットで足りないか"],
    sourceId: "elgato-stream-deck-neo-official",
    officialUrl: "https://www.elgato.com/jp/ja/p/stream-deck-neo",
    amazonUrl: "https://www.amazon.co.jp/dp/B0CWL3V6R8",
  },
  {
    id: "impress-it-passport-past-questions",
    scene: "desk" as ShopScene,
    image: amazonImage("81CysmGxVQL"),
    imageAlt: "かんたん合格ITパスポート過去問題集 令和8年度秋期 の商品写真",
    imageCredit: "商品画像：Amazon.co.jp（PR）",
    category: "資格対策・書籍",
    maker: "インプレス",
    name: "かんたん合格ITパスポート過去問題集 令和8年度秋期",
    hook: "解いて、解説で深める。過去問中心で仕上げる一冊。",
    points: ["最新の過去問7回分に模擬問題3回分を収録", "誤答の選択肢まで解説し、難しい問題は動画解説付き", "シラバスVer.6.5に対応した予想問題と要点整理"],
    fit: "ITパスポートの受験時期が決まり、教科書の学習から過去問中心の仕上げに移りたい人",
    reason: "「かんたん合格」シリーズの令和8年度秋期版（間久保恭子 著）です。過去問7回分に加えて模擬問題3回分と分野別のよく出る問題があり、正答だけでなく誤答の選択肢についても解説が載っています。購入者特典として単語帳＆過去問アプリと全文電子版（PDF）が使えます。基礎のインプットが一通り進み、問題演習の量で仕上げたい段階の人向けに整理しました。",
    checks: ["受験する年度・期と版の対応", "シラバスのバージョン", "特典アプリ・電子版の利用条件"],
    sourceId: "impress-it-passport-past-questions-official",
    officialUrl: "https://book.impress.co.jp/books/1125101177",
    amazonUrl: "https://www.amazon.co.jp/dp/4295024503",
  },
  {
    id: "impress-fe-subject-b-practice",
    scene: "desk" as ShopScene,
    image: amazonImage("81s4EqpkdbL"),
    imageAlt: "徹底攻略 基本情報技術者 科目Bの実践対策 第2版 の商品写真",
    imageCredit: "商品画像：Amazon.co.jp（PR）",
    category: "資格対策・書籍",
    maker: "インプレス",
    name: "徹底攻略 基本情報技術者 科目Bの実践対策 第2版",
    hook: "科目Bは読み解く力の勝負。擬似言語の実践に絞る。",
    points: ["プログラミングの基本からプログラムの解読・変更まで段階構成", "データ構造とアルゴリズム、情報セキュリティも章立てで収録", "仕上げに予想問題2回分"],
    fit: "基本情報技術者の科目Aの学習が進み、科目Bの擬似言語問題に集中して取り組みたい人",
    reason: "基本情報技術者試験の科目Bに対策を絞った実践書の第2版です。プログラミングの基本とプログラム構造、変数の役割の見抜き方やプログラムの解読・変更、データ構造とアルゴリズム、情報セキュリティまでを、章ごとの問題演習とともに学びます。最後に予想問題2回分で仕上げる構成で、科目Bだけが伸び悩んでいる人の弱点補強に向きます。",
    checks: ["受験年度と試験制度（科目A・科目B）の対応", "科目Aの学習の進み具合", "擬似言語の記述形式に慣れているか"],
    sourceId: "impress-fe-subject-b-practice-official",
    officialUrl: "https://book.impress.co.jp/books/1125101176",
    amazonUrl: "https://www.amazon.co.jp/dp/4295024481",
  },
  {
    id: "impress-takken-basic-text-2027",
    scene: "desk" as ShopScene,
    image: amazonImage("51tjy4peTcL"),
    imageAlt: "2027年版 合格しようぜ！宅建士 基本テキスト 動画&音声講義付き の商品写真",
    imageCredit: "商品画像：Amazon.co.jp（PR）",
    category: "資格対策・書籍",
    maker: "インプレス",
    name: "2027年版 合格しようぜ！宅建士 基本テキスト 動画&音声講義付き",
    hook: "読むだけじゃ続かない。動画と音声で学びきる基本書。",
    points: ["宅建業法から権利関係まで全出題分野を1冊に収録", "動画講義と音声講義の読者特典付き", "全文電子版（PDF）とWeb単語帳も特典で提供"],
    fit: "2027年の宅建士試験に向けて、テキスト学習とスキマ時間の音声学習を組み合わせたい人",
    reason: "宅建ダイナマイト合格スクールの2027年版基本テキストです。宅建業法、法令上の制限、権利関係、地価公示・不動産鑑定評価・税、免除項目と、全出題分野を1冊で学べます。読者特典として動画講義・音声講義、全文電子版（PDF）、Web単語帳があり、机での学習と移動中の聞き流しを同じ教材でそろえられます。特典の提供予定期間は発売から1年間と案内されているため、受験する年の版を選んでください。",
    checks: ["受験する年（2027年版が対象年か）", "特典の提供期間と会員登録の要否", "問題演習用の問題集を別に用意するか"],
    sourceId: "impress-takken-basic-text-official",
    officialUrl: "https://book.impress.co.jp/books/1126101061",
    amazonUrl: "https://www.amazon.co.jp/dp/4295025887",
  },
  {
    id: "impress-fp3-one-week",
    scene: "desk" as ShopScene,
    image: amazonImage("91bJncAnFCL"),
    imageAlt: "1週間でFP3級に合格できるテキスト＆問題集 2026-2027年版 の商品写真",
    imageCredit: "商品画像：Amazon.co.jp（PR）",
    category: "資格対策・書籍",
    maker: "インプレス",
    name: "1週間でFP3級に合格できるテキスト＆問題集 2026-2027年版",
    hook: "対話形式で読み進める、短期集中のFP3級対策。",
    points: ["Day 1〜7で6分野を学び、最終日にワークアウト問題", "先生と生徒の対話形式で、数学の基礎から解説", "単語帳／問題集Webアプリと予想問題PDFの特典付き"],
    fit: "FP3級の受験を決め、短期間で全体像をつかんで問題演習まで進めたい人",
    reason: "とりい書房 FP研究会による、テキストと問題集が1冊になったFP3級対策書です。ライフプランニング、リスク管理、金融資産運用、タックスプランニング、不動産、相続・事業承継の6分野をDay 1〜6で学び、Day 7のワークアウト問題で確認する構成で、解説は先生と生徒の対話形式です。計算の基礎は算数レベルから説明され、CBT方式の試験に関するコラムもあります。特典として単語帳／問題集Webアプリ、全文電子版、予想問題PDFが用意されています（提供予定期間は発売から1年間）。",
    checks: ["受検方式（CBT／ペーパー）と試験日程", "特典の提供期間と会員登録の要否", "苦手分野を補う追加教材が要るか"],
    sourceId: "impress-fp3-one-week-official",
    officialUrl: "https://book.impress.co.jp/books/1125101164",
    amazonUrl: "https://www.amazon.co.jp/dp/429502435X",
  },
  {
    id: "tac-sukkiri-boki3-2026",
    scene: "desk" as ShopScene,
    image: amazonImage("81c4-WogO+L"),
    imageAlt: "2026年度版 スッキリわかる 日商簿記3級 の商品写真",
    imageCredit: "商品画像：Amazon.co.jp（PR）",
    category: "資格対策・書籍",
    maker: "TAC出版",
    name: "2026年度版 スッキリわかる 日商簿記3級",
    hook: "テキストと問題集が1冊に。読んだらすぐ解く、簿記の入口。",
    points: ["テキストと問題集が一体型で、読んだ直後に問題演習へ進める", "本試験と同形式の模擬試験「チェックテスト」1回分が別冊付き", "仕訳Webアプリと模擬試験プログラム、解き方講義動画の読者特典"],
    fit: "日商簿記3級の受験を決め、テキストと問題集を別々にそろえず1冊で学び始めたい人",
    reason: "「スッキリわかる」シリーズの日商簿記3級対策、2026年度版（滝澤ななみ 著、TAC出版）です。全ページフルカラーで、ストーリー仕立ての説明とイラスト・図表で読み進める構成です。テキスト編を読んだらすぐ問題に取り組む一体型で、別冊の「チェックテスト」1回分と解き方の講義動画が付きます。読者特典としてネット試験1回分の模擬試験プログラムと、スマホで仕訳を反復できる仕訳Webアプリ「受かる！仕訳猛特訓」が使えます。簿記は出題区分が年度ごとに見直されるため、受験する年度に対応した版を選ぶ前提で整理しました。",
    checks: ["受験する年度・期と版の対応（2026年度版）", "受ける方式（ネット試験／統一試験）", "読者特典の利用条件"],
    sourceId: "tac-sukkiri-boki3-2026-official",
    officialUrl: "https://tacpub.jp/list/detail.php?bc=112061",
    amazonUrl: "https://www.amazon.co.jp/dp/4300120617",
  },
  {
    id: "tac-sukkiri-boki2-shogyo-2026",
    scene: "desk" as ShopScene,
    image: amazonImage("81-ZL2DgfzL"),
    imageAlt: "2026年度版 スッキリわかる 日商簿記2級 商業簿記 の商品写真",
    imageCredit: "商品画像：Amazon.co.jp（PR）",
    category: "資格対策・書籍",
    maker: "TAC出版",
    name: "2026年度版 スッキリわかる 日商簿記2級 商業簿記",
    hook: "3級の次は商業簿記から。基本と応用で段階を踏む。",
    points: ["テキスト＋問題集一体型で、問題は基本と応用に分かれた段階構成", "本試験と同形式の「チェックテスト」1回分が別冊付き、解き方講義動画も付属", "2026年度版は営業外電子記録債権・債務と連結会計の改定を反映"],
    fit: "日商簿記3級の学習を終え、2級の商業簿記をテキストと問題集が一体の1冊で進めたい人",
    reason: "「スッキリわかる」シリーズの日商簿記2級・商業簿記対策、2026年度版（滝澤ななみ 著、TAC出版）です。3級と同じくフルカラーでストーリー仕立ての一体型ですが、2級版は問題が基本と応用に分かれ、段階を踏んで取り組める構成になっています。2025年度版からは営業外電子記録債権・債務と連結会計に加筆修正が入りました。2級は商業簿記と工業簿記の2分野で、本書は商業簿記の1冊です。工業簿記は同シリーズの別冊が必要になる点に注意してください。",
    checks: ["受験する年度・期と版の対応（2026年度版）", "工業簿記は同シリーズの別冊が要ること", "読者特典（仕訳Webアプリ等）の利用条件"],
    sourceId: "tac-sukkiri-boki2-shogyo-2026-official",
    officialUrl: "https://tacpub.jp/list/detail.php?bc=112062",
    amazonUrl: "https://www.amazon.co.jp/dp/4300120625",
  },
  {
    id: "sanwa-direct-200-stn081",
    scene: "desk" as ShopScene,
    image: amazonImage("31cDwxQBZTL"),
    imageAlt: "サンワダイレクト 学習台 200-STN081（ブックスタンド付き傾斜台）の商品写真",
    imageCredit: "商品画像：Amazon.co.jp（PR）",
    category: "学習環境・姿勢",
    maker: "サンワサプライ",
    name: "サンワダイレクト 学習台 200-STN081",
    hook: "参考書とノートを、同じ視線の高さに。",
    points: ["ブックスタンド付きの2層タイプで、教科書やタブレットを見ながら手元でノートがとれる", "天板の角度は6段階に調整でき、姿勢に合わせて傾斜を変えられる", "天板下部にリストレスト付き、使わないときは折りたたんで薄く収納できる"],
    fit: "資格の勉強で、参考書とノートやタブレットを同じ机の上で行き来している人",
    reason: "傾斜台は学習成果そのものではありません。一方で、タブレットや参考書を平らな机に置くと視線が下がって猫背になりやすいところに、ほどよい傾斜とブックスタンドで資料を目の前に立てられると、姿勢と視線の移動は安定します。本製品はサンワダイレクト（サンワサプライ直販）の学習台で、角度は6段階調整、設置面には滑り止めのシリコーンゴムシート付きです。机に置く面積を取る道具なので、置き場所を確保できる場合の候補として整理しました。",
    checks: ["机の奥行きと置き場所", "参考書やタブレットの厚さ（スタンド側の対応）", "使わないときの収納場所"],
    sourceId: "sanwa-direct-200-stn081-official",
    officialUrl: "https://direct.sanwa.co.jp/ItemPage/200-STN081",
    amazonUrl: "https://www.amazon.co.jp/dp/B0F17DV48L",
  },
  {
    id: "mitsubishi-kurutoga-advance",
    scene: "desk" as ShopScene,
    image: amazonImage("41Ccw6PVeSL"),
    imageAlt: "三菱鉛筆 クルトガ アドバンス 0.5mm（ブルー）の商品写真",
    imageCredit: "商品画像：Amazon.co.jp（PR）",
    category: "入力・資料整理",
    maker: "三菱鉛筆",
    name: "三菱鉛筆 クルトガ アドバンス 0.5mm ブルー",
    hook: "書くたびに芯が回るから、文字の濃さが最後まで均一に。",
    points: ["Wスピードエンジン（20歯ギア）で従来の2倍速く芯が回転し、濃さと太さが一定に保てる", "芯折れ防止機構を搭載し、書いている途中の芯折れを防ぐ", "クリップとノックカバーは金属製"],
    fit: "資格の勉強や書類書きでシャープペンを長く使う人、芯折れや文字の濃さのムラが気になる人",
    reason: "三菱鉛筆のクルトガ アドバンス（品名 M5-559）です。書くたびに芯が少しずつ回転する仕組みを高速化したWスピードエンジンで、芯先が均一に摩耗し、文字の濃さと太さが保たれます。芯折れ防止機構も備えています。メーカー発表の本体価格は550円＋消費税、軸色は全6色で、掲載ページはブルーです。毎日使う1本だからこそ、書き心地の摩擦が小さいものを選ぶ候補として整理しました。",
    checks: ["芯径0.5mmが手持ちの替芯と合うか", "軸色（全6色。掲載ページはブルー）", "替芯と替え消しゴムの用意"],
    sourceId: "mitsubishi-kurutoga-advance-official",
    officialUrl: "https://www.mpuni.co.jp/pressroom/20170301-36769.html",
    amazonUrl: "https://www.amazon.co.jp/dp/B06XSBYPT4",
  },
] as const;
