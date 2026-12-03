import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { analysisSchema, cvSchema, projectSchema } from './content/schema';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: projectSchema,
});

const analysis = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/analysis' }),
  schema: analysisSchema,
});

const cv = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/cv' }),
  schema: cvSchema,
});

export const collections = { projects, analysis, cv };
