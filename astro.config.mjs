import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  output: 'static',
  site: process.env.SITE_URL || 'https://example.com',
  integrations: [sitemap()],
  i18n: { defaultLocale: 'en', locales: ['en', 'yo', 'ha'], routing: { prefixDefaultLocale: false } }
});
