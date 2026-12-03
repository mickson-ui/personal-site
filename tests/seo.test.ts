import { readFileSync } from 'node:fs';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import {
  analysisJsonLd,
  articleJsonLd,
  jobTitle,
  ogImagePath,
  personJsonLd,
  serializeJsonLd,
  siteOrigin,
  siteUrl,
} from '../src/lib/seo';
import { site } from '../src/lib/site';

const privateFields = /telephone|streetAddress|addressCountry|postalCode|addressLocality/i;

describe('structured data', () => {
  it('describes Mickson as a person with GitHub and email only', () => {
    const data = personJsonLd();
    expect(data['@type']).toBe('Person');
    expect(data.name).toBe(site.name);
    expect(data.jobTitle).toBe(jobTitle);
    expect(data.jobTitle).toBe('Junior Data Analyst');
    expect(data.url).toBe(`${siteOrigin}/`);
    expect(data.sameAs).toEqual([site.githubUrl]);
    expect(data.email).toBe(site.email);
    expect(JSON.stringify(data)).not.toMatch(privateFields);
  });

  it('describes a case study as an article on this site', () => {
    const data = articleJsonLd({
      title: 'boscofam-pos',
      description: 'A live till.',
      pathname: '/work/boscofam-pos',
    });
    expect(data['@type']).toBe('Article');
    expect(data.headline).toBe('boscofam-pos');
    expect(data.url).toBe(`${siteOrigin}/work/boscofam-pos`);
    expect(data.image).toBe(siteUrl(ogImagePath));
    expect(data.author.name).toBe(site.name);
    expect(JSON.stringify(data)).not.toMatch(privateFields);
  });

  it('describes each analysis note as a creative work', () => {
    const data = analysisJsonLd({ description: 'Charts on the desk.' }, [
      { id: 'shop-sales', title: 'Shop sales', description: 'Sample till totals.' },
    ]);
    expect(data.url).toBe(`${siteOrigin}/analysis`);
    expect(data.hasPart).toEqual([
      expect.objectContaining({
        '@type': 'CreativeWork',
        name: 'Shop sales',
        url: `${siteOrigin}/analysis#shop-sales`,
      }),
    ]);
    expect(JSON.stringify(data)).not.toMatch(privateFields);
  });

  it('keeps the canonical origin aligned with the Astro config', () => {
    const config = readFileSync(new URL('../astro.config.mjs', import.meta.url), 'utf8');
    expect(config).toContain(`site: '${siteOrigin}'`);
  });

  it('escapes markup inside JSON-LD', () => {
    expect(serializeJsonLd({ name: '</script>' })).toBe('{"name":"\\u003c/script>"}');
  });
});

describe('open graph image', () => {
  it('is a 1200 by 630 PNG', async () => {
    const meta = await sharp(new URL('../public/og.png', import.meta.url).pathname).metadata();
    expect(meta.format).toBe('png');
    expect(meta.width).toBe(1200);
    expect(meta.height).toBe(630);
  });
});
