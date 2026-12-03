import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = new URL('..', import.meta.url);
const source = path.join(root.pathname, '.lighthouseci');
const categories = ['performance', 'accessibility', 'best-practices', 'seo'];

function walk(dir) {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(full));
    else if (entry.name.endsWith('.json')) files.push(full);
  }
  return files;
}

const rows = [];
for (const file of walk(source)) {
  if (!file.endsWith('.report.json')) continue;
  if (
    !file.includes(`${path.sep}mobile${path.sep}`) &&
    !file.includes(`${path.sep}desktop${path.sep}`)
  ) {
    continue;
  }
  const data = JSON.parse(readFileSync(file, 'utf8'));
  if (!data.categories || !data.finalUrl) continue;
  const form = file.includes(`${path.sep}desktop${path.sep}`) ? 'desktop' : 'mobile';
  const scores = Object.fromEntries(
    categories.map((name) => [name, Math.round((data.categories[name]?.score ?? 0) * 100)]),
  );
  rows.push({ form, url: data.finalUrl, scores });
}

rows.sort((a, b) => a.form.localeCompare(b.form) || a.url.localeCompare(b.url));

const lines = [
  '# Lighthouse',
  '',
  'Scores are from one run per page on the local preview. The HTTPS and HTTP-to-HTTPS audits are skipped there because the preview is HTTP. Production is HTTPS.',
  '',
  '| Form | URL | Performance | Accessibility | Best practices | SEO |',
  '| --- | --- | ---: | ---: | ---: | ---: |',
  ...rows.map(
    (row) =>
      `| ${row.form} | ${row.url} | ${row.scores.performance} | ${row.scores.accessibility} | ${row.scores['best-practices']} | ${row.scores.seo} |`,
  ),
  '',
];

const out = process.argv[2] ?? path.join('/opt/cursor/artifacts', 'lighthouse-summary.md');
writeFileSync(out, lines.join('\n'));
console.log(lines.join('\n'));
