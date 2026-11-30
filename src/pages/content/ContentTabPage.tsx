import { useState } from 'react';
import { SearchX } from 'lucide-react';
import type { ContentTabSlug } from '@/lib/api/types';
import { isNetworkError } from '@/lib/api';
import { tabBySlug } from '@/lib/sections';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useContentTab } from '@/features/external/queries';
import { PageHeader } from '@/components/ui/nav';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/feedback';
import { SectionNav } from '@/components/external/SectionNav';
import { ContentSectionBlock } from '@/components/external/ContentSection';
import { SearchField } from '@/components/content/SearchField';

function TabSkeleton() {
  return (
    <div className="space-y-10">
      {[0, 1].map((block) => (
        <div key={block} className="space-y-3">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-4 w-64" />
          <div className="grid gap-3 sm:grid-cols-2">
            <Skeleton className="h-28 w-full rounded-lg" />
            <Skeleton className="h-28 w-full rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ContentTabPage({ tab }: { tab: ContentTabSlug }) {
  const definition = tabBySlug(tab);
  useDocumentTitle(definition?.label ?? 'Content');

  const [query, setQuery] = useState('');
  const search = useDebouncedValue(query.trim(), 250);
  const content = useContentTab(tab, { q: search });

  const offline = content.isError && isNetworkError(content.error);
  const sections = content.data?.sections ?? [];
  const searching = search.length > 0;
  const matches = sections.reduce((total, section) => total + section.total, 0);
  const shown = sections.reduce((total, section) => total + section.items.length, 0);

  if (!definition) return null;

  // The API owns the tab copy. The local definition is only the first-paint fallback.
  const label = content.data?.tab.label ?? definition.label;
  const description = content.data?.tab.description ?? definition.description;

  return (
    <div className="space-y-6">
      <PageHeader title={label} description={description} />

      <SearchField
        value={query}
        onChange={setQuery}
        label={`Search ${label}`}
        placeholder={`Search ${label}`}
        busy={content.isFetching && searching}
      />

      <SectionNav tab={tab} sections={definition.sections.map((section) => section.key)} />

      {content.isLoading ? <TabSkeleton /> : null}

      {content.isError ? (
        <ErrorState
          title={offline ? 'Unable to load this tab' : 'Something went wrong'}
          description={
            offline
              ? 'Check your internet connection and try again.'
              : 'We could not load this content. Please try again.'
          }
          onRetry={() => void content.refetch()}
          offline={offline}
        />
      ) : null}

      {/* The visible line only exists when there is something to count. This region always
          exists, so a reader who searches and finds nothing still hears the result. */}
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {searching && !content.isLoading && !content.isError
          ? matches > 0
            ? `${matches} ${matches === 1 ? 'match' : 'matches'} for ${search}`
            : `No matches for ${search}`
          : ''}
      </p>

      {searching && matches > 0 && !content.isLoading && !content.isError ? (
        <p className="text-[12px] text-muted">
          {matches} {matches === 1 ? 'match' : 'matches'} for “{search}”.
          {shown < matches ? ` Showing the first ${shown}.` : ''}
        </p>
      ) : null}

      {!content.isLoading && !content.isError && sections.length === 0 ? (
        searching ? (
          <EmptyState
            icon={<SearchX size={20} />}
            title="No matches"
            description="Try a shorter word, or clear the search to see everything."
          />
        ) : (
          <EmptyState
            icon={<SearchX size={20} />}
            title="Nothing here yet"
          />
        )
      ) : null}

      <div className="space-y-10">
        {sections.map((section) => (
          <ContentSectionBlock
            key={section.key}
            tab={tab}
            section={section}
            lead={!searching}
          />
        ))}
      </div>
    </div>
  );
}
