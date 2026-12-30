import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import react from '@vitejs/plugin-react-swc';
import dts from 'unplugin-dts/vite';
import { mergeConfig, type UserConfig } from 'vite';

/** Library build shared by the packages. Everything in a package's `dependencies`
 *  and `peerDependencies` is left out of its bundle.
 *
 *  `plugins` replaces the default, React with Emotion's JSX runtime. */
export const packageConfig = (
  dir: string,
  { plugins = [react({ jsxImportSource: '@emotion/react' })], ...overrides }: UserConfig = {},
): UserConfig => {
  const { dependencies, peerDependencies } = JSON.parse(readFileSync(resolve(dir, 'package.json'), 'utf-8'));
  const source = existsSync(resolve(dir, 'src')) ? 'src' : 'lib';
  const externals = Object.keys({ ...dependencies, ...peerDependencies });

  return mergeConfig(
    {
      plugins: [...plugins, dts({ include: [source], exclude: [`${source}/**/*.test.*`] })],
      build: {
        lib: { entry: resolve(dir, source, 'index.ts'), formats: ['es'] },
        rollupOptions: {
          external: (id: string) => externals.some(name => id === name || id.startsWith(`${name}/`)),
          output: { assetFileNames: 'assets/[name][extname]', entryFileNames: '[name].js' },
        },
      },
    },
    overrides,
  );
};
