import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  analysisEmptyCopy,
  drawPoints,
  formatSigned,
  homeMinusAway,
  pointsDesktop,
  pointsMinusXpts,
  pointsPhone,
  preCovidGap,
  tenSeasonAverage,
  unapprovedAnalysisCopy,
} from '../src/data/analysis-charts';

describe('analysis chart data', () => {
  it('keeps the Czech points-minus-xPts series in findings order', () => {
    expect(pointsMinusXpts.map((row) => [row.team, row.value])).toEqual([
      ['Mladá Boleslav', 14.17],
      ['Brno', 3.64],
      ['Liberec', 3.59],
      ['Slavia Praha', 3.48],
      ['Teplice', 3.42],
      ['Olomouc', 3.06],
      ['Bohemians', 2.2],
      ['Sparta Praha', 0.12],
      ['Baník Ostrava', -0.33],
      ['Jablonec', -1.69],
      ['Líšeň', -2.97],
      ['Slovácko', -3.68],
      ['Hradec Králové', -4.51],
      ['Plzeň', -5.52],
      ['Pardubice', -5.84],
      ['Zlín', -10.15],
    ]);
    expect(formatSigned(14.17)).toBe('+14.17');
    expect(formatSigned(-10.15)).toBe('−10.15');
    expect(Number((31 - 16.83).toFixed(2))).toBe(14.17);
    expect(Number((46.24 - 43.53).toFixed(2))).toBe(2.71);
  });

  it('draws every bar from the data min to the data max', () => {
    for (const geo of [pointsDesktop, pointsPhone]) {
      expect(geo.labelCol + geo.gutter * 2 + geo.plot).toBe(geo.width);
      const drawn = drawPoints(geo);
      const first = drawn.bars[0]!;
      const last = drawn.bars.at(-1)!;
      expect(first.team).toBe('Mladá Boleslav');
      expect(first.positive).toBe(true);
      expect(first.x + first.width).toBeCloseTo(geo.labelCol + geo.gutter + geo.plot, 5);
      expect(last.team).toBe('Zlín');
      expect(last.x).toBeCloseTo(geo.labelCol + geo.gutter, 5);
      expect(drawn.bars.filter((bar) => bar.highlight).map((bar) => bar.team)).toEqual([
        'Mladá Boleslav',
        'Plzeň',
      ]);
    }
    expect(drawPoints(pointsPhone).bars.every((bar) => bar.annotation == null)).toBe(true);
    expect(drawPoints(pointsDesktop).bars[0]?.annotation).toContain('~13th');
  });

  it('keeps the pooled home-advantage series and the printed findings', () => {
    expect(homeMinusAway.map((row) => row.value)).toEqual([
      0.61, 0.455, 0.46, 0.377, 0.156, 0.342, 0.472, 0.378, 0.269, 0.404, 0.39,
    ]);
    expect(homeMinusAway.find((row) => row.label === '20/21')?.value).toBe(0.156);
    expect(homeMinusAway.find((row) => row.label === '26/27')?.value).toBeCloseTo(0.39, 5);
    expect(tenSeasonAverage).toBe(0.392);
    expect(preCovidGap).toBe(0.508);
  });

  it('does not ship the unapproved intro or empty-state drafts', () => {
    const page = readFileSync(
      new URL('../src/pages/analysis/index.astro', import.meta.url),
      'utf8',
    );
    expect(page).toContain('TODO(copy-pending)');
    for (const draft of unapprovedAnalysisCopy) {
      expect(page).not.toContain(draft);
      expect(analysisEmptyCopy.heading).not.toBe(draft);
      expect(analysisEmptyCopy.line).not.toBe(draft);
    }
  });
});
