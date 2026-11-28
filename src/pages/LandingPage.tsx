import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  MessageSquare,
  Mic,
  Newspaper,
  TrendingUp,
} from 'lucide-react';
import { postsApi } from '@/lib/api';
import type { ExternalItem } from '@/lib/api/types';
import { useSections } from '@/features/external/queries';
import { useAuth } from '@/providers/AuthProvider';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { buttonStyles } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/feedback';
import { Reveal } from '@/components/ui/Reveal';
import { PodcastArtworkFallback } from '@/components/external/PodcastCard';
import { cleanText, formatCount, formatDuration, hostOf } from '@/lib/format';
import { numberMeta, stringMeta } from '@/lib/sections';
import { eventStatusLabel } from '@/components/external/EventCard';
import { cn } from '@/lib/cn';

const PANEL = 'panel panel-hover group relative flex h-full flex-col overflow-hidden p-5 sm:p-6';

function PanelHeader({
  index,
  label,
  icon: Icon,
}: {
  index: string;
  label: string;
  icon: typeof MessageSquare;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="inline-flex items-center gap-2.5 text-[12px] font-semibold uppercase tracking-[0.08em] text-ink">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-line bg-raised text-accent">
          <Icon size={14} aria-hidden="true" />
        </span>
        {label}
      </span>
      <span className="font-mono text-[10.5px] tracking-[0.14em] text-subtle">{index}</span>
    </div>
  );
}

function PanelLink({ to, label }: { to: string; label: string }) {
  return (
    <Link
      to={to}
      className="focus-ring mt-5 inline-flex w-fit items-center gap-1.5 rounded-md text-[13px] font-medium text-accent transition-colors hover:text-ink"
    >
      Explore {label}
      <ArrowRight
        size={13}
        aria-hidden="true"
        className="transition-transform duration-150 ease-out group-hover:translate-x-0.5"
      />
    </Link>
  );
}

function PanelDescription({ children }: { children: ReactNode }) {
  return <p className="mt-2.5 text-[13px] leading-relaxed text-muted">{children}</p>;
}

function ListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="space-y-1.5">
          <Skeleton className="h-3 w-4/5" />
          <Skeleton className="h-2 w-1/3" />
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------- buzz */

