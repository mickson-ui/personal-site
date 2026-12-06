/**
 * Chart data for the /analysis cards.
 * Bar values are the verified pts − xPts series behind findings.md chart 04.
 * Season values are the pooled home-minus-away series; only 0.156, 0.390,
 * 0.392 and 0.508 are printed on the chart. The rest stay in the data table.
 */

export const pointsDomain = { min: -10.15, max: 14.17 } as const;

export type PointsRow = {
  team: string;
  value: number;
  annotation?: string;
};

export const pointsMinusXpts: readonly PointsRow[] = [
  { team: 'Mladá Boleslav', value: 14.17, annotation: '3rd in table · ~13th on xPts' },
  { team: 'Brno', value: 3.64 },
  { team: 'Liberec', value: 3.59 },
  { team: 'Slavia Praha', value: 3.48 },
  { team: 'Teplice', value: 3.42 },
  { team: 'Olomouc', value: 3.06 },
  { team: 'Bohemians', value: 2.2 },
  { team: 'Sparta Praha', value: 0.12 },
  { team: 'Baník Ostrava', value: -0.33 },
  { team: 'Jablonec', value: -1.69 },
  { team: 'Líšeň', value: -2.97 },
  { team: 'Slovácko', value: -3.68 },
  { team: 'Hradec Králové', value: -4.51 },
  { team: 'Plzeň', value: -5.52, annotation: '6th in table · 2nd on xPts' },
  { team: 'Pardubice', value: -5.84 },
  { team: 'Zlín', value: -10.15 },
];

export type BarGeometry = {
  id: 'desktop' | 'phone';
  width: number;
  height: number;
  labelCol: number;
  gutter: number;
  plot: number;
  row: number;
  bar: number;
  font: number;
  annotations: boolean;
  fewer: string;
  more: string;
};

export const pointsDesktop: BarGeometry = {
  id: 'desktop',
  width: 656,
  height: 440,
  labelCol: 124,
  gutter: 52,
  plot: 428,
  row: 26,
  bar: 16,
  font: 13,
  annotations: true,
  fewer: '← fewer points than xPts',
  more: 'more points than xPts →',
};

export const pointsPhone: BarGeometry = {
  id: 'phone',
  width: 342,
  height: 376,
  labelCol: 100,
  gutter: 50,
  plot: 142,
  row: 22,
  bar: 14,
  font: 12,
  annotations: false,
  fewer: '← fewer than xPts',
  more: 'more than xPts →',
};

const pointsSpan = pointsDomain.max - pointsDomain.min;

export function formatSigned(value: number): string {
  const digits = Math.abs(value).toFixed(2);
  return value < 0 ? `\u2212${digits}` : `+${digits}`;
}

export function pointsX(value: number, geo: BarGeometry): number {
  const plotX = geo.labelCol + geo.gutter;
  return plotX + ((value - pointsDomain.min) / pointsSpan) * geo.plot;
}

export type DrawnBar = {
  team: string;
  value: number;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  positive: boolean;
  highlight: boolean;
  annotation?: string;
  valueX: number;
  valueAnchor: 'start' | 'end';
  labelX: number;
  midY: number;
};

export function drawPoints(geo: BarGeometry): { zero: number; bars: DrawnBar[] } {
  const zero = pointsX(0, geo);
  const bars = pointsMinusXpts.map((row, index) => {
    const end = pointsX(row.value, geo);
    const positive = row.value >= 0;
    const x = Math.min(zero, end);
    const width = Math.abs(end - zero);
    const y = index * geo.row + (geo.row - geo.bar) / 2;
    return {
      team: row.team,
      value: row.value,
      label: formatSigned(row.value),
      x,
      y,
      width,
      height: geo.bar,
      positive,
      highlight: Boolean(row.annotation),
      annotation: geo.annotations ? row.annotation : undefined,
      valueX: positive ? end + 6 : end - 6,
      valueAnchor: positive ? ('start' as const) : ('end' as const),
      labelX: geo.labelCol - 8,
      midY: y + geo.bar / 2,
    };
  });
  return { zero, bars };
}

