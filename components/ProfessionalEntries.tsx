import Link from "next/link";
import "./professional-entries.css";
import income from "@/content/occupation-income.json";
import profiles from "@/content/professional-careers.json";
import { JobArt, artColor } from "@/components/JobArt";
import { PhraseText } from "@/components/PhraseTitle";

/** Occupation-page ids for the four profiled occupations (仕事内容/資格/年収 anchors). */
const occupationIdBySlug: Record<string, string> = {
  "tax-accountant": "91",
  lawyer: "88",
  nurse: "155",
  "childcare-worker": "130",
};

/** 平均年収の目安（厚生労働省の賃金統計を、公式の対応表で職業に結んだ値。職業ページと同じもとの数字）。
 *  統計の分類が職業名と違うときは、どの分類の平均かを必ず名前で書く */
const statByCode = new Map(income.statistics.map((row) => [row.classificationCode, row]));
const codeByRecord = new Map(income.occupations.map((row) => [row.recordNumber, (row as { classificationCode?: string }).classificationCode]));
const incomeOf = (record: string, name: string) => {
  const row = statByCode.get(codeByRecord.get(String(record)) ?? "");
  if (!row) return null;
  return { text: `${(row.annualizedMeanYen / 10000).toFixed(1).replace(/\.0$/, "")}万円`, label: row.classificationName === name ? "平均年収" : `「${row.classificationName}」の平均年収` };
};

/**
 * 「身近な仕事を、具体的に知る」 — occupation cards in the adopted
 * design: a tinted field with a drawing of the tool or scene of the job (JobArt),
 * the name in Mincho, a one-line summary from the profile data, and the
 * 仕事内容 / 資格 / 年収 shortcuts into the occupation page.
 */
export function ProfessionalEntries() {
  return (
    <section className="sec pro-entries" id="professional" aria-labelledby="professional-title">
      <div className="eh">
        <div>
          <span className="code">CA-01 · CLOSE TO YOU</span>
          <h2 id="professional-title" className="phrase-breaks"><PhraseText text="身近な仕事を、具体的に知る" /></h2>
        </div>
        <p className="phrase-breaks"><PhraseText text="実際の働き方・資格・日本企業と公的機関の例・統計の数値を整理しています。" /></p>
      </div>
      <div className="jobs">
        {profiles.items.map((item) => {
          const occupationId = occupationIdBySlug[item.slug];
          return (
            <article className="job" key={item.slug}>
              <div className="job-top" style={{ background: artColor(item.slug) }}>
                <span className="job-tag">{item.categoryLabel}</span>
                <JobArt slug={item.slug} />
              </div>
              <div className="job-bd">
                <h3>
                  <Link href={`/career/${item.slug}/`}>{item.name.split(/(?=ソーシャル)/).map((part) => <span className="job-nm" key={part}>{part}</span>)}</Link>
                </h3>
                {(() => { const pay = incomeOf(item.recordNumber, item.name); return pay ? <div className="job-inc"><span>{pay.label.replace("平均年収", "")}<i>平均年収</i></span><b>{pay.text}</b></div> : null; })()}
                <p>{item.summary.slice(0, item.summary.indexOf("。") + 1)}</p>
                {occupationId ? (
                  <div className="job-lk">
                    <Link href={`/occupation/${occupationId}/#work`}>仕事内容</Link>
                    <Link href={`/occupation/${occupationId}/#qualifications`}>資格</Link>
                    <Link href={`/occupation/${occupationId}/#income`}>年収</Link>
                  </div>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
