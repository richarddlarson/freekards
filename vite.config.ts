import { defineConfig, type Plugin } from 'vite';
import { fileURLToPath } from 'node:url';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));

/**
 * The page's Content-Security-Policy allows the dev server's websocket (hot reload); the shipped page
 * doesn't need it, so the build removes it (D-129). A test checks the built page.
 */
export function productionCsp(): Plugin {
  return {
    name: 'freekards-production-csp',
    apply: 'build',
    transformIndexHtml: (html) => html.replace(/ ws:\/\/localhost:\*/, ''),
  };
}

// Renderer build (spec runtimes/electron.md). Relative base so index.html loads via file://.
export default defineConfig({
  plugins: [productionCsp()],
  root: 'src/renderer',
  base: './',
  build: {
    outDir: '../../dist/renderer',
    emptyOutDir: true,
    target: 'chrome140',
  },
  // Content (spec/content) and assets (assets/) live outside the renderer root (D-031).
  server: { port: 5173, strictPort: true, fs: { allow: [repoRoot] } },
});
