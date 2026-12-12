import { disciplines, type ProjectData } from '../content/schema';

export const workFilters = [
  { id: 'all', label: 'All' },
  { id: 'design', label: 'Design' },
  { id: 'build', label: 'Build' },
  { id: 'analysis', label: 'Analysis' },
] as const;

export type WorkFilter = (typeof workFilters)[number]['id'];
export type Discipline = (typeof disciplines)[number];

/** A project matches All, or any selected discipline it actually lists. */
export function matchesFilter(projectDisciplines: readonly string[], filter: WorkFilter): boolean {
  if (filter === 'all') return true;
  return projectDisciplines.includes(filter);
}

export function sortByOrder<T extends { data: Pick<ProjectData, 'order'> }>(
  items: readonly T[],
): T[] {
  return [...items].sort((a, b) => a.data.order - b.data.order);
}

/** Drafts stay in source, off the public site. */
export function visibleProjects<T extends { data: Pick<ProjectData, 'draft' | 'order'> }>(
  items: readonly T[],
): T[] {
  return sortByOrder(items.filter((item) => !item.data.draft));
}

export function adjacentByOrder<T extends { id: string; data: Pick<ProjectData, 'order'> }>(
  items: readonly T[],
  id: string,
): { previous: T | null; next: T | null } {
  const sorted = sortByOrder(items);
  const index = sorted.findIndex((item) => item.id === id);
  if (index === -1) return { previous: null, next: null };
  return {
    previous: index > 0 ? sorted[index - 1] : null,
    next: index < sorted.length - 1 ? sorted[index + 1] : null,
  };
}

/** Eyebrow for a case study. Omits a kind or an organisation that was not recorded. */
export function caseEyebrow(project: { disciplines: readonly string[]; org?: string }): string {
  const has = (discipline: Discipline) => project.disciplines.includes(discipline);
  let kind: string | null = null;
  if (has('design') && has('build')) kind = 'Design · Build';
  else if (has('design') && has('analysis')) kind = 'Design · Analysis';
  else if (has('build')) kind = 'Build';
  else if (has('design')) kind = 'Design';
  else if (has('analysis')) kind = 'Analysis';
  return ['Case study', kind, project.org ?? null].filter(Boolean).join(' · ');
}
