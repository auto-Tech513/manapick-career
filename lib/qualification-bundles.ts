import { guides } from "@/content/editorial";

/**
 * 資格バンドルの読み順ナビゲーション用データ。
 *
 * 資格別対策ガイドは「資格キー + 役割接尾辞」の slug 規則で登録されている
 * （例: boki-3-exam-overview / boki-3-by-topic）。ここでは公開ガイド登録
 * （content/editorial の guides）から機械的にグルーピングし、5役割が
 * 揃った資格だけをバンドルとして返す。資格名や並び順を手書きで複製しない
 * ため、新しい資格の5件が公開されれば手作業なしでナビが出る。
 */
const BUNDLE_ROLES: { key: string; label: string; suffixes: string[] }[] = [
  { key: "overview", label: "全体像", suffixes: ["exam-overview"] },
  { key: "application", label: "手続きと費用", suffixes: ["application-cost"] },
  { key: "study-plan", label: "勉強計画", suffixes: ["study-plan"] },
  { key: "by-field", label: "分野別・論点別", suffixes: ["by-field", "by-topic"] },
  { key: "final-phase", label: "直前期", suffixes: ["final-phase"] },
];

export type QualificationBundleEntry = {
  role: string;
  label: string;
  slug: string;
  title: string;
  href: string;
  current: boolean;
};

export type QualificationBundle = {
  qualificationKey: string;
  entries: QualificationBundleEntry[];
};

function roleForSlug(slug: string): { qualificationKey: string; role: (typeof BUNDLE_ROLES)[number] } | undefined {
  for (const role of BUNDLE_ROLES) {
    for (const suffix of role.suffixes) {
      const tail = `-${suffix}`;
      if (slug.endsWith(tail) && slug.length > tail.length) {
        return { qualificationKey: slug.slice(0, -tail.length), role };
      }
    }
  }
  return undefined;
}

export function qualificationBundleForSlug(slug: string): QualificationBundle | undefined {
  const self = roleForSlug(slug);
  if (!self) return undefined;
  const byRole = new Map<string, { slug: string; title: string }>();
  for (const guide of guides) {
    const parsed = roleForSlug(guide.slug);
    if (!parsed || parsed.qualificationKey !== self.qualificationKey) continue;
    if (byRole.has(parsed.role.key)) return undefined; // 同じ役割が複数ある資格はバンドルとして扱わない
    byRole.set(parsed.role.key, { slug: guide.slug, title: guide.title });
  }
  if (byRole.size !== BUNDLE_ROLES.length) return undefined;
  return {
    qualificationKey: self.qualificationKey,
    entries: BUNDLE_ROLES.map((role) => {
      const found = byRole.get(role.key)!;
      return {
        role: role.key,
        label: role.label,
        slug: found.slug,
        title: found.title,
        href: `/guide/${found.slug}/`,
        current: found.slug === slug,
      };
    }),
  };
}
