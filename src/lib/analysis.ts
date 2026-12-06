/** Published analysis notes. Drafts stay in the collection and off the site. */
export function visibleAnalysis<T extends { data: { draft: boolean; order: number } }>(
  entries: readonly T[],
): T[] {
  return entries.filter((entry) => !entry.data.draft).sort((a, b) => a.data.order - b.data.order);
}
