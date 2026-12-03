import { describe, expect, it } from 'vitest';
import { navLabel, primaryNav } from '../src/lib/nav';

describe('primary navigation', () => {
  it('counts work and analysis from the collections', () => {
    const items = primaryNav(8, 4);
    expect(items.map((item) => navLabel(item))).toEqual([
      'Work [8]',
      'Analysis [4]',
      'About',
      'CV',
      'Contact',
    ]);
  });

  it('leaves a label alone when it has no count', () => {
    expect(navLabel({ href: '/about', label: 'About' })).toBe('About');
  });
});