export type SeasonPoint = { label: string; value: number; empty?: boolean; open?: boolean };

/** Pooled home minus away points per game. Printed callouts are only the findings figures. */
export const homeMinusAway: readonly SeasonPoint[] = [
  { label: '16/17', value: 0.61 },
  { label: '17/18', value: 0.455 },
  { label: '18/19', value: 0.46 },
  { label: '19/20', value: 0.377 },
  { label: '20/21', value: 0.156, empty: true },
  { label: '21/22', value: 0.342 },
  { label: '22/23', value: 0.472 },
  { label: '23/24', value: 0.378 },
  { label: '24/25', value: 0.269 },
  { label: '25/26', value: 0.404 },
  { label: '26/27', value: 0.39, open: true },
];

export const tenSeasonAverage = 0.392;
export const preCovidGap = 0.508;

export type LineGeometry = {
  id: 'desktop' | 'phone';
  width: number;
  height: number;
  left: number;
  right: number;
  top: number;
  bottom: number;
  plotW: number;
  plotH: number;
  font: number;
  stroke: number;
  dot: number;
  emptyDot: number;
  labelEvery: boolean;
  avgLabel: string;
  emptyLabel: string;
  emptyNote?: string;
  latestLabel: string;
};

export const lineDesktop: LineGeometry = {
  id: 'desktop',
  width: 656,
  height: 300,
  left: 40,
  right: 28,
  top: 32,
  bottom: 28,
  plotW: 588,
  plotH: 240,
  font: 13,
  stroke: 2.5,
  dot: 7,
  emptyDot: 10,
  labelEvery: true,
  avgLabel: '10-season avg 0.392',
  emptyLabel: 'Empty stadiums, 2020/21: 0.156',
  emptyNote: 'About a third of the pre-COVID 0.508',
  latestLabel: '2026/27 to date: 0.390',
};

export const linePhone: LineGeometry = {
  id: 'phone',
  width: 342,
  height: 240,
  left: 32,
  right: 20,
  top: 28,
  bottom: 24,
  plotW: 290,
  plotH: 188,
  font: 12,
  stroke: 2,
  dot: 6,
  emptyDot: 10,
  labelEvery: false,
  avgLabel: 'Avg 0.392',
  emptyLabel: 'Empty stadiums, 20/21: 0.156',
  latestLabel: '2026/27: 0.390',
};

const yMax = 0.7;

export function lineX(index: number, geo: LineGeometry): number {
  return geo.left + (index / (homeMinusAway.length - 1)) * geo.plotW;
}

export function lineY(value: number, geo: LineGeometry): number {
  return geo.top + (1 - value / yMax) * geo.plotH;
}

export const pointsChartDesc =
  'Bar chart of points minus expected points (xPts) for all 16 Czech First League teams in 2026/27, after 16 matches. Mladá Boleslav are furthest above expectation at +14.17: 3rd in the table but about 13th on xPts. Zlín are furthest below at −10.15. Plzeň are at −5.52: 6th in the table but 2nd on xPts.';

export const lineChartDesc =
  "Line chart of home minus away points per game in Europe's top 5 leagues, 2016/17 to 2026/27. The gap fell to 0.156 in 2020/21, when stadiums were empty, about a third of the pre-COVID 0.508. It has since returned to around the 10-season average of 0.392. 2026/27 to date is 0.390.";

export const analysisIntro =
  'Two football studies, each built on a named, published data source. One asks which Czech First League teams have earned more or fewer points than their chances were worth in 2026/27. The other asks whether home advantage in Europe\u2019s top five leagues is shrinking this season compared with the last ten.';

/** First sentence of the intro. The full paragraph is longer than a meta description. */
export const analysisMetaDescription =
  'Two football studies, each built on a named, published data source.';

export const analysisEmptyCopy = {
  heading: 'No published studies yet.',
  line: 'When a study is ready to share, with a named source, it will appear here.',
};
