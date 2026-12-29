import { PopularPages } from "@/components/PopularPages";
import "./home.css";
import { PrOffers } from "@/components/PrOffers";
import { careerCard } from "@/lib/career-card";
import Link from "next/link";
import { ShoppingBag } from "@/components/LucideIcons";
import { categories, publishedJobs } from "@/content/jobs";
import { CareerExplorer } from "@/components/CareerExplorer";
import { AdSlot } from "@/components/AdSlot";
import { CareerBriefing } from "@/components/CareerBriefing";
import { DailyCareerLoop } from "@/components/DailyCareerLoop";
import { EditorialPreview } from "@/components/EditorialPreview";
import { guides, publishedNews } from "@/content/editorial";
import { occupationCatalog, publishedOccupationCatalog } from "@/content/catalog";
import { HomeSearch } from "@/components/HomeSearch";

import { ProfessionalEntries } from "@/components/ProfessionalEntries";
import { TownMap, TownScene } from "@/components/TownMap";
import { TransferCards } from "@/components/TransferCards";
import { PhraseText } from "@/components/PhraseTitle";

const sideNav = [
  { label: "トップ", href: "/", current: true },
  { label: "職業を探す", href: "/all/" },
  { label: "入口案内", href: "/route/" },
  { label: "比較", href: "/compare/" },
  { label: "スキル", href: "/skills/" },
  { label: "ガイド", href: "/guide/" },
  { label: "ニュース", href: "/news/" },
  { label: "データ室", href: "/research/" },
  { label: "人気アクセス", href: "/ranking/" },
  { label: "手取りシミュレーター", href: "/tools/net-income/" },
  { label: "manapi商店", href: "/shop/" },
];

const pins = [
  { mark: "士", label: "税理士・弁護士", href: "/all/?q=税理士", style: { left: "22%", top: "300px" } },
  { mark: "医", label: "看護師・薬剤師", href: "/all/?q=看護師", style: { left: "47%", top: "200px" } },
  { mark: "IT", label: "エンジニア・データ", href: "/all/?q=エンジニア", style: { left: "52%", top: "410px" } },
  { mark: "育", label: "保育士・教員", href: "/all/?q=保育士", style: { left: "13%", top: "500px" }, spHide: true },
  { mark: "創", label: "デザイン・編集", href: "/all/?q=デザイン", style: { left: "64%", top: "300px" }, spHide: true },
];

