import { Link, useParams } from 'react-router-dom';
import { Compass } from 'lucide-react';
import type { ContentTabSlug } from '@/lib/api/types';
import { isNetworkError } from '@/lib/api';
import { sectionOf, TAB_PATHS, tabBySlug } from '@/lib/sections';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useSectionItems } from '@/features/external/queries';
import { LoadMore, PageHeader } from '@/components/ui/nav';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/feedback';
import { buttonStyles } from '@/components/ui/Button';
import { SectionNav } from '@/components/external/SectionNav';
import { ContentItems } from '@/components/external/ContentSection';

export function ContentSectionPage({ tab }: { tab: ContentTabSlug }) {
  const params = useParams();
  const sectionKey = params.section ?? '';
  const definition = tabBySlug(tab);
  const section = sectionOf(tab, sectionKey);

  useDocumentTitle(section ? section.label : 'Not found');

  const items = useSectionItems(tab, sectionKey, 12, Boolean(section));
  const offline = items.isError && isNetworkError(items.error);
  const list = items.data?.pages.flatMap((page) => page.items) ?? [];

  if (!definition) return null;

  // An unknown section keeps the tab around it, so the reader can pick another one instead of
  // landing on a dead end.
  if (!section) {
    return (
      <div className="space-y-6">
        <PageHeader title={definition.label} description={definition.description} />
        <SectionNav tab={tab} sections={definition.sections.map((entry) => entry.key)} />
        <EmptyState
          icon={<Compass size={20} />}
          title="That section does not exist"
          description="Pick one from the list above."
          action={
            <Link
              to={TAB_PATHS[tab]}
              className={buttonStyles({ variant: 'secondary', size: 'sm' })}
            >
              Back to {definition.label}
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title={section.label} description={section.description} />

      <SectionNav tab={tab} sections={definition.sections.map((entry) => entry.key)} />

      {items.isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-48 w-full rounded-xl" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
      ) : null}

      {items.isError ? (
        <ErrorState
          title={offline ? 'Unable to load this section' : 'Something went wrong'}
          description={
            offline
              ? 'Check your internet connection and try again.'
              : 'We could not load this content. Please try again.'
          }
          onRetry={() => void items.refetch()}
          offline={offline}
        />
      ) : null}

      {items.data && list.length === 0 ? (
        <EmptyState
          icon={<Compass size={20} />}
          title="Nothing here yet"
        />
      ) : null}

      {list.length > 0 ? (
        <ContentItems
          presentation={section.presentation}
          sectionKey={section.key}
          items={list}
          lead
        />
      ) : null}

      {items.hasNextPage ? (
        <LoadMore
          onClick={() => void items.fetchNextPage()}
          loading={items.isFetchingNextPage}
        />
      ) : null}
    </div>
  );
}
