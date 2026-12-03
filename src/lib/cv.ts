/** A year span for the CV. A missing end, or the same year twice, stays a single year. */
export function formatSpan(start?: string, end?: string): string | null {
  if (!start && !end) return null;
  if (start && end && start !== end) return `${start}–${end}`;
  return start ?? end ?? null;
}
