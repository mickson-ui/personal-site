import { z } from 'astro/zod';
import { chartIds } from '../lib/charts';

/** Disciplines drive the Work filter chips. Leave the list empty when the CV does not say. */
export const disciplines = ['design', 'build', 'analysis'] as const;

const screenSchema = z.object({
  src: z.string().min(1).optional(),
  alt: z.string().min(1),
  caption: z.string().min(1),
});

const factSchema = z.object({
  label: z.string().min(1),
  value: z.string().min(1),
});

export const projectSchema = z
  .object({
    title: z.string().min(1),
    summary: z.string().min(1),
    /** Shorter line for the work index. The home page keeps `summary`. */
    listSummary: z.string().min(1).optional(),
    /** One-line subtitle under the case-study title. */
    lede: z.string().min(1),
    yearLabel: z.string().min(1).optional(),
    role: z.string().min(1).optional(),
    /** Shown in the case-study eyebrow. Omit when it is not stated. */
    org: z.string().min(1).optional(),
    disciplines: z.array(z.enum(disciplines)).default([]),
    tags: z.array(z.string().min(1)).default([]),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
    order: z.number().int().nonnegative(),
    cover: z.enum(['monogram', 'image']),
    monogram: z.string().min(1).optional(),
    /** Path relative to src/assets. */
    image: z.string().min(1).optional(),
    imageAlt: z.string().min(1).optional(),
    facts: z.array(factSchema).default([]),
    screensLabel: z.string().min(1).optional(),
    screensNote: z.string().min(1).optional(),
    screens: z.array(screenSchema).default([]),
  })
  .superRefine((value, ctx) => {
    if (!value.draft) {
      value.screens.forEach((screen, index) => {
        if (!screen.src) {
          ctx.addIssue({
            code: 'custom',
            message: 'A public project screen needs an image',
            path: ['screens', index, 'src'],
          });
        }
      });
    }
    if (value.cover === 'monogram' && !value.monogram) {
      ctx.addIssue({
        code: 'custom',
        message: 'Monogram covers need a monogram label',
        path: ['monogram'],
      });
    }
    if (value.cover === 'image' && !value.image) {
      ctx.addIssue({
        code: 'custom',
        message: 'Image covers need an image path',
        path: ['image'],
      });
    }
    if (value.cover === 'image' && !value.imageAlt) {
      ctx.addIssue({
        code: 'custom',
        message: 'Image covers need alt text',
        path: ['imageAlt'],
      });
    }
  });

export const cvSchema = z.object({
  kind: z.enum(['experience', 'education', 'skill']),
  title: z.string().min(1),
  org: z.string().min(1).optional(),
  start: z.string().min(1).optional(),
  end: z.string().min(1).optional(),
  summary: z.string().min(1).optional(),
  order: z.number().int().nonnegative(),
});

const figureSchema = z.object({
  /** Path relative to src/assets. */
  src: z.string().min(1),
  alt: z.string().min(1),
  caption: z.string().min(1),
  /** The chart that leads the case study. One per published study. */
  hero: z.boolean().default(false),
});

export const analysisSchema = z
  .object({
    title: z.string().min(1),
    kicker: z.string().min(1),
    question: z.string().min(1),
    /** One-line finding for the list card and the home teaser. */
    summary: z.string().min(1),
    /** Headline finding on the case-study page. Falls back to `summary`. */
    headline: z.string().min(1).optional(),
    method: z.string().min(1).optional(),
    tools: z.string().min(1).optional(),
    /** Where the numbers came from, in a sentence. */
    dataNote: z.string().min(1).optional(),
    dataUrl: z.string().url().optional(),
    dataLink: z.string().min(1).optional(),
    codeUrl: z.string().url().optional(),
    caveats: z.string().min(1).optional(),
    /** Shown on cards, for example Dec 2026. */
    dateLabel: z.string().min(1).optional(),
    /** ISO year-month or date for Article JSON-LD. */
    datePublished: z
      .string()
      .regex(/^\d{4}-\d{2}(-\d{2})?$/)
      .optional(),
    /** One figure for the index card, for example +14.17. */
    stat: z.string().min(1).optional(),
    statLabel: z.string().min(1).optional(),
    tags: z.array(z.string().min(1)).default([]),
    keyNumbers: z.array(factSchema).max(4).default([]),
    dataLabel: z.enum(['example', 'sample', 'published']),
    charts: z.array(z.enum(chartIds)).default([]),
    figures: z.array(figureSchema).max(4).default([]),
    order: z.number().int().nonnegative(),
    /** Draft notes stay in the collection and off the site. */
    draft: z.boolean().default(false),
  })
  .superRefine((value, ctx) => {
    if (value.draft || value.dataLabel !== 'published') return;
    if (!value.headline) {
      ctx.addIssue({
        code: 'custom',
        message: 'A published study needs a headline finding',
        path: ['headline'],
      });
    }
    if (value.keyNumbers.length < 2) {
      ctx.addIssue({
        code: 'custom',
        message: 'A published study needs 2–4 key numbers',
        path: ['keyNumbers'],
      });
    }
    if (value.figures.length < 2) {
      ctx.addIssue({
        code: 'custom',
        message: 'A published study needs its charts',
        path: ['figures'],
      });
    }
    if (value.figures.filter((figure) => figure.hero).length !== 1) {
      ctx.addIssue({
        code: 'custom',
        message: 'Mark one chart as the hero',
        path: ['figures'],
      });
    }
    for (const field of [
      'method',
      'tools',
      'dataNote',
      'dataUrl',
      'codeUrl',
      'caveats',
      'dateLabel',
      'stat',
      'statLabel',
    ] as const) {
      if (!value[field]) {
        ctx.addIssue({
          code: 'custom',
          message: 'A published study needs this field',
          path: [field],
        });
      }
    }
  });

export type ProjectData = z.infer<typeof projectSchema>;
export type AnalysisData = z.infer<typeof analysisSchema>;
export type CvEntry = z.infer<typeof cvSchema>;
export type ProjectScreen = ProjectData['screens'][number];
