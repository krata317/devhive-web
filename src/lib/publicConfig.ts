import { api } from './api/client';

/**
 * The site's public address, fetched from the API at runtime.
 *
 * The backend owns this value (`SITE_URL`), so emails, post URLs, previews and share links all
 * move together when the domain changes — no frontend rebuild required. Until the request
 * completes, and if it fails, the browser's own origin is used, which is correct whenever the
 * site and the API are served from the same domain.
 */

let siteUrl: string | null = null;
let request: Promise<void> | null = null;

export const getSiteUrl = (): string => {
  if (siteUrl) return siteUrl;
  if (typeof window !== 'undefined') return window.location.origin;
  return '';
};

export function loadPublicConfig(): Promise<void> {
  request ??= api
    .get<{ data: { siteUrl: string } }>('/config', { scope: 'none' })
    .then((response) => {
      const value = response.data.siteUrl?.replace(/\/+$/, '');
      if (value) siteUrl = value;
    })
    .catch(() => {
      // The fallback above is good enough; nothing to report.
    });

  return request;
}
