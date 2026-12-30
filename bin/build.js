import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const CONCURRENCY = Math.max(1, Math.min(4, os.availableParallelism() - 1));

const readWorkspace = dir => {
  const file = path.join(ROOT, dir, 'package.json');
  if (!fs.existsSync(file)) return [];
  const { name, scripts, dependencies = {} } = JSON.parse(fs.readFileSync(file, 'utf-8'));
  return scripts?.build ? [{ name, dir, dependencies: Object.keys(dependencies) }] : [];
};

const build = ({ name, dir }) =>
  new Promise((resolve, reject) => {
    let output = '';
    const child = spawn('npm', ['run', 'build'], { cwd: path.join(ROOT, dir) });
    const collect = chunk => {
      output += chunk;
    };
    child.stdout.on('data', collect);
    child.stderr.on('data', collect);
    child.on('error', reject);
    child.on('close', code => {
      if (code === 0) {
        console.log(`✓ ${name}`);
        resolve();
      } else {
        reject(new Error(`${name} failed to build\n${output}`));
      }
    });
  });

// Each package is built after the packages it depends on, because their type
// declarations are read from `dist`.
const pending = new Map(
  [
    ...fs.readdirSync(path.join(ROOT, 'packages')).map(name => `packages/${name}`),
    ...(process.argv.includes('--packages-only') ? [] : ['website']),
  ]
    .flatMap(readWorkspace)
    .map(workspace => [workspace.name, workspace]),
);

try {
  while (pending.size > 0) {
    const ready = [...pending.values()].filter(({ dependencies }) => !dependencies.some(name => pending.has(name)));
    if (ready.length === 0) throw new Error(`Circular dependency between: ${[...pending.keys()].join(', ')}`);

    // After a failure, start nothing new but let running builds finish, so exiting leaves none behind.
    const queue = [...ready];
    let failure;
    const worker = async () => {
      for (let next = queue.shift(); next && !failure; next = queue.shift()) {
        await build(next).catch(error => {
          failure ??= error;
        });
      }
    };
    await Promise.all(Array.from({ length: CONCURRENCY }, worker));
    if (failure) throw failure;

    for (const { name } of ready) pending.delete(name);
  }
} catch (error) {
  console.error(`\n✗ ${error.message}`);
  process.exit(1);
}
