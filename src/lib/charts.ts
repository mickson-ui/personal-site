/** Chart ids the analysis page knows how to draw. A note may only name these. */
export const chartIds = [
  'shot-map',
  'pass-network',
  'xg-timeline',
  'possession',
  'daily-sales',
  'category-sales',
  'library-tiles',
] as const;

export type ChartId = (typeof chartIds)[number];

/** These sit on their own row. The others pair up on a wide screen. */
export const wideChartIds = new Set<ChartId>(['xg-timeline', 'possession', 'library-tiles']);

export function scale(
  value: number,
  domain: readonly [number, number],
  range: readonly [number, number],
): number {
  const [start, end] = domain;
  const [from, to] = range;
  if (end === start) return from;
  return from + ((value - start) / (end - start)) * (to - from);
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Chance quality (0 to 1) becomes a dot radius. Clamped so a wild value cannot explode. */
export function shotRadius(xg: number): number {
  return scale(clamp(xg, 0, 1), [0, 1], [3.5, 8]);
}

/** A value becomes a bar length. A zero or negative maximum draws nothing. */
export function barLength(value: number, max: number, length: number): number {
  if (max <= 0 || length <= 0) return 0;
  return scale(clamp(value, 0, max), [0, max], [0, length]);
}

/** Share of a total, one decimal. A zero total is 0, not a divide-by-zero. */
export function sharePercent(value: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((value / total) * 1000) / 10;
}

export function sum(values: readonly number[]): number {
  return values.reduce((total, value) => total + value, 0);
}
