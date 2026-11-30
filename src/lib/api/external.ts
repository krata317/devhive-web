import { api } from './client';
import type {
  ApiEnvelope,
  ContentTabResponse,
  ContentTabSlug,
  ExternalItem,
  PageEnvelope,
} from './types';

export interface SectionPage {
  items: ExternalItem[];
  total: number;
  hasMore: boolean;
  nextCursor: string | null;
}

export const contentApi = {
  tab: (
    tab: ContentTabSlug,
    options: {
      q?: string;
      preview?: number;
      sections?: readonly string[];
      signal?: AbortSignal;
    } = {},
  ) =>
    api
      .get<ApiEnvelope<ContentTabResponse>>(`/content/${tab}`, {
        query: {
          q: options.q || undefined,
          preview: options.preview,
          sections: options.sections?.join(',') || undefined,
        },
        signal: options.signal,
      })
      .then((response) => response.data),

  sectionPage: (
    tab: ContentTabSlug,
    section: string,
    options: { cursor?: string; limit?: number; signal?: AbortSignal } = {},
  ): Promise<SectionPage> =>
    api
      .get<PageEnvelope<ExternalItem>>(`/content/${tab}/${encodeURIComponent(section)}`, {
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
