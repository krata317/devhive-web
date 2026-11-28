import { useNavigate } from 'react-router-dom';
import { Inbox, RefreshCw } from 'lucide-react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useFeed } from '@/features/posts/queries';
import { PostComposer } from '@/components/posts/PostComposer';
import { PostCard } from '@/components/posts/PostCard';
import { PageHeader, LoadMore } from '@/components/ui/nav';
import { EmptyState, ErrorState, FeedSkeleton, InlineError } from '@/components/ui/feedback';
import { IconButton } from '@/components/ui/Button';
import { isNetworkError } from '@/lib/api';

export function BuzzPage() {
  useDocumentTitle('Buzz');
  const feed = useFeed();
  const navigate = useNavigate();

  const posts = feed.data?.pages.flatMap((page) => page.items) ?? [];
  const isOffline = feed.isError && isNetworkError(feed.error);

  return (
    <div className="space-y-6">
      <PageHeader
        serif
        eyebrow="Community"
        title="Buzz"
        description="Share ideas, ask technical questions, and discuss what you're building — newest first."
        actions={
          <IconButton
            label="Refresh feed"
            variant="secondary"
            onClick={() => void feed.refetch()}
            disabled={feed.isFetching}
          >
            <RefreshCw size={14} className={feed.isFetching ? 'animate-spin' : undefined} />
          </IconButton>
        }
      />

      <PostComposer onPublished={(id) => navigate(`/posts/${id}`)} />

      {feed.isLoading ? <FeedSkeleton count={4} /> : null}

      {feed.isError && !feed.data ? (
        <ErrorState
          title={isOffline ? 'Unable to load Buzz' : 'Something went wrong'}
          description={
            isOffline
              ? 'Check your internet connection and try again. Any draft you started is saved locally.'
              : 'We could not load the feed. Please try again.'
          }
          onRetry={() => void feed.refetch()}
          offline={isOffline}
        />
      ) : null}

      {feed.data && posts.length === 0 ? (
        <EmptyState
          icon={<Inbox size={20} />}
          title="No posts yet"
          description="It's quiet in here — publish the first post to kick off the conversation."
        />
      ) : null}

      {posts.length > 0 ? (
        <>
          <div className="space-y-3">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>

          {feed.hasNextPage ? (
            <LoadMore
              onClick={() => void feed.fetchNextPage()}
              loading={feed.isFetchingNextPage}
              label="Load older posts"
            />
          ) : (
            <p className="pt-2 text-center font-mono text-[11px] uppercase tracking-[0.1em] text-subtle">
              You&apos;ve reached the end
            </p>
          )}
        </>
      ) : null}

      {feed.isFetchNextPageError ? (
        <InlineError>Unable to load older posts. Please try again.</InlineError>
      ) : null}
    </div>
  );
}
