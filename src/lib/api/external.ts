import { api } from './client';
import type { ApiEnvelope, ExternalItem, ExternalSection, PageEnvelope } from './types';

export type ExternalKind = 'news' | 'events' | 'trending' | 'podcasts';

export interface SectionPage {
  items: ExternalItem[];
  total: number;
  hasMore: boolean;
  nextCursor: string | null;
}

export const externalApi = {
  sections: (kind: ExternalKind, signal?: AbortSignal) =>
    api
      .get<ApiEnvelope<{ sections: ExternalSection[] }>>(`/${kind}`, { signal })
      .then((response) => response.data.sections),

  sectionPage: (
    kind: ExternalKind,
    section: string,
    options: { cursor?: string; limit?: number; signal?: AbortSignal } = {},
  ): Promise<SectionPage> =>
    api
      .get<PageEnvelope<ExternalItem>>(`/${kind}/${encodeURIComponent(section)}`, {
        query: {
          cursor: options.cursor,
          limit: options.limit,
        },
        signal: options.signal,
      })
      .then((response) => ({
        items: response.data,
        total: response.meta.total ?? response.data.length,
        hasMore: Boolean(response.meta.hasMore),
        nextCursor: response.meta.nextCursor ?? null,
      })),
};
