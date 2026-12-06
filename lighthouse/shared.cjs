const { execFileSync } = require('node:child_process');
const { existsSync } = require('node:fs');

const pages = [
  'http://127.0.0.1:4321/about',
  'http://127.0.0.1:4321/contact',
  'http://127.0.0.1:4321/cv',
  'http://127.0.0.1:4321/work',
  'http://127.0.0.1:4321/work/boscofam-pos',
  'http://127.0.0.1:4321/analysis',
  'http://127.0.0.1:4321/analysis/czech-league-xg',
  'http://127.0.0.1:4321/analysis/home-advantage',
  'http://127.0.0.1:4321/',
];

/**
 * Local preview is HTTP, so the HTTPS audits would fail here and pass in
 * production. They are skipped so the category scores measure the site.
 */
const skipAudits = ['is-on-https', 'redirects-http'];

function chromePath() {
  if (process.env.CHROME_PATH && existsSync(process.env.CHROME_PATH))
    return process.env.CHROME_PATH;
  for (const candidate of [
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ]) {
    if (existsSync(candidate)) return candidate;
  }
  return execFileSync(
    process.execPath,
    [
      '--input-type=module',
      '-e',
      "import { chromium } from 'playwright'; process.stdout.write(chromium.executablePath())",
    ],
    { encoding: 'utf8' },
  ).trim();
}

function config({ preset, outputDir }) {
  return {
    ci: {
      collect: {
        startServerCommand: 'npm run preview -- --host 127.0.0.1 --port 4321',
        startServerReadyPattern: 'Local',
        startServerReadyTimeout: 30000,
        url: pages,
        // The first run on a cold runner records unattributable long tasks.
        // Three runs let the median ignore that startup pass. Local checks stay at one.
        numberOfRuns: process.env.CI ? 3 : 1,
        chromePath: chromePath(),
        settings: {
          ...(preset ? { preset } : {}),
          skipAudits,
          chromeFlags: '--headless=new --no-sandbox --disable-dev-shm-usage',
        },
      },
      assert: {
        assertions: {
          'categories:performance': ['error', { minScore: 0.95 }],
          'categories:accessibility': ['error', { minScore: 0.95 }],
          'categories:best-practices': ['error', { minScore: 0.95 }],
          'categories:seo': ['error', { minScore: 0.95 }],
        },
      },
      upload: {
        target: 'filesystem',
        outputDir,
      },
    },
  };
}

module.exports = { config, pages };
