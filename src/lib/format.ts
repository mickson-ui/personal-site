/** Join short labels the way the design does: React · Vite · Express. */
export function joinTags(tags: readonly string[]): string {
  return tags.join(' · ');
}
