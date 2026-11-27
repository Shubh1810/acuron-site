// Single source of truth for the public site URL.
// acuron.in redirects to www.acuron.in, so www is the canonical host.
export const SITE_URL = 'https://www.acuron.in';

export function absoluteUrl(path: string = ''): string {
  if (!path) return SITE_URL;
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}
