import type { Metadata } from "next";
import { PrOffers } from "@/components/PrOffers";
import { PhraseChildren } from "@/components/PhraseChildren";
import Link from "next/link";
import { ArrowRight, BadgeCheck, BarChart3, Blocks, FileText, MessageCircle, Palette, ShieldCheck } from "@/components/LucideIcons";
import { publishedJobs } from "@/content/jobs";
import { PhraseText } from "@/components/PhraseTitle";
import { siteOpenGraph } from "@/lib/site";
import "./skills.css";
import { BreadcrumbJsonLd } from "@/components/BreadcrumbJsonLd";

export const metadata: Metadata = { title: "仕事から見るスキル", description: "職業ページで確認したスキルを、技術、データ、対人、制作、業務運営、安全の6群に整理し、使う職業と場面から探せます。気になるスキルから、関連する職業ページへそのまま進めます。スキルから職業を探すことも、職業ページから必要なスキルを確認することもできます。気になるスキルを選ぶと、そのスキルを使う職業の一覧へ進めます。", alternates: { canonical: "/skills/", types: { "application/rss+xml": "/feed.xml" } }, openGraph: siteOpenGraph("/skills/") };

const groups = [
  { key: "technology", label: "技術・デジタル", description: "道具や仕組みを理解し、作る・設定する", icon: Blocks, words: ["プログラミング", "Git", "HTML", "CSS", "データベース", "IT", "Figma", "編集ソフト", "会計ソフト"] },
  { key: "data", label: "データ・分析", description: "数字や情報を整え、判断材料へ変える", icon: BarChart3, words: ["データ", "SQL", "統計", "可視化", "解析", "表計算", "計測", "在庫", "残高", "簿記"] },
  { key: "communication", label: "対人・伝達", description: "聞く、説明する、調整する、支援する", icon: MessageCircle, words: ["説明", "傾聴", "コミュニ", "メール", "英語", "対人", "援助", "連携", "ファシリ", "商品理解"] },
  { key: "creative", label: "文章・制作", description: "目的と相手に合わせて表現を組み立てる", icon: Palette, words: ["ライティング", "構成", "レイアウト", "色", "文字", "画像", "動画", "音声", "文書", "デザイン"] },
  { key: "operations", label: "業務運営・正確性", description: "期限、手順、記録を守り、仕事を完了させる", icon: FileText, words: ["期限", "正確", "確認", "記録", "管理", "優先", "業務", "ダブル", "証跡", "ファイル"] },
  { key: "safety", label: "安全・法令・倫理", description: "権利、制度、安全、個人情報を確認する", icon: ShieldCheck, words: ["セキュリティ", "著作権", "法務", "法令", "感染", "事故", "医薬品", "介護", "権利", "倫理"] },
] as const;

function SkillCard({ skill, groupLabel }: { skill: string; groupLabel: string }) {
  const jobs = publishedJobs.filter((job) => job.skills.includes(skill));
  return (
    <article className="ce-skill">
      <div className="hd">
        <span className="cat">{groupLabel}</span>
        <span className="cnt"><b className="num">{jobs.length}</b>職業で使う</span>
      </div>
      <h3>{skill}</h3>
      <div className="jobs">
        <span className="k">使う仕事</span>
        {jobs.slice(0, 5).map((job) => (
          <Link key={job.slug} href={`/career/${job.slug}/`}>{job.name}</Link>
        ))}
      </div>
    </article>
  );
}

export default function SkillsPage() {
  const allSkills = [...new Set(publishedJobs.flatMap((job) => job.skills))].sort((a, b) => a.localeCompare(b, "ja"));
  const assigned = new Set<string>();
  const sections = groups.map((group) => {
    const skills = allSkills.filter((skill) => group.words.some((word) => skill.includes(word)));
    skills.forEach((skill) => assigned.add(skill));
    return { ...group, skills };
  });
  const foundation = allSkills.filter((skill) => !assigned.has(skill));
  return <div className="page-shell skills-page"><BreadcrumbJsonLd trail={[{ name: "トップ", path: "/" }, { name: "スキル", path: "/skills/" }]} /><nav className="crumb" aria-label="パンくずリスト"><Link href="/">トップ</Link><span aria-hidden="true">／</span><span aria-current="page">スキル</span></nav><header className="phead"><p className="phead-eyebrow"><span className="stn lg" aria-hidden="true">CA</span> CA-SKILL · スキル</p><h1 className="phrase-breaks"><PhraseText text="スキルを、使う場面で整理する" /></h1><p className="phead-lead phrase-breaks"><PhraseChildren>似た言葉を一列に並べず、仕事で果たす役割ごとにまとめました。点数や優劣ではなく、どの職業のどの作業で使うかを確認できます。</PhraseChildren></p></header>
    <nav className="skill-group-nav" aria-label="スキル分類">{sections.map((section) => <a key={section.key} href={`#${section.key}`}>{section.label}<small>{section.skills.length}</small></a>)}<a href="#foundation">基礎・その他<small>{foundation.length}</small></a></nav>
    {sections.map((section) => { const Icon = section.icon; return <section id={section.key} className="skill-group" key={section.key}><header><span><Icon aria-hidden="true" /></span><div><h2 className="phrase-breaks"><PhraseText text={section.label} /></h2><p>{section.description}</p></div></header><div className="ce-skgrid">{section.skills.map((skill) => <SkillCard key={skill} skill={skill} groupLabel={section.label} />)}</div></section>; })}
    <section id="foundation" className="skill-group"><header><span><BadgeCheck aria-hidden="true" /></span><div><h2 className="phrase-breaks"><PhraseText text="基礎・その他" /></h2><p>複数の仕事を支える、分野固有または横断的な力</p></div></header><div className="ce-skgrid">{foundation.map((skill) => <SkillCard key={skill} skill={skill} groupLabel="基礎・その他" />)}</div></section>
    <section className="skill-learning"><div><span className="eyebrow">次の一歩</span><h2 className="phrase-breaks"><PhraseText text="覚える前に、1つの作業で試す" /></h2><p>ツール名だけを覚えず、仕事の課題を1つ選び、成果物・確認手順・注意点まで一周します。</p></div><Link className="button primary" href="/all/">556職業から使う場面を見る <ArrowRight aria-hidden="true" /></Link></section>
    <PrOffers pathname="/skills/" />
  </div>;
}
