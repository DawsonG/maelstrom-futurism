const SCOPE = '@maelstrom-futurism/';
const DEPENDENCY_FIELDS = ['dependencies', 'peerDependencies', 'devDependencies'];

/**
 * Points every internal dependency of a package, peer and dev ones included, at
 * the version being released. A caret range on a 0.x version doesn't cover the
 * next minor, so a stale range makes npm install a second copy of the dependency.
 */
export const syncInternalDependencies = (pkg, version) => {
  const synced = { ...pkg };

  for (const field of DEPENDENCY_FIELDS) {
    if (!pkg[field]) continue;
    synced[field] = Object.fromEntries(
      Object.entries(pkg[field]).map(([name, range]) => [name, name.startsWith(SCOPE) ? `^${version}` : range]),
    );
  }

  return synced;
};
