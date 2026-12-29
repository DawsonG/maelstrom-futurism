const SCOPE = '@maelstrom-futurism/';

/**
 * Points every internal dependency of a package at the version being released.
 * A caret range on a 0.x version doesn't cover the next minor, so a stale range
 * makes npm install a second copy of the dependency.
 */
export const syncInternalDependencies = (pkg, version) => {
  if (!pkg.dependencies) return pkg;

  const dependencies = Object.fromEntries(
    Object.entries(pkg.dependencies).map(([name, range]) => [name, name.startsWith(SCOPE) ? `^${version}` : range]),
  );

  return { ...pkg, dependencies };
};
