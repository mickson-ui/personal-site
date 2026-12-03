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

export const analysisSchema = z.object({
  title: z.string().min(1),
  kicker: z.string().min(1),
  question: z.string().min(1),
  summary: z.string().min(1),
  method: z.string().min(1).optional(),
  dataLabel: z.enum(['example', 'sample']),
  charts: z.array(z.enum(chartIds)).default([]),
  order: z.number().int().nonnegative(),
});

export type ProjectData = z.infer<typeof projectSchema>;
export type AnalysisData = z.infer<typeof analysisSchema>;
export type CvEntry = z.infer<typeof cvSchema>;
export type ProjectScreen = ProjectData['screens'][number];
