import Link from "next/link";
import { ArrowRight } from "@/components/LucideIcons";
import { PhraseText } from "./PhraseTitle";
import type { QualificationBundle } from "@/lib/qualification-bundles";

/**
 * 資格バンドルの読み順ナビゲーション。
 * 同じ資格の対策ガイド全5件を読み順に並べ、現在地を示す。
 * 既存の関連記事セクション（.related-careers）と同じ様式で出す。
 */
export function QualificationBundleNav({ bundle }: { bundle: QualificationBundle }) {
  return (
    <section className="related-careers bundle-nav" aria-label="同じ資格の対策ガイドの読み順">
      <span className="article-section-number">QUALIFICATION SERIES</span>
      <h2 className="phrase-breaks"><PhraseText text="同じ資格の対策ガイドを、読み順で読む" /></h2>
      <p>この資格の対策ガイドは全{bundle.entries.length}件です。全体像から直前期まで、読み順に並べています。</p>
      <div>
        {bundle.entries.map((entry, index) =>
          entry.current ? (
            <div key={entry.slug} className="bundle-nav-current" aria-current="page">
              <span>
                <strong className="phrase-breaks"><PhraseText text={entry.title} /></strong>
                <small>STEP {index + 1}／{bundle.entries.length}・{entry.label}（いま読んでいるガイド）</small>
              </span>
            </div>
          ) : (
            <Link key={entry.slug} href={entry.href}>
              <span>
                <strong className="phrase-breaks"><PhraseText text={entry.title} /></strong>
                <small>STEP {index + 1}／{bundle.entries.length}・{entry.label}</small>
              </span>
              <ArrowRight aria-hidden="true" />
            </Link>
          ),
        )}
      </div>
    </section>
  );
}
