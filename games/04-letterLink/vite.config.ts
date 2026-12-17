import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

const gameDirectory = fileURLToPath(new URL('.', import.meta.url));
const devEntry = '/games/04-letterLink/index.dev.html';
const portalDirectory = fileURLToPath(new URL('../../', import.meta.url));

export default defineConfig({
  root: portalDirectory,
  cacheDir: `${gameDirectory}node_modules/.vite`,
  publicDir: `${gameDirectory}public`,
  plugins: [
    react(),
    {
      name: 'strands-development-entry',
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          const url = new URL(req.url ?? '/', 'http://localhost');
          if (['/games/04-letterLink', '/games/04-letterLink/', '/games/04-letterLink/index.html'].includes(url.pathname)) {
            req.url = devEntry + url.search;
          }
          next();
        });
      },
    },
  ],
  base: './',
  resolve: {
    alias: {
      react: `${gameDirectory}node_modules/react`,
      'react-dom': `${gameDirectory}node_modules/react-dom`,
    },
  },
  optimizeDeps: { entries: [`${gameDirectory}index.dev.html`] },
  server: { port: 8443, open: '/games/04-letterLink/' },
  build: {
    outDir: `${gameDirectory}dist`,
    emptyOutDir: true,
    assetsDir: 'games/04-letterLink/built',
    rollupOptions: {
      input: `${gameDirectory}index.dev.html`,
      makeAbsoluteExternalsRelative: false,

      external: [
        '../../../shared/shloka-utils.js',
        '../../../../shlokasToday/shlokasToday.js',
      ],

      output: {
        paths: {
        '../../../shared/shloka-utils.js':
        '../../shared/shloka-utils.js',
        
        '../../../../shlokasToday/shlokasToday.js':
        '../../../shlokasToday/shlokasToday.js',
        },
      },
    },
  },
  preview: { port: 8443, open: '/games/04-letterLink/' },
});
