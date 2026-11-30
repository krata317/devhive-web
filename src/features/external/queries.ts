import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { contentApi } from '@/lib/api';
import type { ContentTabSlug } from '@/lib/api/types';
import { queryKeys } from '@/features/queryKeys';

/**
 * One tab, with preview items for every section. Passing `q` searches titles across the whole
 * tab on the server, so the client never has to hold the full cache.
 */
export function useContentTab(
  tab: ContentTabSlug,
  options: { q?: string; preview?: number; sections?: readonly string[]; enabled?: boolean } = {},
) {
  const query = options.q?.trim() ?? '';
  return useQuery({
    queryKey: queryKeys.contentTab(tab, query, options.sections),
    // `preview` is a layout choice: the tab page leaves it unset so the server's per-tab
    // default applies, and a denser surface can ask for a different number.
    queryFn: ({ signal }) =>
      contentApi.tab(tab, {
        q: query || undefined,
        preview: options.preview,
        sections: options.sections,
        signal,
      }),
    staleTime: 60_000,
    enabled: options.enabled ?? true,
    placeholderData: (previous) => previous,
  });
}

export function useSectionItems(
  tab: ContentTabSlug,
  section: string,
  pageSize = 12,
  enabled = true,
) {
  return useInfiniteQuery({
    enabled,
    queryKey: queryKeys.contentSection(tab, section),
    queryFn: ({ pageParam, signal }) =>
      contentApi.sectionPage(tab, section, {
        cursor: pageParam,
        limit: pageSize,
        signal,
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    staleTime: 2 * 60_000,
  });
}
