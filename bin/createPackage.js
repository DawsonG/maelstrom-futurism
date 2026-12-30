import fs from 'node:fs';
import path from 'node:path';
import { printHeader } from './utils.js';

const tsconfig = {
  extends: '../../tsconfig.json',
  include: ['src'],
  compilerOptions: {
    outDir: 'dist',
    jsxImportSource: '@emotion/react',
    declaration: true,
    declarationDir: 'dist',
  },
};

const viteConfig = `import { packageConfig } from '../../vite.package';

export default packageConfig(import.meta.dirname);
`;

const toJson = value => `${JSON.stringify(value, null, 2)}\n`;

const createPackage = (name, options) => {
  const { description, packageVersion } = options;
  const dir = path.join('packages', name);
  const src = path.join(dir, 'src');

  const packageJson = {
    name: `@maelstrom-futurism/${name}`,
    version: packageVersion,
    description,
    private: true,
    type: 'module',
    main: 'dist/index.js',
    module: 'dist/index.js',
    types: 'dist/index.d.ts',
    typings: 'dist/index.d.ts',
    exports: {
      '.': {
        types: './dist/index.d.ts',
        default: './dist/index.js',
      },
    },
    files: ['dist'],
    scripts: {
      build: 'vite build',
      test: `vitest run --root ../.. packages/${name}/`,
      'test:dev': `vitest --root ../.. packages/${name}/`,
      lint: 'biome check .',
      'lint:fix': 'biome check --write .',
      prepublishOnly: 'npm run build',
    },
    author: 'Dawson Goodell <dawsong@osmstudios.com>',
    homepage: 'https://mf.osmstudios.com',
    license: 'SEE LICENSE IN LICENSE.md',
    repository: {
      type: 'git',
      url: 'git+https://github.com/DawsonG/maelstrom-futurism.git',
      directory: `packages/${name}`,
    },
    dependencies: {
      '@maelstrom-futurism/core': '*',
    },
    peerDependencies: {
      '@emotion/react': '>= 11.10.5',
      react: '>= 18.3.1',
      'react-dom': '>= 18.3.1',
    },
    publishConfig: {
      access: 'public',
    },
  };

  printHeader();

  console.log(`Creating a new package with the following properties:
{
  "name": "@maelstrom-futurism/${name}",
  "version": "${packageVersion}",
  "description": "${description}",
  ...
}
  `);

  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir);
    fs.mkdirSync(src);
    console.log(`New package directory created ${dir}.
New src directory created ${src}.`);
  } else {
    console.error(`package with name ${name} already exists! Exiting...`);
    return false;
  }

  try {
    const files = {
      'package.json': toJson(packageJson),
      'tsconfig.json': toJson(tsconfig),
      'vite.config.ts': viteConfig,
      'LICENSE.md': fs.readFileSync(path.join('packages', 'core', 'LICENSE.md'), 'utf-8'),
      'src/index.ts': 'export {};\n',
    };
    for (const [file, content] of Object.entries(files)) {
      fs.writeFileSync(path.join(dir, file), content);
      console.log(`${file} created`);
    }
  } catch (err) {
    console.error('Error creating files');
    throw err;
  }

  console.log('\n\n\nDone! Have fun with your new package.');
};

export default createPackage;
