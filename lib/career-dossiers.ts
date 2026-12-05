import dossiers from '@/content/career-dossiers.json';
import evidence from '@/content/career-evidence.json';
import publication from '@/content/career-publication.json';

export type CareerDossier = (typeof dossiers.items)[number];
export type CareerEvidence = (typeof evidence.sources)[number];
export const careerDossierBySlug = new Map(dossiers.items.map(item => [item.slug, item]));
export const careerEvidenceById = new Map(evidence.sources.map(item => [item.id, item]));
// 公開日台帳（content/career-publication.json）。publishedAt の出典は git 初出コミット日（台帳内の note を参照）。
export const careerPublishedAtBySlug = new Map(
  publication.records
    .filter(record => record.status === 'published' && record.publishedAt)
    .map(record => [record.slug, record.publishedAt] as const),
);
