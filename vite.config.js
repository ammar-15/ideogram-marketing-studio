import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages serves the site from /<repo-name>/
export default defineConfig({
  plugins: [react()],
  base: process.env.BASE_PATH || '/ideogram-marketing-studio/'
});
