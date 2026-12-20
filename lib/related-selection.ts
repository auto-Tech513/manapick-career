import { guides, publishedNews } from "@/content/editorial";
import { qualificationBundleForSlug } from "@/lib/qualification-bundles";
import { publishedJobs } from "@/content/jobs";
import { researchSelectedNewsSlugs } from "@/content/research-selection";
import professionalProfiles from "@/content/professional-careers.json";
import seoPriority from "@/content/seo-priority-candidates.json";

/**
 * 関連枠（ガイドの関連ガイド／ニュースの関連ニュース／専門職ページの関連ニュース）の選定。
 *
 * T4 内部リンク強化（2026-12-18）：従来は確認日・公開日の新しい順に上位3件が固定され、
 * 古い記事が枠に入らず被リンク数が偏っていた。ここでは被リンク数（そのページへ
 * リンクしているページ数）を内容データから機械的に数え、被リンクの少ない候補を
 * 優先する割り当てを全ページ分まとめて計算する。
 *
 * 数え方（基礎数）：関連枠以外のリンク元を数える。
 * - ガイド：一覧（/guide/）から全ガイドへ1、トピックLPから所属ガイドへ1、
 *   資格バンドルナビからバンドル内の他メンバーへ1。
 * - ニュース：一覧（/news/）から全件へ1、トピックLPから所属記事へ1、
 *   旧形式の職業ページの関連ニュース枠（現行の選定規則＝データ室選定の優先順位を
 *   そのまま再現）から選ばれた記事へ1。
 *
 * 割り当て：基礎数から始め、ページを slug 昇順に処理する貪欲法で決める。
 * 各ページの関連枠に選ばれた候補は、その場で被リンク数を +1 する。
 * 並びは（被リンク数 昇順、SEO優先候補リスト掲載を先に、確認日／公開日 降順、slug 昇順）。
 * SEO優先候補リスト（content/seo-priority-candidates.json）は、Search Console で
 * 「検出−未登録」「クロール済み−未登録」だったページの一覧（指示228の材料）で、
 * 被リンク数の同点の内側でのみ効かせる（基本の順序は変えない）。
 *
 * 計算はモジュール読み込み時に1回だけ行い、決定的（日時や乱数は使わない）。
 */

type Guide = (typeof guides)[number];
type NewsItem = (typeof publishedNews)[number];

const bySlugAsc = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

const guidePriority = new Set<string>(seoPriority.guides);
const newsPriority = new Set<string>(seoPriority.news);

/* ---------- ガイド ---------- */

function guideBaseCounts(): Map<string, number> {
  const counts = new Map<string, number>();
  const add = (slug: string) => counts.set(slug, (counts.get(slug) ?? 0) + 1);
  for (const guide of guides) {
    add(guide.slug); // 一覧から全ガイドへ
    add(guide.slug); // トピックLPから所属ガイドへ（topicForCategory で必ず1つのトピックに属する）
    const bundle = qualificationBundleForSlug(guide.slug);
    if (bundle) {
      for (const entry of bundle.entries) {
        if (entry.slug !== guide.slug) add(entry.slug);
      }
    }
  }
  return counts;
}

function computeRelatedGuides(): Map<string, Guide[]> {
  const counts = guideBaseCounts();
  const guideBySlug = new Map(guides.map((guide) => [guide.slug, guide]));
  const result = new Map<string, Guide[]>();
  const ordered = [...guides].sort((a, b) => bySlugAsc(a.slug, b.slug));
  const byGuideOrder = (a: Guide, b: Guide) => {
    const diff = (counts.get(a.slug) ?? 0) - (counts.get(b.slug) ?? 0);
    if (diff !== 0) return diff;
    const priorityDiff = Number(guidePriority.has(b.slug)) - Number(guidePriority.has(a.slug));
    if (priorityDiff !== 0) return priorityDiff;
    if (a.checkedAt !== b.checkedAt) return a.checkedAt < b.checkedAt ? 1 : -1;
    return bySlugAsc(a.slug, b.slug);
  };
  for (const guide of ordered) {
    const candidates = guides
      .filter((candidate) => candidate.category === guide.category && candidate.slug !== guide.slug)
      .sort(byGuideOrder);
    const chosen = candidates.slice(0, 3);
    for (const item of chosen) counts.set(item.slug, (counts.get(item.slug) ?? 0) + 1);
    result.set(guide.slug, chosen.map((item) => guideBySlug.get(item.slug)!));
  }
  // 補充（指示235）：カテゴリ内の候補だけでは3件に届かないガイドは、他カテゴリの
  // ガイドから同じ並び順で補い、全ガイドに関連枠が3件出るようにする。カテゴリ内で
  // 3件そろったガイドの選定は上の第1パスと完全に同じで、変えない。補充で選ばれた
  // ガイドも被リンク数を +1 し、補充同士の偏りをならす。
  for (const guide of ordered) {
    const chosen = result.get(guide.slug)!;
    if (chosen.length >= 3) continue;
    const chosenSlugs = new Set(chosen.map((item) => item.slug));
    const fallback = guides
      .filter((candidate) => candidate.slug !== guide.slug && !chosenSlugs.has(candidate.slug))
      .sort(byGuideOrder);
    for (const item of fallback.slice(0, 3 - chosen.length)) {
      counts.set(item.slug, (counts.get(item.slug) ?? 0) + 1);
      chosen.push(guideBySlug.get(item.slug)!);
    }
    result.set(guide.slug, chosen);
  }
  return result;
}

