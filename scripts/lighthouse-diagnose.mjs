import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.join(new URL('..', import.meta.url).pathname, '.lighthouseci');

function walk(dir) {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(full));
    else if (entry.name.endsWith('.report.json')) files.push(full);
  }
  return files;
}

for (const file of walk(root)) {
  const data = JSON.parse(readFileSync(file, 'utf8'));
  if (!data.categories?.performance) continue;
  const weak = data.categories.performance.auditRefs
    .map((ref) => {
      const audit = data.audits[ref.id];
      return {
        id: ref.id,
        weight: ref.weight,
        score: audit?.score,
        display: audit?.displayValue ?? '',
      };
    })
    .filter((audit) => audit.weight > 0 && typeof audit.score === 'number' && audit.score < 0.95);
  const score = Math.round(data.categories.performance.score * 100);
  console.log(`\n${data.finalUrl} performance ${score}`);
  for (const audit of weak) {
    console.log(`  ${audit.id} ${audit.score} ${audit.display}`);
  }
  if (score >= 95) continue;
  const thread = data.audits['mainthread-work-breakdown']?.details?.items ?? [];
  for (const item of thread) {
    console.log(`  thread ${item.groupLabel} ${Math.round(item.duration)}ms`);
  }
  const tasks = data.audits['long-tasks']?.details?.items ?? [];
  for (const task of tasks) {
    console.log(`  long-task ${Math.round(task.duration)}ms ${task.url ?? ''}`);
  }
}
