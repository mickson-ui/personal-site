import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { describe, expect, it } from 'vitest';
import { analysisSchema, projectSchema } from '../src/content/schema';
import { joinTags } from '../src/lib/format';
import { site } from '../src/lib/site';

const root = process.cwd();

function readCollection(folder: string) {
  const dir = path.join(root, 'src/content', folder);
  return readdirSync(dir)
    .filter((name) => name.endsWith('.md'))
    .map((name) => {
      const raw = readFileSync(path.join(dir, name), 'utf8');
      return { name, data: matter(raw).data };
    });
}

function walkText(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkText(full));
    } else if (/\.(astro|css|md|svg|ts)$/.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

describe('project schema', () => {
  const projects = readCollection('projects').map((entry) => ({
    ...entry,
    data: projectSchema.parse(entry.data),
  }));

  it('accepts every project file', () => {
    expect(projects.length).toBeGreaterThan(0);
  });

  it('keeps the home selection in design order', () => {
    const featured = projects
      .map((entry) => entry.data)
      .filter((project) => project.featured)
      .sort((a, b) => a.order - b.order);
    expect(featured.map((project) => project.title)).toEqual([
      'boscofam-pos',
      'ReadToSkill',
      'UNICEF Youth Engagement Center',
      'Library KPI dashboards',
    ]);
  });

  it('rejects a monogram cover with no letters', () => {
    const result = projectSchema.safeParse({
      title: 'Untitled',
      summary: 'A line.',
      yearLabel: '2026',
      role: 'Design',
      disciplines: ['design'],
      tags: ['Figma'],
      order: 9,
      cover: 'monogram',
    });
    expect(result.success).toBe(false);
  });

  it('rejects an unknown discipline', () => {
    const result = projectSchema.safeParse({
      title: 'Untitled',
      summary: 'A line.',
      yearLabel: '2026',
      role: 'Design',
      disciplines: ['branding'],
      tags: ['Figma'],
      order: 9,
      cover: 'monogram',
      monogram: 'AB',
    });
    expect(result.success).toBe(false);
  });

  it('defaults featured to false', () => {
    const result = projectSchema.parse({
      title: 'Untitled',
      summary: 'A line.',
      lede: 'A subtitle.',
      yearLabel: '2026',
      role: 'Design',
      disciplines: ['design'],
      tags: ['Figma'],
      order: 9,
      cover: 'monogram',
      monogram: 'AB',
    });
    expect(result.featured).toBe(false);
  });

  it('allows a project with no year and no role', () => {
    const result = projectSchema.parse({
      title: 'Untitled',
      summary: 'Listed on the CV.',
      lede: 'A subtitle.',
      order: 9,
      cover: 'monogram',
      monogram: 'AB',
    });
    expect(result.yearLabel).toBeUndefined();
    expect(result.role).toBeUndefined();
    expect(result.disciplines).toEqual([]);
  });

  it('points every image path at a real file', () => {
    for (const project of projects) {
      if (project.data.image) {
        expect(existsSync(path.join(root, 'src/assets', project.data.image)), project.name).toBe(
          true,
        );
      }
      for (const screen of project.data.screens) {
        if (screen.src) {
          expect(existsSync(path.join(root, 'src/assets', screen.src)), screen.src).toBe(true);
        }
      }
    }
  });

  it('marks missing year or role with a TODO for Mickson', () => {
    const gaps = projects.filter((project) => !project.data.yearLabel || !project.data.role);
    expect(gaps.map((project) => project.name).sort()).toEqual(['oonpay.md', 'societact.md']);
    for (const project of gaps) {
      const raw = readFileSync(path.join(root, 'src/content/projects', project.name), 'utf8');
      expect(raw).toContain('TODO(mickson)');
    }
  });
});

describe('analysis schema', () => {
  const notes = readCollection('analysis').map((entry) => analysisSchema.parse(entry.data));

  it('accepts every analysis note', () => {
    expect(notes.length).toBeGreaterThan(0);
  });

  it('uses only example or sample labels', () => {
    expect(new Set(notes.map((note) => note.dataLabel))).toEqual(new Set(['example', 'sample']));
  });

  it('rejects a missing question', () => {
    const result = analysisSchema.safeParse({
      title: 'A chart',
      summary: 'Layout only.',
      dataLabel: 'example',
      order: 1,
    });
    expect(result.success).toBe(false);
  });
});

describe('site facts', () => {
  it('joins tags with a middle dot', () => {
    expect(joinTags(['React', 'Vite', 'Express'])).toBe('React · Vite · Express');
  });

  it('publishes only the email and GitHub from the design', () => {
    expect(site.email).toBe('mbonsub9@outlook.com');
    expect(site.githubUrl).toBe('https://github.com/mickson-ui');
    expect(JSON.stringify(site).toLowerCase()).not.toContain('phone');
    expect(JSON.stringify(site)).not.toMatch(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/);
  });

  it('keeps the design tokens in CSS', () => {
    const css = readFileSync(path.join(root, 'src/styles/global.css'), 'utf8');
    const lower = css.toLowerCase();
    for (const token of ['#f8f6f2', '#1a1915', '#6e6a63', '#9a3b24', '#e4e0d8']) {
      expect(lower).toContain(token);
    }
    expect(css).toContain('Newsreader');
    expect(css).toContain('IBM Plex Sans');
  });

  it('does not put another email or a phone number in the source', () => {
    const phone = /\b(?:\+\d{1,3}[\s-]?)?(?:\(\d{3}\)|\d{3})[\s.-]\d{3}[\s.-]\d{4}\b/;
    const email = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
    const text = walkText(path.join(root, 'src'))
      .map((file) => readFileSync(file, 'utf8'))
      .join('\n');
    expect(text).not.toMatch(phone);
    const found = text.match(email) ?? [];
    expect([...new Set(found.map((value) => value.toLowerCase()))]).toEqual([
      'mbonsub9@outlook.com',
    ]);
  });
});