function BuzzPanel({ className }: { className?: string }) {
  const feed = useQuery({
    queryKey: ['landing-feed'],
    queryFn: () => postsApi.feed({ limit: 6 }),
    staleTime: 60_000,
  });

  const items = feed.data?.items ?? [];

  return (
    <Reveal className={className}>
      <article className={cn(PANEL, 'panel-accent')}>
        <PanelHeader index="01" label="Buzz" icon={MessageSquare} />

        <PanelDescription>
          Ask real engineering questions, share architecture decisions, and swap notes with peers —
          always in chronological order.
        </PanelDescription>

        <div className="mt-5 flex flex-1 flex-col">
          {feed.isLoading ? (
            <ListSkeleton rows={2} />
          ) : items.length === 0 ? (
            <p className="rounded-xl border border-dashed border-line px-3.5 py-4 text-[12.5px] leading-relaxed text-muted">
              No discussions yet — sign up and start the first thread.
            </p>
          ) : (
            <ul className="grid content-start gap-2.5 sm:grid-cols-2">
              {items.map((post) => (
                <li key={post.id}>
                  <Link
                    to={`/posts/${post.id}`}
                    className="focus-ring group/post flex h-full flex-col rounded-xl border border-line bg-canvas/70 p-3 transition-all duration-150 hover:border-lineStrong hover:bg-surface"
                  >
                    <p className="line-clamp-2 text-[13px] font-medium leading-snug text-ink transition-colors group-hover/post:text-accent">
                      {post.title}
                    </p>
                    <p className="mt-auto flex flex-wrap items-center gap-x-1.5 gap-y-0.5 pt-2.5 font-mono text-[10px] uppercase tracking-[0.06em] tabular-nums text-subtle">
                      <span className="max-w-[8.5rem] truncate">{post.author.displayName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatCount(post.score)} pts</span>
                      <span aria-hidden="true">·</span>
                      <span>{post.replyCount} replies</span>
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <PanelLink to="/buzz" label="Buzz" />
      </article>
    </Reveal>
  );
}

/* ------------------------------------------------------------------- news */

function NewsPanel({ className }: { className?: string }) {
  const news = useSections('news');
  const items = news.data?.flatMap((section) => section.items).slice(0, 3) ?? [];
  const [feature, ...rest] = items;

  return (
    <Reveal className={className} delay={60}>
      <article className={PANEL}>
        <PanelHeader index="02" label="News" icon={Newspaper} />

        <PanelDescription>
          Industry coverage from trusted tech publications across five curated beats, linking
          straight to the source.
        </PanelDescription>

        <div className="mt-4 flex-1">
          {news.isLoading ? (
            <ListSkeleton />
          ) : !feature ? (
            <p className="rounded-xl border border-dashed border-line px-3.5 py-4 text-[12.5px] leading-relaxed text-muted">
              Latest stories are syncing now.
            </p>
          ) : (
            <>
              <a
                href={feature.url}
                target="_blank"
                rel="noreferrer noopener"
                className="focus-ring group/news block overflow-hidden rounded-xl border border-line transition-colors hover:border-lineStrong"
              >
                {feature.imageUrl ? (
                  <span className="block h-28 overflow-hidden bg-raised sm:h-32">
                    <img
                      src={feature.imageUrl}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover/news:scale-[1.03]"
                    />
                  </span>
                ) : null}
                <span className="block bg-surface p-3.5">
                  <span className="block text-[14.5px] font-semibold leading-snug text-ink transition-colors group-hover/news:text-accent">
                    {cleanText(feature.title)}
                  </span>
                  <span className="mt-1.5 block font-mono text-[10px] uppercase tracking-[0.08em] text-subtle">
                    {cleanText(feature.author) || hostOf(feature.url)}
                  </span>
                </span>
              </a>

              {rest.length > 0 ? (
                <ul className="mt-2.5 divide-y divide-line">
                  {rest.map((item) => (
                    <li key={item.id}>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="focus-ring group/row flex items-baseline gap-3 rounded-sm py-2.5"
                      >
                        <span className="line-clamp-2 flex-1 text-[12.5px] leading-snug text-ink transition-colors group-hover/row:text-accent">
                          {cleanText(item.title)}
                        </span>
                        <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.06em] text-subtle">
                          {hostOf(item.url)}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </>
          )}
        </div>

        <PanelLink to="/news" label="News" />
      </article>
    </Reveal>
  );
}

/* --------------------------------------------------------------- trending */

function TrendingPanel({ className }: { className?: string }) {
  const trending = useSections('trending');
  const section =
    trending.data?.find((entry) => entry.section === 'repositories') ?? trending.data?.[0];
  const items = section?.items.slice(0, 3) ?? [];

  return (
    <Reveal className={className} delay={40}>
      <article className={PANEL}>
        <PanelHeader index="03" label="Trending" icon={TrendingUp} />

        <PanelDescription>
          Fast-rising repositories, AI models, datasets, and research papers worth bookmarking.
        </PanelDescription>

        <div className="mt-4 flex-1">
          {trending.isLoading ? (
            <ListSkeleton />
          ) : items.length === 0 ? (
            <p className="text-[12.5px] leading-relaxed text-muted">
              Trending projects are updating.
            </p>
          ) : (
            <ol className="divide-y divide-line">
              {items.map((item, index) => {
                const stars = numberMeta(item.metadata, 'stars');
                const language = stringMeta(item.metadata, 'language');
                return (
                  <li key={item.id}>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="focus-ring group/rank flex items-baseline gap-3 rounded-sm py-2.5"
                    >
                      <span className="w-4 shrink-0 font-mono text-[11px] tabular-nums text-subtle">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-mono text-[12.5px] font-medium text-ink transition-colors group-hover/rank:text-accent">
                          {item.title}
                        </span>
                        <span className="mt-0.5 block font-mono text-[10px] uppercase tracking-[0.06em] text-subtle">
                          {stars !== null ? `${formatCount(stars)} stars` : 'Trending'}
                          {language ? ` · ${language}` : ''}
                        </span>
                      </span>
                    </a>
                  </li>
                );
              })}
            </ol>
          )}
        </div>

        <PanelLink to="/trending" label="Trending" />
      </article>
    </Reveal>
  );
}

/* ----------------------------------------------------------------- events */

function EventsPanel({ className }: { className?: string }) {
  const events = useSections('events');
  const now = Date.now();
  const items = (events.data ?? [])
    .flatMap((section) => section.items)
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

  return (
    <Reveal className={className} delay={80}>
      <article className={PANEL}>
        <PanelHeader index="04" label="Events" icon={CalendarDays} />

        <PanelDescription>
          Hackathons, coding contests, and CTF competitions sorted by start time.
        </PanelDescription>

        <div className="mt-4 flex-1">
          {events.isLoading ? (
            <ListSkeleton />
          ) : items.length === 0 ? (
            <p className="text-[12.5px] leading-relaxed text-muted">
              No upcoming events right now — new schedules sync hourly.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {items.map((item) => (
                <li key={item.id} className="flex items-start gap-3">
                  <EventDate value={item.startsAt} />
                  <div className="min-w-0 flex-1 pt-0.5">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="focus-ring group/event block rounded-sm"
                    >
                      <span className="line-clamp-2 text-[12.5px] font-medium leading-snug text-ink transition-colors group-hover/event:text-accent">
                        {item.title}
                      </span>
                      <span className="mt-0.5 block font-mono text-[10px] uppercase tracking-[0.06em] text-subtle">
                        {eventStatusLabel(item)}
                      </span>
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <PanelLink to="/events" label="Events" />
      </article>
    </Reveal>
  );
}

function EventDate({ value }: { value: string | null }) {
  const date = value ? new Date(value) : null;
  const valid = date && !Number.isNaN(date.getTime());

  return (
    <div className="flex w-10 shrink-0 flex-col items-center rounded-lg border border-line bg-raised py-1.5 text-center">
      <p className="font-mono text-[13px] font-semibold leading-none tabular-nums text-ink">
        {valid ? new Intl.DateTimeFormat('en', { day: '2-digit' }).format(date) : '--'}
      </p>
      <p className="mt-0.5 font-mono text-[8.5px] uppercase tracking-[0.08em] text-subtle">
        {valid ? new Intl.DateTimeFormat('en', { month: 'short' }).format(date) : ''}
      </p>
    </div>
  );
}

/* --------------------------------------------------------------- podcasts */

function PodcastsPanel({ className }: { className?: string }) {
  const podcasts = useSections('podcasts');
  const items = (podcasts.data ?? [])
    .flatMap((section) => section.items)
    .sort((a, b) => {
      const aTime = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
      const bTime = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
      return bTime - aTime;
    })
    .slice(0, 3);

  return (
    <Reveal className={className} delay={120}>
      <article className={PANEL}>
        <PanelHeader index="05" label="Podcasts" icon={Mic} />

        <PanelDescription>
          In-depth engineering conversations with maintainers, founders, and builders.
        </PanelDescription>

        <div className="mt-4 flex-1">
          {podcasts.isLoading ? (
            <ListSkeleton />
          ) : items.length === 0 ? (
            <p className="text-[12.5px] leading-relaxed text-muted">
              Latest episodes are syncing now.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {items.map((item) => (
                <li key={item.id}>
                  <PodcastRow item={item} />
                </li>
              ))}
            </ul>
          )}
        </div>

        <PanelLink to="/podcasts" label="Podcasts" />
      </article>
    </Reveal>
  );
}

function PodcastRow({ item }: { item: ExternalItem }) {
  const publisher = stringMeta(item.metadata, 'publisher') ?? item.author;
  const duration = formatDuration(numberMeta(item.metadata, 'durationSeconds'));

  return (
    <a
      href={item.url}
      target="_blank"
      rel="noreferrer noopener"
      className="focus-ring group/ep -mx-1.5 flex items-center gap-3 rounded-xl p-1.5 transition-colors hover:bg-raised"
    >
      <span className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-line bg-raised">
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt=""
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        ) : (
          <PodcastArtworkFallback />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-mono text-[9.5px] uppercase tracking-[0.08em] text-subtle">
          {publisher ?? 'Podcast'}
        </span>
        <span className="line-clamp-2 block text-[12.5px] font-medium leading-snug text-ink transition-colors group-hover/ep:text-accent">
          {item.title}
        </span>
        {duration ? (
          <span className="mt-0.5 block font-mono text-[9.5px] uppercase tracking-[0.06em] text-subtle">
            {duration}
          </span>
        ) : null}
      </span>
    </a>
  );
}

/* ------------------------------------------------------------------- hero */

const PILLARS = [
  { label: 'Buzz', detail: 'Chronological engineering threads', icon: MessageSquare, to: '/buzz' },
  { label: 'News', detail: '5 curated tech beats', icon: Newspaper, to: '/news' },
  { label: 'Trending', detail: 'Repos, models, datasets & papers', icon: TrendingUp, to: '/trending' },
  { label: 'Podcasts', detail: 'Shows for software builders', icon: Mic, to: '/podcasts' },
  { label: 'Events', detail: 'Hackathons, contests & CTFs', icon: CalendarDays, to: '/events' },
];

function HeroOverviewCard() {
  return (
    <div className="card overflow-hidden p-5 sm:p-6">
      <div className="flex items-center justify-between border-b border-line pb-3.5">
        <span className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-subtle">
          Inside DevHive
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-up/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-up">
          <span className="h-1.5 w-1.5 rounded-full bg-up" aria-hidden="true" />
          Live feeds
        </span>
      </div>
      <ul className="mt-3 divide-y divide-line">
        {PILLARS.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.label}>
              <Link
                to={item.to}
                className="focus-ring group flex items-center gap-3.5 rounded-lg py-3 transition-colors hover:bg-raised/70 sm:px-2"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-raised text-accent transition-colors group-hover:border-accent/40 group-hover:bg-accent/10">
                  <Icon size={16} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[13.5px] font-semibold text-ink group-hover:text-accent">
                    {item.label}
                  </span>
                  <span className="block truncate text-[12px] text-muted">{item.detail}</span>
                </span>
                <ArrowRight
                  size={14}
                  className="shrink-0 text-subtle transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-accent"
                  aria-hidden="true"
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const SOURCES = [
  'The Verge',
  'TechCrunch',
  'The Register',
  'The Hacker News',
  'arXiv',
  'BleepingComputer',
  'Cloudflare',
  'Netflix TechBlog',
  'GitHub',
  'Hugging Face',
  'Papers with Code',
  'The Changelog',
  'Syntax',
  'freeCodeCamp',
  'LeetCode',
  'Codeforces',
  'CTFtime',
];

/* ------------------------------------------------------------------- page */

export function LandingPage() {
  useDocumentTitle();
  const { isAuthenticated } = useAuth();

  return (
    <div>
      <section className="border-b border-line bg-surface/40">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14 lg:px-8 lg:py-24">
          <div>
            <p className="eyebrow">Built for software engineers</p>

            <h1 className="mt-4 font-serif text-[46px] leading-[0.98] tracking-[-0.03em] text-ink sm:text-[62px] lg:text-[72px]">
              One calm workspace for{' '}
              <span className="text-accent">developer signal</span>.
            </h1>

            <p className="mt-6 max-w-xl text-[15.5px] leading-[1.7] text-muted">
              Follow chronological engineering discussions, curated tech news, trending open-source
              releases, podcasts, and upcoming competitions — without algorithmic noise.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {isAuthenticated ? (
                <Link to="/buzz" className={buttonStyles({ variant: 'primary', size: 'lg' })}>
                  Open Buzz
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              ) : (
                <>
                  <Link to="/register" className={buttonStyles({ variant: 'primary', size: 'lg' })}>
                    Create free account
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                  <Link to="/login" className={buttonStyles({ variant: 'secondary', size: 'lg' })}>
                    Sign in
                  </Link>
                </>
              )}
            </div>
          </div>

          <HeroOverviewCard />
        </div>
      </section>

      <div className="border-b border-line bg-raised/40">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3.5 sm:px-6 lg:px-8">
          <span className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-subtle">
            Indexed sources
          </span>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {SOURCES.map((name) => (
              <span key={name} className="text-[12px] font-medium text-muted">
                {name}
              </span>
            ))}
          </div>
        </div>
      </div>

      <section
        id="sections"
        aria-labelledby="sections-heading"
        className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 pt-14 sm:px-6 lg:px-8 lg:pt-20"
      >
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="eyebrow">Explore the platform</p>
              <h2
                id="sections-heading"
                className="mt-3 font-serif text-[34px] leading-[1.02] tracking-[-0.025em] text-ink sm:text-[46px]"
              >
                Everything worth following, organized cleanly.
              </h2>
              <p className="mt-3 text-[14px] leading-relaxed text-muted">
                Five focused feeds that respect your time — from live community threads to upcoming
                hackathons.
              </p>
            </div>
            <span className="hidden font-mono text-[11px] uppercase tracking-[0.12em] text-subtle sm:block">
              01 — 05
            </span>
          </div>
        </Reveal>

        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-12">
          <BuzzPanel className="md:col-span-2 lg:col-span-7" />
          <NewsPanel className="md:col-span-2 lg:col-span-5" />
          <TrendingPanel className="md:col-span-1 lg:col-span-4" />
          <EventsPanel className="md:col-span-1 lg:col-span-4" />
          <PodcastsPanel className="md:col-span-2 lg:col-span-4" />
        </div>
      </section>

      <section className="mx-auto mt-14 w-full max-w-6xl px-4 sm:px-6 lg:mt-20 lg:px-8">
        <Reveal>
          <div className="panel panel-accent px-6 py-10 sm:px-10 sm:py-12">
            <div className="flex flex-wrap items-end justify-between gap-8">
              <div className="max-w-xl">
                <p className="eyebrow">Get started</p>
                <h2 className="mt-3 font-serif text-[32px] leading-[1.02] tracking-[-0.025em] text-ink sm:text-[42px]">
                  Join the conversation.
                </h2>
                <p className="mt-3 text-[14px] leading-relaxed text-muted">
                  Share what you&apos;re building, ask tough technical questions, and keep up with
                  the developer ecosystem in one place.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Link
                  to={isAuthenticated ? '/buzz' : '/register'}
                  className={buttonStyles({ variant: 'primary', size: 'md' })}
                >
                  {isAuthenticated ? 'Write a post' : 'Create account'}
                </Link>
                {!isAuthenticated ? (
                  <Link to="/login" className={buttonStyles({ variant: 'secondary', size: 'md' })}>
                    Sign in
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                ) : null}
              </div>
            </div>

            {!isAuthenticated ? (
              <p className="mt-6 text-[12px] leading-relaxed text-subtle">
                By creating an account, you agree to our{' '}
                <Link
                  to="/terms"
                  className="text-muted underline underline-offset-2 transition-colors hover:text-ink"
                >
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link
                  to="/privacy"
                  className="text-muted underline underline-offset-2 transition-colors hover:text-ink"
                >
                  Privacy Policy
                </Link>
                .
              </p>
            ) : null}
          </div>
        </Reveal>
      </section>
    </div>
  );
}
