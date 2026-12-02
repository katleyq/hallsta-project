import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// `base: './'` emits relative asset URLs, so the same build works at the root
// of a domain (Docker/nginx) and under a sub-path such as
// https://<user>.github.io/<repo>/ (GitHub Pages). This is safe because the app
// uses HashRouter, so the server never sees client-side routes.
export default defineConfig({
  base: './',
  plugins: [react()],
});
