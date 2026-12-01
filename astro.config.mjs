import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

// Static HTML by default. Interactive charts can be islands in a later stage
// without turning the rest of the site into a JavaScript app.
export default defineConfig({
  output: 'static',
  vite: {
    plugins: [tailwindcss()],
  },
});