const relatedGuidesMap = computeRelatedGuides();

export function relatedGuidesFor(slug: string): Guide[] {
  return relatedGuidesMap.get(slug) ?? [];
}

/* ---------- ニュース ---------- */

function newsBaseCounts(): Map<string, number> {
  const counts = new Map<string, number>();
  const add = (slug: string) => counts.set(slug, (counts.get(slug) ?? 0) + 1);
  for (const item of publishedNews) {
    add(item.slug); // 一覧から全件へ
    add(item.slug); // トピックLPから所属記事へ（newsTopic で必ず1つの分類にまとまる）
  }
  // 旧形式の職業ページの関連ニュース枠を、現行コードと同じ規則で再現する。
  const professionalSlugs = new Set(professionalProfiles.items.map((item) => item.slug));
  const rankOf = (slug: string) => {
    const rank = researchSelectedNewsSlugs.indexOf(slug);
    return rank === -1 ? Number.MAX_SAFE_INTEGER : rank;
  };
  for (const job of publishedJobs) {
    if (professionalSlugs.has(job.slug)) continue;
    const chosen = publishedNews
      .filter((item) => item.relatedCareerSlugs.includes(job.slug))
      .sort((a, b) => rankOf(a.slug) - rankOf(b.slug))
      .slice(0, 3);
    for (const item of chosen) add(item.slug);
  }
  return counts;
}

const newsCounts = newsBaseCounts();

function sortNewsCandidates(candidates: NewsItem[]): NewsItem[] {
  return candidates.sort((a, b) => {
    const diff = (newsCounts.get(a.slug) ?? 0) - (newsCounts.get(b.slug) ?? 0);
    if (diff !== 0) return diff;
    const priorityDiff = Number(newsPriority.has(b.slug)) - Number(newsPriority.has(a.slug));
    if (priorityDiff !== 0) return priorityDiff;
    if (a.publishedAt !== b.publishedAt) return a.publishedAt < b.publishedAt ? 1 : -1;
    return bySlugAsc(a.slug, b.slug);
  });
}

function computeRelatedNews(): Map<string, NewsItem[]> {
  const result = new Map<string, NewsItem[]>();
  const ordered = [...publishedNews].sort((a, b) => bySlugAsc(a.slug, b.slug));
  for (const item of ordered) {
    const sameKind = publishedNews.filter((n) => n.kind === item.kind && n.slug !== item.slug);
    const chosenSlugs = new Set([item.slug, ...sameKind.map((n) => n.slug)]);
    const sharedSource = publishedNews.filter((n) => !chosenSlugs.has(n.slug) && n.sourceIds.some((sourceId) => item.sourceIds.includes(sourceId)));
    sharedSource.forEach((n) => chosenSlugs.add(n.slug));
    const sharedCareer = publishedNews.filter((n) => !chosenSlugs.has(n.slug) && n.relatedCareerSlugs.some((careerSlug) => item.relatedCareerSlugs.includes(careerSlug)));
    const chosen = [...sortNewsCandidates(sameKind), ...sortNewsCandidates(sharedSource), ...sortNewsCandidates(sharedCareer)].slice(0, 3);
    for (const n of chosen) newsCounts.set(n.slug, (newsCounts.get(n.slug) ?? 0) + 1);
    result.set(item.slug, chosen);
  }
  return result;
}

const relatedNewsMap = computeRelatedNews();

export function relatedNewsFor(slug: string): NewsItem[] {
  return relatedNewsMap.get(slug) ?? [];
}

/* ---------- 専門職ページの関連ニュース ---------- */

function computeProfessionalNews(): Map<string, NewsItem[]> {
  const result = new Map<string, NewsItem[]>();
  const ordered = [...professionalProfiles.items].sort((a, b) => bySlugAsc(a.slug, b.slug));
  for (const profile of ordered) {
    const candidates = publishedNews.filter((item) => item.relatedCareerSlugs.includes(profile.slug));
    const chosen = sortNewsCandidates(candidates).slice(0, 3);
    for (const n of chosen) newsCounts.set(n.slug, (newsCounts.get(n.slug) ?? 0) + 1);
    result.set(profile.slug, chosen);
  }
  return result;
}

const professionalNewsMap = computeProfessionalNews();

export function professionalRelatedNewsFor(careerSlug: string): NewsItem[] {
  return professionalNewsMap.get(careerSlug) ?? [];
}