export default function Home() {
  return (
    <>
      <section className="town-hero">
        <div className="town-txt">
          <div className="town-kick">
            <span className="stn">CA<small>04</small></span>
            職業の仕事内容と、学びの入口を公式情報から。
          </div>
          <h1>
            どんな<mark className="marker">仕事</mark>を<br />
            知りたいですか？
          </h1>
          <p className="town-lead">
            {occupationCatalog.length}職業の名録から、仕事内容・必要な資格・年収の目安まで。地図を歩くように、近い仕事へ寄り道しながら探せます。
          </p>
          <HomeSearch />
          <nav className="town-quick" aria-label="職業情報の探し方">
            <Link className="k" href="/all/">{occupationCatalog.length}職業から探す</Link>
            <Link href="/career/tax-accountant/">税理士</Link>
            <Link href="/career/lawyer/">弁護士</Link>
            <Link href="/career/nurse/">看護師</Link>
            <Link href="/career/childcare-worker/">保育士</Link>
            <Link href="/compare/">仕事を比べる</Link>
            <Link href="/route/#workstyle">働き方から探す</Link>
          </nav>
          {/* rev-1204（オーナー指示 2026-12-04 23:52）：1024px 以下ではヘッダーと右の縦ナビの「manapi商店」が隠れ、メニューとフッターにしか無かった。
              メニューを開かずに見える位置（検索と職業チップの下）に、商店の入口を置く（チップと同じ形・色） */}
          <p className="town-shop"><Link href="/shop/"><ShoppingBag aria-hidden="true" />manapi商店<small>学び直し・面接・資格の本と道具</small></Link></p>
        </div>
        <div className="town-map" aria-label="しごとの街の地図">
          <TownMap />
          <div className="town-pic" style={{ width: "170px", height: "140px", left: "30px", top: "70px", transform: "rotate(-4deg)" }}>
            <TownScene variant="office" />
            <span>税理士の仕事場</span>
          </div>
          <div className="town-pic sp-x" style={{ width: "150px", height: "130px", right: "30px", top: "380px", transform: "rotate(5deg)" }}>
            <TownScene variant="care" />
            <span>保育の現場</span>
          </div>
          <div className="town-pic sp-x" style={{ width: "180px", height: "130px", right: "14px", top: "520px", transform: "rotate(3deg)" }}>
            <TownScene variant="it" />
            <span>ITの現場</span>
          </div>
          {pins.map((pin) => (
            <Link
              key={pin.label}
              className={`town-pin${pin.spHide ? " sp-x" : ""}`}
              style={pin.style as React.CSSProperties}
              href={pin.href}
            >
              <i>{pin.mark}</i>
              {pin.label}
            </Link>
          ))}
        </div>
        <aside className="town-side">
          <ul>
            {sideNav.map((item) => (
              <li key={item.label} className={item.current ? "on" : undefined}>
                <Link href={item.href} aria-current={item.current ? "page" : undefined}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="town-side-box">
            <b>3つの質問</b>
            だけで、
            <br />
            キャリア候補の入口へ。
            <br />
            回答は端末内に<wbr />だけ保存。
          </div>
        </aside>
      </section>

      <div className="town-stats" role="group" aria-label="manapick careerの収録数">
        <div>
          <b>{occupationCatalog.length}<small>職業</small></b>
          <span>職業名録</span>
        </div>
        <div>
          <b>{publishedOccupationCatalog.length}<small>ページ</small></b>
          <span>仕事内容まで読める個別ページ</span>
        </div>
        <div>
          <b>{guides.length}<small>本</small></b>
          <span>職業ガイド</span>
        </div>
        <div>
          <b>{publishedNews.length}<small>本</small></b>
          <span>キャリアニュース</span>
        </div>
      </div>

      {/* rev-1204：数値帯と「身近な仕事を、具体的に知る」の間（間隔・最初の画面・リンクの近さを満たすときだけ残す。lib/ad-guard.ts） */}
      <div className="home-ad"><AdSlot slot="1438236565" fold guard placement="home-after-stats" /></div>
      <ProfessionalEntries />
      <CareerBriefing />
      {/* 追加の手動広告枠（オーナー判断 2026-11-19 14:38：ヘッダー等から外した広告の分を補う）。
          CareerBriefing（7つの入口）と DailyCareerLoop の間。配信されるまで高さを取らず、未配信なら畳む */}
      <div className="home-ad"><AdSlot slot="1438236565" fold placement="home-after-briefing" /></div>
      <DailyCareerLoop latestNews={publishedNews[0]} />

      <section className="sec sec-tight" aria-labelledby="points-intro-title">
        <div className="eh">
          <div>
            <span className="code">POINTS</span>
            <h2 id="points-intro-title" className="phrase-breaks"><PhraseText text="ポイント・スタンプラリー" /></h2>
          </div>
          <p className="phrase-breaks"><PhraseText text="読むだけでポイントがたまります。ためたポイントと、6サイト共通スタンプラリーの進捗は、ポイント画面で確認できます。" /></p>
        </div>
        <div className="steps4">
          <Link className="step4" href="/points/">
            <em>VIEW</em>
            <b>サイトを見ると1日1回 5pt</b>
            <span>連続で見ると節目でボーナス（3日 +10pt／5日 +20pt／10日 +40pt／20日 +80pt／30日 +120pt、30日周期で繰り返し）</span>
          </Link>
          <Link className="step4" href="/points/">
            <em>SHARE</em>
            <b>記事を共有すると1件 5pt</b>
            <span>同じ記事は1回まで。その日の共有が3件目・5件目・10件目でボーナス</span>
          </Link>
          <Link className="step4" href="/points/">
            <em>STAMPS</em>
            <b>スタンプ全30個で 100pt</b>
            <span>6サイトに5個ずつ。全部集めると、最後のスタンプを取得したサイトの残高へ100pt（1回のみ）</span>
          </Link>
          <Link className="step4" href="/points/">
            <em>CHECK</em>
            <b>ポイントと進捗を見る</b>
            <span>残高とスタンプの進捗はポイント画面で確認。ポイントは端末のブラウザに保存され、機種変更のときは書き出し・読み込みで引き継げます</span>
          </Link>
        </div>
      </section>

      <div id="jobs" className="scroll-anchor" />
      <CareerExplorer jobs={publishedJobs.map(careerCard)} categories={categories.map(x => ({ ...x }))} />

      <section className="sec sec-tight" aria-labelledby="entry-title">
        <div className="entry">
          <div className="entry-a">
            <span className="code code-on-dark">CA-04 · ENTRANCE</span>
            <h2 id="entry-title" className="phrase-breaks">
              <PhraseText text="3つの質問だけで、" />
              <br />
              <PhraseText text="キャリア候補の入口へ。" />
            </h2>
            <p>好きなこと・得意なこと・働き方の希望から、最初に読む職業を3つ選びます。</p>
            <Link className="entry-go" href="/route/">
              入口案内を始める →
            </Link>
          </div>
          <div className="entry-b">
            <div className="entry-qn">QUESTION 1 / 3</div>
            <div className="entry-qt">いま気になる方向は？</div>
            <div className="entry-op">
              <Link href="/route/">仕組みや数字</Link>
              <Link href="/route/">表現や届け方</Link>
              <Link href="/route/">人を支える</Link>
            </div>
            <p className="entry-lock">回答は端末内にのみ保存され、外部には送信されません。</p>
          </div>
        </div>
      </section>

      {/* rev-1204：「3つの質問」と「読んで終わらず、次の確認へ」の間（PC は「入口案内を始める」のリンクが近いので guard が外す） */}
      <div className="home-ad"><AdSlot slot="1438236565" fold guard placement="home-before-editorial" /></div>
      <EditorialPreview />

      <div className="home-ad"><AdSlot slot="1438236565" fold placement="home-before-transfer" /></div>

      <section className="sec sec-tight" aria-labelledby="transfer-title">
        <div className="eh">
          <div>
            <span className="code">TRANSFER</span>
            <h2 id="transfer-title" className="phrase-breaks"><PhraseText text="仕事が見えたら、乗り換える。" /></h2>
          </div>
        </div>
        <TransferCards
          labelStyle="top"
          cards={[
            { siteId: "manapick", title: "資格の学び方を動画で", description: "学習動画とロードマップ", href: "https://manapick.app/guide/certification/" },
            { siteId: "ai", title: "仕事で使われるAIを見る", description: "代表的なAIツールの使い方と比較", href: "https://ai.manapick.app/tool/chatgpt/" },
            { siteId: "license", title: "まず取りやすい国家資格から", description: "ITパスポートの要件と学習範囲", href: "https://license.manapick.app/license/it-passport/" },
            { siteId: "company", title: "この仕事がある企業を読む", description: "上場企業のランキングと数字", href: "https://company.manapick.app/ranking/" },
          ]}
        />
      </section>
      <PrOffers pathname="/" />
      <section className="sec sec-tight">
        <PopularPages limit={24} />
      </section>
    </>
  );
}
