import { describe, expect, test } from 'vitest';
import { syncInternalDependencies } from './versions.js';

describe('syncInternalDependencies', () => {
  test('moves every internal range to the release version', () => {
    const pkg = {
      dependencies: {
        '@maelstrom-futurism/core': '^0.11.0',
        '@maelstrom-futurism/button': '../button',
        react: '^19.0.0',
      },
    };

    expect(syncInternalDependencies(pkg, '0.12.0').dependencies).toEqual({
      '@maelstrom-futurism/core': '^0.12.0',
      '@maelstrom-futurism/button': '^0.12.0',
      react: '^19.0.0',
    });
  });

  test('also moves internal peer and dev dependencies', () => {
    const pkg = {
      peerDependencies: { '@maelstrom-futurism/core': '>= 0.11.0', react: '>= 18.3.1' },
      devDependencies: { '@maelstrom-futurism/icons': '^0.11.0', vitest: '^4.0.0' },
    };

    const synced = syncInternalDependencies(pkg, '0.12.0');
    expect(synced.peerDependencies).toEqual({ '@maelstrom-futurism/core': '^0.12.0', react: '>= 18.3.1' });
    expect(synced.devDependencies).toEqual({ '@maelstrom-futurism/icons': '^0.12.0', vitest: '^4.0.0' });
  });

  test('leaves packages without dependencies alone', () => {
    expect(syncInternalDependencies({ name: 'x' }, '0.12.0')).toEqual({ name: 'x' });
  });
});
