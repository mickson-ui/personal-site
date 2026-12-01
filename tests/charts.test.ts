import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { describe, expect, it } from 'vitest';
import { categorySales, libraryTiles, possession, sampleCharts } from '../src/data/sample-charts';
import { analysisSchema } from '../src/content/schema';
import { barLength, chartIds, scale, sharePercent, shotRadius, sum } from '../src/lib/charts';

describe('chart scale', () => {
  it('maps a value across a domain onto a range', () => {
    expect(scale(0, [0, 10], [0, 100])).toBe(0);
    expect(scale(10, [0, 10], [0, 100])).toBe(100);
    expect(scale(5, [0, 10], [0, 100])).toBe(50);
  });

  it('returns the start of the range when the domain does not move', () => {
    expect(scale(4, [2, 2], [10, 30])).toBe(10);
  });

  it('clamps chance quality into a readable radius', () => {
    expect(shotRadius(0)).toBeCloseTo(3.5);
    expect(shotRadius(1)).toBeCloseTo(8);
    expect(shotRadius(2)).toBeCloseTo(8);
    expect(shotRadius(-1)).toBeCloseTo(3.5);
  });

  it('turns a value into a bar length and refuses a zero maximum', () => {
    expect(barLength(50, 100, 200)).toBe(100);
    expect(barLength(150, 100, 200)).toBe(200);
    expect(barLength(50, 0, 200)).toBe(0);
    expect(barLength(50, 100, 0)).toBe(0);
  });

  it('computes a share and treats a zero total as zero', () => {
    expect(sharePercent(25, 100)).toBe(25);
    expect(sharePercent(1, 3)).toBe(33.3);
    expect(sharePercent(5, 0)).toBe(0);
  });
});

describe('sample chart data', () => {
  it('labels every dataset example or sample', () => {
    for (const chart of Object.values(sampleCharts)) {
      expect(['example', 'sample']).toContain(chart.dataLabel);
      expect(chart.caption.toLowerCase()).toMatch(/sample|example/);
    }
  });

  it('keeps the sample shares and splits adding up', () => {
    expect(sum(categorySales.categories.map((category) => category.share))).toBe(100);
    expect(sum(possession.sides.map((side) => side.value))).toBe(100);
    expect(sum(possession.zones.map((zone) => zone.value))).toBe(100);
    expect(libraryTiles.tiles.length).toBeGreaterThan(0);
  });

  it('only lets an analysis note name a chart the page can draw', () => {
    const dir = path.join(process.cwd(), 'src/content/analysis');
    const notes = readdirSync(dir)
      .filter((name) => name.endsWith('.md'))
      .map((name) => analysisSchema.parse(matter(readFileSync(path.join(dir, name), 'utf8')).data));
    const used = notes.flatMap((note) => note.charts);
    for (const id of used) {
      expect(chartIds).toContain(id);
    }
    expect(used).toContain('shot-map');
    expect(used).toContain('daily-sales');
  });
});
