import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import profile from './src/data/profile.json' with { type: 'json' };

const escapeHtml = (value: string) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');

export default defineConfig({
  plugins: [react(), tailwindcss(), {
    name: 'portfolio-metadata',
    transformIndexHtml(html) {
      return html.replace('__PORTFOLIO_TITLE__', () => escapeHtml(profile.seo.title))
        .replace('__PORTFOLIO_DESCRIPTION__', () => escapeHtml(profile.seo.description));
    },
  }],
});
