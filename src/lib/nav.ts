export type NavItem = {
  href: string;
  label: string;
  count?: number;
};

/** Primary navigation. Counts come from the content collections. */
export function primaryNav(workCount: number, analysisCount: number): NavItem[] {
  return [
    { href: '/work', label: 'Work', count: workCount },
    { href: '/analysis', label: 'Analysis', count: analysisCount },
    { href: '/about', label: 'About' },
    { href: '/cv', label: 'CV' },
    { href: '/contact', label: 'Contact' },
  ];
}

export function navLabel(item: NavItem): string {
  return item.count == null ? item.label : `${item.label} [${item.count}]`;
}
