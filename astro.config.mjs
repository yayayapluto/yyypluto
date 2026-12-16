import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// Astro 7 static build + Tailwind CSS v4 Vite plugin + @astrojs/sitemap
// Sources:
// - https://docs.astro.build/en/guides/styling#tailwind
// - https://docs.astro.build/en/guides/integrations-guide/sitemap/
export default defineConfig({
  site: 'https://yyypluto.my.id',
  output: 'static',
  integrations: [sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
});
