import type { ReactNode } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/cn';
import { useContentTab } from '@/features/external/queries';
import { usePost } from '@/features/posts/queries';
import { useProfile } from '@/features/users/queries';
import type { ContentTabSlug, ExternalItem } from '@/lib/api/types';
import { Avatar } from '@/components/ui/Avatar';
import { FollowButton } from '@/components/users/FollowButton';
import { Skeleton } from '@/components/ui/feedback';
import { SectionJumpNav } from '@/components/external/SectionJumpNav';
import { NewsCompactRow } from '@/components/external/NewsCard';
import { CONTENT_TABS, TAB_PATHS, platformLabel, tabBySlug } from '@/lib/sections';
import { formatCount, formatDayNumber, formatMonth, formatTime } from '@/lib/format';

function RailCard({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="card p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="stat-label">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function ViewMore({ to, label }: { to: string; label: string }) {
  return (
    <Link
      to={to}
      className="focus-ring inline-flex items-center gap-1 rounded text-[11px] font-medium text-muted transition-colors hover:text-accent"
    >
      {label}
      <ArrowRight size={11} aria-hidden="true" />
    </Link>
  );
}

function SectionRail({ tab }: { tab: ContentTabSlug }) {
  const definition = tabBySlug(tab);
  if (!definition) return null;

  return (
    <RailCard title="Jump to section">
      <SectionJumpNav tab={tab} sections={definition.sections.map((section) => section.key)} />
    </RailCard>
  );
}

const sectionItems = (
  data: { sections: Array<{ key: string; items: ExternalItem[] }> } | undefined,
  key: string,
): ExternalItem[] => data?.sections.find((section) => section.key === key)?.items ?? [];

function LatestNewsRail() {
  const content = useContentTab('technology', { sections: ['news'], preview: 3 });
  const items = sectionItems(content.data, 'news');

  if (content.isLoading) {
    return (
      <RailCard title="Latest news">
        <div className="space-y-2.5">
          {[0, 1, 2].map((index) => (
            <Skeleton key={index} className="h-9 w-full" />
          ))}
        </div>
      </RailCard>
    );
  }

  if (items.length === 0) {
    return (
      <RailCard title="Latest news">
        <p className="text-[12.5px] leading-relaxed text-muted">
          Today&apos;s stories are still arriving.
        </p>
      </RailCard>
    );
  }

  return (
    <RailCard title="Latest news" action={<ViewMore to="/technology" label="See all" />}>
      <div className="divide-y divide-line">
        {items.map((item) => (
          <NewsCompactRow key={item.id} item={item} />
        ))}
      </div>
    </RailCard>
  );
}

function UpcomingEventsRail() {
  const content = useContentTab('discover');
  const now = Date.now();

  const upcoming = ['hackathons', 'contests', 'ctf']
    .flatMap((key) => sectionItems(content.data, key))
    .filter((item) => {
      const end = item.endsAt ? new Date(item.endsAt).getTime() : null;
      return end === null || end > now;
    })
    .sort((a, b) => {
      const aStart = a.startsAt ? new Date(a.startsAt).getTime() : Number.MAX_SAFE_INTEGER;
      const bStart = b.startsAt ? new Date(b.startsAt).getTime() : Number.MAX_SAFE_INTEGER;
      return aStart - bStart;
    })
    .slice(0, 3);

  if (content.isLoading) {
    return (
      <RailCard title="Coming up">
        <div className="space-y-2.5">
          {[0, 1, 2].map((index) => (
            <Skeleton key={index} className="h-8 w-full" />
          ))}
        </div>
      </RailCard>
    );
  }

  if (upcoming.length === 0) {
    return (
      <RailCard title="Coming up">
        <p className="text-[12.5px] leading-relaxed text-muted">
          Nothing on the calendar just yet.
        </p>
      </RailCard>
    );
  }

  return (
    <RailCard title="Coming up" action={<ViewMore to="/discover" label="See all" />}>
      <ul className="space-y-2.5">
        {upcoming.map((item) => (
          <li key={item.id}>
            <a
              href={item.url}
              target="_blank"
              rel="noreferrer noopener"
              className="focus-ring group flex items-start gap-2.5 rounded-lg p-1 transition-colors hover:bg-raised"
            >
              <span className="flex w-9 shrink-0 flex-col items-center rounded-lg border border-line bg-raised py-1">
                <span className="font-mono text-[12px] font-semibold leading-none tabular-nums text-ink">
                  {item.startsAt ? formatDayNumber(item.startsAt) : '–'}
                </span>
                <span className="mt-0.5 font-mono text-[8.5px] uppercase leading-none text-subtle">
                  {item.startsAt ? formatMonth(item.startsAt) : ''}
                </span>
              </span>
              <span className="min-w-0">
                <span className="line-clamp-2 text-[12.5px] font-medium leading-snug text-ink group-hover:text-accent">
                  {item.title}
                </span>
                <span className="mt-0.5 block font-mono text-[10px] uppercase tracking-[0.06em] text-subtle">
                  {platformLabel(item.metadata?.platform) ?? 'Event'}
                  {item.startsAt ? ` · ${formatTime(item.startsAt)}` : ''}
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </RailCard>
  );
}

function AuthorRail({ postId }: { postId: string }) {
  const post = usePost(postId);
  const author = post.data?.author;
  const profile = useProfile(author?.username ?? undefined);

  if (!author || author.deleted || !author.username) return null;

  return (
    <RailCard title="About the author">
      <div className="flex items-start gap-3">
        <Avatar src={author.avatarUrl} name={author.displayName} size="lg" ring />
        <div className="min-w-0">
          <Link
            to={`/users/${author.username}`}
            className="focus-ring block truncate text-[14px] font-semibold text-ink hover:text-accent"
          >
            {author.displayName}
          </Link>
          <p className="truncate font-mono text-[11.5px] text-subtle">@{author.username}</p>
        </div>
      </div>
      {profile.data?.about ? (
        <p className="mt-3 line-clamp-4 text-[12.5px] leading-relaxed text-muted">
          {profile.data.about}
        </p>
      ) : null}
      <div className="mt-3.5 flex items-center justify-between gap-3 border-t border-line pt-3">
        <div className="flex gap-4 font-mono text-[10.5px] uppercase tracking-[0.06em] tabular-nums text-subtle">
          <span>{formatCount(profile.data?.stats.followers ?? null)} followers</span>
          <span>{formatCount(profile.data?.stats.posts ?? 0)} posts</span>
        </div>
        {profile.data && !profile.data.viewer.isSelf ? (
          <FollowButton
            username={author.username}
            isFollowing={profile.data.viewer.isFollowing}
            size="sm"
          />
        ) : null}
      </div>
    </RailCard>
  );
}

const activeTab = (pathname: string): ContentTabSlug | null =>
  CONTENT_TABS.find(
    (tab) => pathname === TAB_PATHS[tab.slug] || pathname.startsWith(`${TAB_PATHS[tab.slug]}/`),
  )?.slug ?? null;

export function RightRail() {
  const { pathname } = useLocation();
  const params = useParams();

  if (
    pathname.startsWith('/settings') ||
    pathname.startsWith('/notifications') ||
    pathname.startsWith('/login') ||
    pathname.startsWith('/register') ||
    pathname.startsWith('/forgot-password') ||
    pathname.startsWith('/appeals') ||
    pathname.startsWith('/terms') ||
    pathname.startsWith('/privacy') ||
    pathname.startsWith('/admin')
  ) {
    return null;
  }

  const tab = activeTab(pathname);
  let content: ReactNode = null;

  if (pathname === '/buzz' || pathname === '/') {
    content = (
      <>
        <LatestNewsRail />
        <UpcomingEventsRail />
      </>
    );
  } else if (tab) {
    content = <SectionRail tab={tab} />;
  } else if (pathname.startsWith('/posts/') && params.id) {
    content = <AuthorRail postId={params.id} />;
  }

  if (!content) return null;

  return (
    <aside
      className={cn(
        'sticky top-0 hidden h-screen w-[316px] shrink-0 overflow-y-auto border-l border-line px-5 py-6 xl:block',
      )}
    >
      <div className="space-y-4">{content}</div>
    </aside>
  );
}
