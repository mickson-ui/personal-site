# personal-site

Portfolio site for Mickson Bonsu Bossman, a UX/UI designer and frontend developer. The visual source of truth is the approved v4 design: paper background, Newsreader headings, IBM Plex Sans text, and a short list of colours.

Stage 1 is the foundation. Stage 2 is the work index and case studies. Stage 3 is the analysis desk. Stage 4 is About and the CV. Stage 5 is the contact page. Stage 6 is SEO, Lighthouse, and the accessibility pass. See [Roadmap](#roadmap).

## Stack

- **Astro, static output.** The site is documents: a home page, case studies, a CV. Astro sends HTML and CSS, and ships no JavaScript until a later stage needs an interactive chart. That stays fast and fits Vercel’s free tier. A React app would download a bundle just to show text.
- **TypeScript, strict.** `astro check` fails the build when a component or a content field is wrong, instead of shipping a blank section.
- **Tailwind CSS.** Layout uses utilities. The colours and fonts are defined once as CSS variables and mapped into the Tailwind theme, so `bg-paper` and `var(--paper)` are the same value.
- **Zod content collections.** Projects and analysis notes are Markdown files with a schema. Adding a project is one file. The Work index that lists every project is Stage 2; the home page already reads the featured ones.
- **ESLint, Prettier, Vitest, Playwright, and axe.** Formatting, lint, schema tests, and a browser smoke test: every current page renders, the keyboard skip link works, the console stays quiet, and axe reports no violations on every route.
- **GitHub Actions.** Pull requests run format, lint, typecheck, unit tests, the production build, the browser test, and Lighthouse on mobile and desktop. The score floors are 95 for Performance, Accessibility, Best Practices, and SEO.

## Folder structure

- `src/pages/` — routes. Home (`/`), Work (`/work`), a case study (`/work/[slug]`), Analysis (`/analysis`), About (`/about`), CV (`/cv`), Contact (`/contact`), and the 404 page.
- `src/content/cv/` — experience, education, and skills for the CV page. One Markdown file per entry.
- `src/layouts/Base.astro` — skip link, header, footer, canonical URL, Open Graph, and the document head.
- `src/lib/seo.ts` — JSON-LD for the person, case studies, and analysis notes.
- `public/og.png` — the 1200×630 share image. `npm run og` rebuilds it from the design tokens.
- `lighthouse/` — Lighthouse CI configs for mobile and desktop.
- `src/components/` — header, footer, project row, monograms, and the example shot map.
- `src/content/projects/` — one Markdown file per project.
- `src/content/analysis/` — one Markdown file per analysis note. The analysis page is Stage 3; the files are already checked by the schema.
- `src/content/schema.ts` — Zod schemas, shared by Astro and the unit tests.
- `src/content.config.ts` — registers the collections.
- `src/styles/global.css` — tokens, self-hosted fonts, focus, and the pieces of layout that are awkward as utilities.
- `src/assets/` — real images. Astro turns them into AVIF and WebP at build time.
- `tests/` — Vitest.
- `e2e/` — Playwright.
- `.github/workflows/ci.yml` — CI.

## Design tokens

| Token | Value     | Use                          |
| ----- | --------- | ---------------------------- |
| paper | `#F8F6F2` | page background              |
| ink   | `#1A1915` | text, and the filled button  |
| muted | `#6E6A63` | secondary text               |
| rust  | `#9A3B24` | labels, monogram, focus ring |
| line  | `#E4E0D8` | hairline rules               |

Fonts are Newsreader (headings) and IBM Plex Sans (everything else), self-hosted with `@fontsource`. The page does not call Google Fonts.

## Getting started

```sh
npm install
npm run dev
```

Other scripts:

- `npm run build` — static site in `dist/`
- `npm run preview` — serve that build
- `npm run typecheck` — `astro check`
- `npm run lint` / `npm run format`
- `npm run test` — Vitest
- `npm run test:e2e` — Playwright. Locally this builds first, then serves the build.

## How to add a project

Create `src/content/projects/your-slug.md`:

```md
---
title: Project name
summary: One or two sentences, the way you would say them to a recruiter.
lede: The one line under the case-study title.
yearLabel: '2026'
role: Design
disciplines:
  - design
tags:
  - Figma
featured: false
order: 10
cover: monogram
monogram: AB
---

## The brief

A short true paragraph. This becomes the case study at `/work/your-slug`.
```

`disciplines` is one or more of `design`, `build`, and `analysis`. Those values are what the Stage 2 filter chips will use.

`cover: monogram` needs `monogram` (the letters drawn on the row). `cover: image` needs `image` (a path under `src/assets/`, such as `moocs/landing.png`) and `imageAlt`. Do not invent a screenshot. Projects without a real screen keep the typographic monogram.

`yearLabel` and `role` are optional. Leave them out when the CV does not state them, and add a `TODO(mickson)` comment in the file instead of guessing. The work index then shows “Year to confirm” and “To confirm”. `disciplines` can be empty; that project appears only under All.

`screens` is a list of `{ src, alt, caption }`. Omit `src` for a placeholder frame. The case study page turns real files into responsive AVIF and WebP.

`featured: true` places the project on the home page, in `order`. `listSummary` is the shorter line used on `/work`; the home page keeps `summary`.

The filter chips on `/work` are radio buttons. They show and hide projects with CSS, so they work with no JavaScript and with the keyboard.

## How to add an analysis note

A finished study is a Markdown file and a page at `/analysis/your-slug`. Create `src/content/analysis/your-slug.md` with `dataLabel: published`, a headline finding, two to four key numbers, the charts under `src/assets/`, and `draft: false`. Set `draft: true` to keep a note in the repo without listing it, routing it, adding it to the sitemap, counting it in the nav, or teasing it on the home page.

`dataLabel` is `published` for a finished study, or `example` / `sample` for a note that is not ready. Example and sample notes stay `draft: true`. Their `charts` ids (`shot-map`, `pass-network`, `xg-timeline`, `possession`, `daily-sales`, `category-sales`, `library-tiles`) draw the sample layouts in `src/data/sample-charts.ts`. Do not add a finding that treats those numbers as a real result.

`figures` is a list of `{ src, alt, caption, hero }`. `src` is a path under `src/assets/`. One figure has `hero: true`. Captions name the source.

## Contact details

The site shows only the email and GitHub from the design: `mbonsub9@outlook.com` and `github.com/mickson-ui`. Do not add a phone number or a street address.

## Environment

Copy `.env.example` to `.env` when a form key exists.

| Variable               | Purpose                                                                                                     |
| ---------------------- | ----------------------------------------------------------------------------------------------------------- |
| `PUBLIC_WEB3FORMS_KEY` | Public Web3Forms access key. Empty means `/contact` shows the email and GitHub fallback and hides the form. |

The key is baked in at build time and is meant to be public. The endpoint, field name, and honeypot live in `src/lib/contact.ts`. Point `endpoint` at `https://formspree.io/f/…` later if the form moves to Formspree. The honeypot field is `botcheck`.

## Deploy

Not deployed from this stage. When you are ready: import the repository in Vercel, leave the framework as Astro, and use the static output. There is nothing to set in the environment yet.

## Roadmap

- Stage 2: Work index with filter chips + case-study template + real project entries and images
- Stage 3: Analysis page (charts labelled EXAMPLE/SAMPLE DATA)
- Stage 4: About + CV page with print stylesheet
- Stage 5: Contact form (Web3Forms/Formspree via env var, mailto fallback, honeypot)
- Stage 6: SEO (Open Graph, sitemap, JSON-LD), Lighthouse 95+ and accessibility polish

Work, Analysis, About, CV, and Contact are live. PLCDP is not listed: there are no screens yet. The CV print stylesheet is `@media print` in `src/styles/global.css` (A4, no header or footer, link URLs after each link). Production is [https://miksik.vercel.app](https://miksik.vercel.app). Set `PUBLIC_WEB3FORMS_KEY` in the Vercel project when the form should replace the email fallback.

The canonical origin is `https://miksik.vercel.app`. Every page sets its own title and description, a canonical URL, and Open Graph and Twitter card tags that point at `/og.png`. `robots.txt` allows crawling and points at `sitemap-index.xml`. Home and About carry a Person record (`jobTitle` is Junior Data Analyst, `sameAs` is the GitHub profile, and the email is included). Work case studies and published analysis studies are Articles. The analysis index is a CollectionPage of those studies. Draft analysis notes are not routed, so they stay out of the sitemap. None of that data includes a phone number or a street address.
