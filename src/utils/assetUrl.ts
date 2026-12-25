/**
 * Resolves local root-relative asset URLs against Vite's configured `base`
 * so assets work cleanly at `/` in development/preview and `/ocean-bali/` on GitHub Pages.
 * Idempotent: leaves external URLs, data URIs, blob URIs, and already-prefixed paths unchanged.
 */
export function assetUrl(path: string): string {
  if (!path || /^(https?:|data:|blob:|\/\/)/.test(path)) {
    return path;
  }

  const rawBase =
    (typeof import.meta !== 'undefined' &&
      (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL) ||
    '/';
  const normalizedBase = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;

  if (normalizedBase !== '/' && path.startsWith(normalizedBase)) {
    return path;
  }

  const normalizedPath = path.startsWith('/') ? path.slice(1) : path;
  return `${normalizedBase}${normalizedPath}`;
}
