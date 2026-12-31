import type { Metadata } from "next";
import Link from "next/link";

import ShukatsuCalendar from "@/components/ShukatsuCalendar";
import { CHECKED, STEPS } from "@/lib/shukatsu-calendar";
import css from "./calendar.module.css";

const URL = "https://career.manapick.app/calendar/";
const TITLE = "就活カレンダー【28卒・29卒】いつから何をする？ 29卒から選考は3月1日に前倒し";
const DESC = "卒業する年を選ぶと、選考が始まる日と正式な内定の日まで、あと何日かが出ます。2029年3月卒からは政府の新しいガイドラインで、選考は3年生の3月1日から、正式な内定は4年生の7月1日からに変わりました。2年生の冬から4年生の3月まで、時期ごとにすることも一覧にしています。登録なしで使えます。";
const TODAY = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);
const FAQ = [
  { q: "29卒の就活は、いつから始まりますか？", a: "政府のガイドラインでは、面接などの選考は2028年3月1日から、正式な内定は2028年7月1日からです。会社の広報には、時期の決まりがなくなりました。インターンシップや説明会は、それより前から始まります。" },
  { q: "28卒の日程も変わりますか？", a: "変わりません。広報は2027年3月1日、選考は6月1日、正式な内定は10月1日からです。新しいガイドラインは、2028年度に卒業する人（2029年3月卒）から当てはまります。" },
  { q: "この日程より早く内定を出す会社があるのは、なぜですか？", a: "日程は法律ではなく、政府から会社へのお願いだからです。破っても罰はありません。実際に、2026年卒では41.4%の会社が、4年生になる前の2月までに内定を出し始めていました。受けたい会社の採用ページで、日程を1社ずつ確かめるのが確実です。" },
  { q: "内定を出す代わりに就活をやめるよう言われました。", a: "そのような求めは「オワハラ」と呼ばれ、ガイドラインで、してはいけないこととされています。すぐに返事をせず、大学のキャリアセンターか、都道府県の労働局に相談してください。" },
  { q: "卒業したあとでも、新卒として応募できますか？", a: "ガイドラインは、卒業から少なくとも3年以内の人が、新卒の枠に応募できるようにすることを会社に求めています。募集要項の「既卒可」の欄を見てください。" }
];

export const metadata: Metadata = {
  title: { absolute: `${TITLE}｜manapick career` },
  description: DESC,
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESC, url: URL, siteName: "manapick career", locale: "ja_JP", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC }
};

export default function CalendarPage() {
  const data = { "@context": "https://schema.org", "@graph": [
    { "@type": "WebPage", name: TITLE, description: DESC, url: URL, dateModified: CHECKED, inLanguage: "ja" },
    { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "トップ", item: "https://career.manapick.app/" }, { "@type": "ListItem", position: 2, name: "就活カレンダー", item: URL }] }
  ] };
  return (
    <div className={`page-shell ${css.page}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
      <nav className="crumb" aria-label="パンくずリスト"><Link href="/">トップ</Link><span aria-hidden="true">／</span><span aria-current="page">就活カレンダー</span></nav>
      <h1>就活カレンダー いつから何をする？</h1>
      <p className={css.lead}>卒業する年を選ぶと、選考と内定の日まであと何日かと、いまの時期にすることが出ます。29卒からは、選考の始まりが<span style={{ whiteSpace: "nowrap" }}>3か月</span>早くなりました。</p>
      <ShukatsuCalendar built={TODAY} />

      <section>
        <h2>29卒から、何が変わる？</h2>
        <p>2026年12月15日に、内閣官房と文部科学省・厚生労働省・経済産業省が「新卒就職・採用活動ガイドライン」を決めました。2029年3月に卒業する人から、日程が<span style={{ whiteSpace: "nowrap" }}>3か月</span>早くなります。</p>
        <table className={css.rule}>
          <thead><tr><th scope="col" /><th scope="col">28卒まで</th><th scope="col">29卒から</th></tr></thead>
          <tbody>
            <tr><th scope="row">会社の広報</th><td>3年生の<br />3月1日から</td><td>いつでも</td></tr>
            <tr><th scope="row">面接などの選考</th><td>4年生の<br />6月1日から</td><td>3年生の<br />3月1日から</td></tr>
            <tr><th scope="row">正式な内定</th><td>4年生の<br />10月1日から</td><td>4年生の<br />7月1日から</td></tr>
          </tbody>
        </table>
        <p>選考は、春休みなどの長い休みに行うのが望ましいとされました。学期の間に行うときは、土日や平日の夕方、オンラインを使い、授業のじゃまにならないようにします。</p>
      </section>

      <section>
        <h2>時期ごとにすること</h2>
        <ol className={css.steps}>
          {STEPS.map((s) => <li key={s.when}><b>{s.when}</b><div><h3>{s.title}</h3><ul>{s.todo.map((t) => <li key={t}>{t}</li>)}</ul>{s.links ? <p>{s.links.map(([l, h]) => <a key={h} href={h}>{l}</a>)}</p> : null}</div></li>)}
        </ol>
      </section>

      <section>
        <h2>実際は、もっと早く動いている</h2>
        <p>決まりの日より前に内定を出す会社は増えています。2026年卒の学生と会社を調べた「就職白書2026」の数字です。</p>
        <dl className={css.stats}>
          <div><dt>2月までに内定を出し始めた会社</dt><dd>41.4%</dd></div>
          <div><dt>就活にかかった月数の平均</dt><dd>9.13か月</dd></div>
          <div><dt>書類を出した会社の数の平均</dt><dd>12.43社</dd></div>
          <div><dt>もらった内定の数の平均</dt><dd>2.85社</dd></div>
        </dl>
        <p>数字の読み方は<Link href="/news/employment-whitepaper-2026/">就職白書2026の記事</Link>で説明しています。平均なので、目標の数ではありません。</p>
      </section>

      <section>
        <h2>よくある疑問</h2>
        <dl className={css.faq}>{FAQ.map((f) => <div key={f.q}><dt>{f.q}</dt><dd>{f.a}</dd></div>)}</dl>
      </section>

      <p className={css.src}>出典：<a href="https://www.mhlw.go.jp/content/11800000/001780983.pdf" target="_blank" rel="noopener noreferrer">新卒就職・採用活動ガイドライン（令和8年12月15日）</a>、<a href="https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000184189_00002.html" target="_blank" rel="noopener noreferrer">厚生労働省「大学等卒業・修了予定者の就職・採用活動時期について」</a>、<a href="https://www.cas.go.jp/jp/seisaku/shushoku_katsudou_yousei/index.html" target="_blank" rel="noopener noreferrer">内閣官房「就職・採用活動に関する要請」</a>。確認日 {CHECKED.replaceAll("-", "/")}。大学4年で卒業する人の学年で書いています。短大・高専・大学院の人は、卒業する年度に合わせて読んでください。</p>
    </div>
  );
}
