export function legacyHashPath(hash: string, origin: string): string | null {
  if (!hash.startsWith('#/')) return null;

  const url = new URL(hash.slice(1), origin);
  if (url.origin !== origin || url.pathname.startsWith('//')) return null;

  return `${url.pathname}${url.search}${url.hash}`;
}
