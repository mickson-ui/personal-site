import { describe, expect, it } from 'vitest';
import { visibleAnalysis } from '../src/lib/analysis';

describe('visible analysis', () => {
  it('drops drafts and keeps the published order', () => {
    const notes = [
      { id: 'later', data: { draft: false, order: 2 } },
      { id: 'hidden', data: { draft: true, order: 0 } },
      { id: 'first', data: { draft: false, order: 1 } },
    ];
    expect(visibleAnalysis(notes).map((note) => note.id)).toEqual(['first', 'later']);
  });
});
