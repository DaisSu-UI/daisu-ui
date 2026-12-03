/** Stable source links even when a checkout shares or symlinks its dependencies. */
export function componentSourcePath(filename, repositoryRoot) {
  const file = filename.replaceAll('\\', '/');
  const root = repositoryRoot.replaceAll('\\', '/').replace(/\/$/, '');
  if (file.startsWith(root + '/')) return file.slice(root.length + 1);
  const dependency = file.lastIndexOf('/node_modules/');
  if (dependency >= 0) return file.slice(dependency + 1);
  throw new Error('Public API source is outside the repository and node_modules: ' + filename);
}
