import type { ImageMetadata } from 'astro';

const images = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/**/*.{png,jpg,jpeg,webp}',
  {
    eager: true,
  },
);

/** Resolve a path relative to src/assets. The build fails if the file is missing. */
export function projectImage(src: string): ImageMetadata {
  const key = `/src/assets/${src}`;
  const found = images[key];
  if (!found) {
    throw new Error(`No project image at src/assets/${src}`);
  }
  return found.default;
}
