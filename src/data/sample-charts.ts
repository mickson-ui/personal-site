/**
 * Every number in this file is made up to show a chart layout.
 * None of it is a published match, a real till total, or a live library extract.
 */
import type { ChartId } from '../lib/charts';

export type DataLabel = 'example' | 'sample';
export type ShotOutcome = 'goal' | 'saved' | 'off';

export const shotMap = {
  id: 'shot-map' as const,
  dataLabel: 'example' as const,
  title: 'Shot map',
  caption: 'EXAMPLE DATA — sample locations to show the layout. Not a published match report.',
  events: [
    { x: 88, y: 48, xg: 0.62, outcome: 'goal' },
    { x: 84, y: 36, xg: 0.28, outcome: 'saved' },
    { x: 91, y: 58, xg: 0.18, outcome: 'off' },
    { x: 76, y: 44, xg: 0.41, outcome: 'saved' },
    { x: 79, y: 62, xg: 0.11, outcome: 'off' },
    { x: 70, y: 40, xg: 0.33, outcome: 'goal' },
    { x: 66, y: 55, xg: 0.08, outcome: 'off' },
    { x: 58, y: 47, xg: 0.15, outcome: 'saved' },
    { x: 49, y: 70, xg: 0.05, outcome: 'off' },
    { x: 42, y: 30, xg: 0.04, outcome: 'off' },
    { x: 81, y: 72, xg: 0.22, outcome: 'goal' },
    { x: 93, y: 50, xg: 0.12, outcome: 'saved' },
  ],
};

export const passNetwork = {
  id: 'pass-network' as const,
  dataLabel: 'example' as const,
  title: 'Pass network',
  caption:
    'EXAMPLE DATA — node size is passes played, line thickness is passes between a pair. Average positions: a player who switched flanks looks central. Sample formation, not a real eleven.',
  nodes: [
    { id: 'GK', x: 10, y: 50, passes: 18 },
    { id: 'LB', x: 28, y: 16, passes: 24 },
    { id: 'LCB', x: 26, y: 38, passes: 36 },
    { id: 'RCB', x: 26, y: 62, passes: 34 },
    { id: 'RB', x: 28, y: 84, passes: 22 },
    { id: 'CM', x: 48, y: 42, passes: 40 },
    { id: 'DM', x: 46, y: 60, passes: 32 },
    { id: 'AM', x: 64, y: 50, passes: 28 },
    { id: 'LW', x: 78, y: 20, passes: 16 },
    { id: 'ST', x: 84, y: 50, passes: 14 },
    { id: 'RW', x: 78, y: 80, passes: 18 },
  ],
  links: [
    { from: 'GK', to: 'LCB', volume: 8 },
    { from: 'GK', to: 'RCB', volume: 6 },
    { from: 'LCB', to: 'CM', volume: 14 },
    { from: 'RCB', to: 'DM', volume: 12 },
    { from: 'LB', to: 'LW', volume: 7 },
    { from: 'RB', to: 'RW', volume: 6 },
    { from: 'CM', to: 'AM', volume: 16 },
    { from: 'DM', to: 'CM', volume: 11 },
    { from: 'AM', to: 'ST', volume: 9 },
    { from: 'AM', to: 'LW', volume: 5 },
  ],
};

export const xgTimeline = {
  id: 'xg-timeline' as const,
  dataLabel: 'example' as const,
  title: 'xG timeline',
  caption: 'EXAMPLE DATA — sample times and sizes for this layout. Not a published match report.',
  events: [
    { minute: 6, xg: 0.08, outcome: 'off' },
    { minute: 18, xg: 0.22, outcome: 'goal' },
    { minute: 27, xg: 0.15, outcome: 'saved' },
    { minute: 41, xg: 0.05, outcome: 'off' },
    { minute: 54, xg: 0.41, outcome: 'saved' },
    { minute: 63, xg: 0.33, outcome: 'goal' },
    { minute: 77, xg: 0.12, outcome: 'saved' },
    { minute: 88, xg: 0.62, outcome: 'goal' },
  ],
};

export const possession = {
  id: 'possession' as const,
  dataLabel: 'example' as const,
  title: 'Possession and territory',
  caption: 'Sample splits for this layout — not a published match report.',
  sides: [
    { id: 'home', label: 'Home', value: 57 },
    { id: 'away', label: 'Away', value: 43 },
  ],
  zones: [
    { id: 'def', label: 'Def', value: 24 },
    { id: 'mid', label: 'Mid', value: 41 },
    { id: 'att', label: 'Att', value: 35 },
  ],
};

export const dailySales = {
  id: 'daily-sales' as const,
  dataLabel: 'sample' as const,
  title: 'Daily sales, one week',
  caption:
    'Bar height = sales for the day. Sample numbers to show the layout. They are not real till totals.',
  unit: 'GHS',
  days: [
    { id: 'mon', label: 'Mon', value: 420 },
    { id: 'tue', label: 'Tue', value: 380 },
    { id: 'wed', label: 'Wed', value: 510 },
    { id: 'thu', label: 'Thu', value: 460 },
    { id: 'fri', label: 'Fri', value: 640 },
    { id: 'sat', label: 'Sat', value: 710 },
    { id: 'sun', label: 'Sun', value: 390 },
  ],
};

export const categorySales = {
  id: 'category-sales' as const,
  dataLabel: 'sample' as const,
  title: 'Sales by category',
  caption: 'Share of sales value by product category. Sample numbers; real data will replace them.',
  categories: [
    { id: 'cement', label: 'Cement', share: 28 },
    { id: 'electrical', label: 'Electrical', share: 18 },
    { id: 'fasteners', label: 'Fasteners', share: 12 },
    { id: 'paint', label: 'Paint', share: 14 },
    { id: 'plumbing', label: 'Plumbing', share: 11 },
    { id: 'roofing', label: 'Roofing', share: 9 },
    { id: 'other', label: 'Other', share: 8 },
  ],
};

export const libraryTiles = {
  id: 'library-tiles' as const,
  dataLabel: 'sample' as const,
  title: 'Example KPI tiles',
  caption: 'Example figures for this layout, not a live extract.',
  tiles: [
    { id: 'loans', label: 'Loans issued, example month', value: '1,240' },
    { id: 'titles', label: 'Active digital titles (Overdrive)', value: '860' },
    { id: 'holds', label: 'Holds placed, example month', value: '310' },
    { id: 'pcs', label: 'Public computers in use, example day', value: '48' },
  ],
};

export const sampleCharts = {
  'shot-map': shotMap,
  'pass-network': passNetwork,
  'xg-timeline': xgTimeline,
  possession,
  'daily-sales': dailySales,
  'category-sales': categorySales,
  'library-tiles': libraryTiles,
} as const satisfies Record<
  ChartId,
  { id: ChartId; dataLabel: DataLabel; title: string; caption: string }
>;
