import { z } from 'astro/zod';

/** Disciplines drive the Work filter chips in Stage 2. */
export const disciplines = ['design', 'build', 'analysis'] as const;

/** Screenshots that are actually in the repo. Stage 2 adds the rest. */
export const projectImageKeys = ['boscofam-till'] as const;

export const projectSchema = z
  .object({
    title: z.string().min(1),
    summary: z.string().min(1),
    yearLabel: z.string().min(1),
    role: z.string().min(1),
    disciplines: z.array(z.enum(disciplines)).min(1),
    tags: z.array(z.string().min(1)).min(1),
    featured: z.boolean().default(false),
    order: z.number().int().nonnegative(),
    cover: z.enum(['monogram', 'image']),
    monogram: z.string().min(1).optional(),
    image: z.enum(projectImageKeys).optional(),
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
        message: 'Image covers need an image key',
        path: ['image'],
      });
    }
  });

export const analysisSchema = z.object({
  title: z.string().min(1),
  question: z.string().min(1),
  summary: z.string().min(1),
  dataLabel: z.enum(['example', 'sample']),
  order: z.number().int().nonnegative(),
});

export type ProjectData = z.infer<typeof projectSchema>;
export type AnalysisData = z.infer<typeof analysisSchema>;
