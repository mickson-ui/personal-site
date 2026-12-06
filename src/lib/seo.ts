import { site } from './site';

/** Canonical origin. Must match `site` in astro.config.mjs. */
export const siteOrigin = 'https://miksik.vercel.app';

export const ogImagePath = '/og.png';

/** Structured-data title requested for the Person node. Visible copy stays in the pages. */
export const jobTitle = 'Junior Data Analyst';

export function siteUrl(pathname: string, origin: string | URL | undefined = siteOrigin): string {
  const base = !origin || typeof origin === 'string' ? (origin ?? siteOrigin) : origin.href;
  const root = base.endsWith('/') ? base : `${base}/`;
  return new URL(pathname, root).href;
}

export function canonicalPath(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith('/')) return pathname.slice(0, -1);
  return pathname || '/';
}

export function personJsonLd(origin?: string | URL) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name,
    jobTitle,
    url: siteUrl('/', origin),
    sameAs: [site.githubUrl],
    email: site.email,
  };
}

export type ArticleInput = {
  title: string;
  description: string;
  pathname: string;
  datePublished?: string;
};

export function articleJsonLd(work: ArticleInput, origin?: string | URL) {
  const url = siteUrl(work.pathname, origin);
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: work.title,
    description: work.description,
    url,
    mainEntityOfPage: url,
    image: siteUrl(ogImagePath, origin),
    ...(work.datePublished ? { datePublished: work.datePublished } : {}),
    author: {
      '@type': 'Person',
      name: site.name,
      url: siteUrl('/', origin),
    },
  };
}

export type AnalysisPiece = {
  id: string;
  title: string;
  description: string;
};

export function analysisJsonLd(
  page: { description: string },
  pieces: AnalysisPiece[],
  origin?: string | URL,
) {
  const url = siteUrl('/analysis', origin);
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Analysis',
    description: page.description,
    url,
    hasPart: pieces.map((piece) => ({
      '@type': 'CreativeWork',
      name: piece.title,
      description: piece.description,
      url: siteUrl(`/analysis/${piece.id}`, origin),
      author: {
        '@type': 'Person',
        name: site.name,
        url: siteUrl('/', origin),
      },
    })),
  };
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
