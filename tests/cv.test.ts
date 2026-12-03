import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { describe, expect, it } from 'vitest';
import { cvSchema } from '../src/content/schema';
import { formatSpan } from '../src/lib/cv';

const root = process.cwd();
const pronoun = /\b(he|she|they|him|her|his|hers|them|their|theirs)\b/i;
const phone = /\b(?:\+\d{1,3}[\s-]?)?(?:\(\d{3}\)|\d{3})[\s.-]\d{3}[\s.-]\d{4}\b/;

function readCv() {
  const dir = path.join(root, 'src/content/cv');
  return readdirSync(dir)
    .filter((name) => name.endsWith('.md'))
    .map((name) => {
      const raw = readFileSync(path.join(dir, name), 'utf8');
      return { name, raw, data: cvSchema.parse(matter(raw).data) };
    });
}

describe('CV span', () => {
  it('joins two different years and keeps a single year', () => {
    expect(formatSpan('2020', '2025')).toBe('2020–2025');
    expect(formatSpan('2026', '2026')).toBe('2026');
    expect(formatSpan('2023')).toBe('2023');
    expect(formatSpan()).toBeNull();
  });
});

describe('CV entries', () => {
  const entries = readCv();

  it('includes the library post, both degrees, and the named skills', () => {
    const experience = entries.filter((entry) => entry.data.kind === 'experience');
    const education = entries.filter((entry) => entry.data.kind === 'education');
    const skills = entries
      .filter((entry) => entry.data.kind === 'skill')
      .sort((a, b) => a.data.order - b.data.order)
      .map((entry) => entry.data.title);
    expect(experience.some((entry) => entry.data.org === 'Ghana Library Authority')).toBe(true);
    expect(experience.map((entry) => entry.data.title)).toEqual(
      expect.arrayContaining([
        'Freelance UX/UI designer — OonPay',
        'Freelance UX/UI designer — SocietAct',
      ]),
    );
    for (const title of [
      'Freelance UX/UI designer — OonPay',
      'Freelance UX/UI designer — SocietAct',
    ]) {
      const entry = experience.find((item) => item.data.title === title);
      expect(entry?.data.start).toBe('2022');
      expect(entry?.data.end).toBe('2022');
    }
    expect(education.map((entry) => entry.data.org).sort()).toEqual([
      'Pentecost University',
      'Tomas Bata University in Zlín',
    ]);
    expect(skills).toEqual([
      'SQL',
      'DuckDB',
      'Python',
      'pandas',
      'Data visualisation',
      'Figma',
      'Angular',
      'TypeScript',
    ]);
  });

  it('stays in the first person and leaves out a phone number', () => {
    const pages = ['src/pages/about.astro', 'src/pages/cv.astro'].map((file) =>
      readFileSync(path.join(root, file), 'utf8'),
    );
    const cvText = entries.map((entry) => entry.raw).join('\n');
    const text = [...pages, cvText].join('\n');
    expect(text).not.toMatch(pronoun);
    expect(text).not.toMatch(phone);
    expect(pages[0]).toContain('TODO(mickson)');
    expect(pages[0]).toContain('Portrait · to come');
  });
});

describe('print stylesheet', () => {
  const css = readFileSync(path.join(root, 'src/styles/global.css'), 'utf8');
  const print = css.slice(css.lastIndexOf('@media print'));

  it('sets A4 and drops the site chrome', () => {
    expect(print).toContain('@page');
    expect(print).toContain('size: A4');
    expect(print).toContain('header');
    expect(print).toContain('footer');
    expect(print).toContain('.print-button');
    expect(print).toContain('display: none');
    expect(print).toContain('#fff');
    expect(print).toContain('attr(href)');
    expect(print).toContain('break-inside: avoid');
  });
});
