import { defineConfig } from 'vitest/config';
import { existsSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import react from '@vitejs/plugin-react-swc';
import svgr from 'vite-plugin-svgr';

const packagesDir = resolve(import.meta.dirname, 'packages');

// Resolve sibling packages to their source so tests don't depend on a prior build.
const alias = readdirSync(packagesDir).flatMap(name => {
  const entry = ['src/index.ts', 'lib/index.ts']
    .map(file => resolve(packagesDir, name, file))
    .find(file => existsSync(file));
  return entry ? [{ find: new RegExp(`^@maelstrom-futurism/${name}$`), replacement: entry }] : [];
});

export default defineConfig({
  plugins: [react({ jsxImportSource: '@emotion/react' }), svgr({ include: '**/*.svg' })],
  resolve: { alias, dedupe: ['react', 'react-dom', '@emotion/react'] },
  test: {
    environment: 'jsdom',
    include: ['packages/*/{src,lib}/**/*.test.{ts,tsx}', 'bin/**/*.test.js'],
    setupFiles: ['./vitest.setup.ts'],
    coverage: { include: ['packages/*/{src,lib}/**/*.{ts,tsx}'] },
  },
});
