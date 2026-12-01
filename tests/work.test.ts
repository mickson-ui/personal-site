import { describe, expect, it } from 'vitest';
import {
  adjacentByOrder,
  caseEyebrow,
  matchesFilter,
  sortByOrder,
  workFilters,
} from '../src/lib/work';

const projects = [
  { id: 'boscofam-pos', data: { order: 1, disciplines: ['build'], org: undefined } },
  {
    id: 'readtoskill',
    data: { order: 2, disciplines: ['design'], org: 'Ghana Library Authority' },
  },
  {
    id: 'kpi',
    data: { order: 4, disciplines: ['design', 'analysis'], org: 'Ghana Library Authority' },
  },
  { id: 'oonpay', data: { order: 7, disciplines: [], org: undefined } },
];

describe('work filters', () => {
  it('lists All, Design, Build, and Analysis', () => {
    expect(workFilters.map((filter) => filter.id)).toEqual(['all', 'design', 'build', 'analysis']);
  });

  it('keeps every project when the filter is All', () => {
    expect(
      projects.filter((project) => matchesFilter(project.data.disciplines, 'all')),
    ).toHaveLength(4);
  });

  it('matches a discipline the project actually lists', () => {
    expect(matchesFilter(['design', 'analysis'], 'analysis')).toBe(true);
    expect(matchesFilter(['design', 'analysis'], 'build')).toBe(false);
    expect(matchesFilter([], 'design')).toBe(false);
    expect(matchesFilter([], 'all')).toBe(true);
  });
});

describe('work order', () => {
  it('sorts by the order field, not by the input order', () => {
    const sorted = sortByOrder([projects[2], projects[0], projects[3], projects[1]]);
    expect(sorted.map((project) => project.id)).toEqual([
      'boscofam-pos',
      'readtoskill',
      'kpi',
      'oonpay',
    ]);
  });

  it('finds the previous and next project', () => {
    expect(adjacentByOrder(projects, 'readtoskill')).toEqual({
      previous: projects[0],
      next: projects[2],
    });
    expect(adjacentByOrder(projects, 'boscofam-pos').previous).toBeNull();
    expect(adjacentByOrder(projects, 'oonpay').next).toBeNull();
    expect(adjacentByOrder(projects, 'missing')).toEqual({ previous: null, next: null });
  });
});

describe('case eyebrow', () => {
  it('joins the kind and the organisation, and skips what is missing', () => {
    expect(caseEyebrow(projects[1].data)).toBe('Case study · Design · Ghana Library Authority');
    expect(caseEyebrow(projects[2].data)).toBe(
      'Case study · Design · Analysis · Ghana Library Authority',
    );
    expect(caseEyebrow(projects[0].data)).toBe('Case study · Build');
    expect(caseEyebrow(projects[3].data)).toBe('Case study');
  });
});
