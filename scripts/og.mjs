import { readFileSync, writeFileSync } from 'node:fs';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';

const paper = '#F8F6F2';
const ink = '#1A1915';
const rust = '#9A3B24';
const muted = '#6E6A63';

const plex = readFileSync(
  new URL(
    '../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff',
    import.meta.url,
  ),
);
const newsreader = readFileSync(
  new URL(
    '../node_modules/@fontsource/newsreader/files/newsreader-latin-500-normal.woff',
    import.meta.url,
  ),
);

const svg = await satori(
  {
    type: 'div',
    props: {
      style: {
        width: '1200px',
        height: '630px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        backgroundColor: paper,
        color: ink,
        padding: '72px 84px',
        boxSizing: 'border-box',
      },
      children: [
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              fontFamily: 'IBM Plex Sans',
              fontSize: 22,
              letterSpacing: 2.4,
              color: rust,
              textTransform: 'uppercase',
            },
            children: 'UX/UI designer  ·  Frontend  ·  Analysis',
          },
        },
        {
          type: 'div',
          props: {
            style: { display: 'flex', flexDirection: 'column' },
            children: [
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    fontFamily: 'Newsreader',
                    fontSize: 84,
                    fontWeight: 500,
                    lineHeight: 0.98,
                    letterSpacing: -1.6,
                    color: ink,
                  },
                  children: 'Mickson Bonsu Bossman',
                },
              },
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    marginTop: 28,
                    maxWidth: 860,
                    fontFamily: 'IBM Plex Sans',
                    fontSize: 30,
                    lineHeight: 1.35,
                    color: ink,
                  },
                  children:
                    'I design and build digital products, and I turn data into something people can actually use.',
                },
              },
            ],
          },
        },
        {
          type: 'div',
          props: {
            style: { display: 'flex', alignItems: 'center' },
            children: [
              {
                type: 'div',
                props: {
                  style: { width: 56, height: 2, backgroundColor: rust, marginRight: 18 },
                },
              },
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    fontFamily: 'IBM Plex Sans',
                    fontSize: 22,
                    color: muted,
                  },
                  children: 'miksik.vercel.app',
                },
              },
            ],
          },
        },
      ],
    },
  },
  {
    width: 1200,
    height: 630,
    fonts: [
      { name: 'IBM Plex Sans', data: plex, weight: 400, style: 'normal' },
      { name: 'Newsreader', data: newsreader, weight: 500, style: 'normal' },
    ],
  },
);

const png = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
writeFileSync(new URL('../public/og.png', import.meta.url), png);
