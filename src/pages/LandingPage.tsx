import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useEffect, type ReactNode } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  Compass,
  MessageSquare,
  Newspaper,
  Shield,
} from 'lucide-react';
import { postsApi } from '@/lib/api';
import type { ContentTabSlug, ExternalItem } from '@/lib/api/types';
import { useContentTab } from '@/features/external/queries';
import { useAuth } from '@/providers/AuthProvider';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { buttonStyles } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/feedback';
import { Reveal } from '@/components/ui/Reveal';
import { cleanText, formatCount, formatDate, hostOf } from '@/lib/format';
import { platformLabel, tabBySlug } from '@/lib/sections';
import { cn } from '@/lib/cn';

const PANEL = 'panel panel-hover spotlight group relative flex h-full flex-col p-5 sm:p-6';

/**
 * Feeds the pointer position to every `.spotlight` surface so the highlight follows the cursor
 * (the Magic UI Spotlight Card behaviour, without wrapping each card in its own listener).
 */
function useSpotlight() {
  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      const surface = target?.closest?.('.spotlight') as HTMLElement | null;
      if (!surface) return;
      const rect = surface.getBoundingClientRect();
      surface.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      surface.style.setProperty('--my', `${event.clientY - rect.top}px`);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);
}

function PanelHeader({ label, icon: Icon }: { label: string; icon: typeof MessageSquare }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-line bg-raised/60 text-accent">
        <Icon size={15} strokeWidth={1.9} aria-hidden="true" />
      </span>
      <span className="text-[13px] font-semibold tracking-[-0.005em] text-ink">{label}</span>
    </div>
  );
}

function PanelLink({ to, label }: { to: string; label: string }) {
  return (
    <Link
      to={to}
      className="focus-ring mt-5 inline-flex w-fit items-center gap-1.5 rounded-md text-[12.5px] font-medium text-muted transition-colors hover:text-accent"
    >
      Open {label}
      <ArrowRight
        size={13}
        aria-hidden="true"
        className="transition-transform duration-200 ease-out group-hover:translate-x-0.5"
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
        <PanelHeader label="Buzz" icon={MessageSquare} />

        <PanelDescription>
          Questions, answers and strong opinions from people who write software for a living.
        </PanelDescription>

        <div className="mt-5 flex flex-1 flex-col">
          {feed.isLoading ? (
            <ListSkeleton rows={2} />
          ) : items.length === 0 ? (
            <p className="rounded-xl border border-line bg-canvas/60 px-3.5 py-4 text-[12.5px] leading-relaxed text-muted">
              The first conversation is still unwritten.
            </p>
          ) : (
            <ul className="grid content-start gap-2 sm:grid-cols-2">
              {items.map((post) => (
                <li key={post.id}>
                  <Link
                    to={`/posts/${post.id}`}
                    className="focus-ring group/post flex h-full flex-col rounded-xl border border-line bg-canvas/50 p-3 transition-[border-color,background-color] duration-200 hover:border-lineStrong hover:bg-surface"
                  >
                    <p className="line-clamp-2 text-[12.5px] font-medium leading-snug text-ink transition-colors group-hover/post:text-accent">
                      {post.title}
                    </p>
                    <p className="mt-auto flex flex-wrap items-center gap-x-1.5 gap-y-0.5 pt-2.5 font-mono text-[9.5px] uppercase tracking-[0.06em] tabular-nums text-subtle">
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

/* ------------------------------------------------------------- content tab */

const TAB_ICONS: Record<ContentTabSlug, typeof MessageSquare> = {
  discover: Compass,
  technology: Newspaper,
  development: Code2,
  cybersecurity: Shield,
};

const itemMeta = (item: ExternalItem): string => {
  if (item.startsAt) return formatDate(item.startsAt);
  return platformLabel(item.metadata?.platform) ?? hostOf(item.url);
};

function TabPanel({
  tab,
  className,
  delay,
}: {
  tab: ContentTabSlug;
  className?: string;
  delay?: number;
}) {
  const definition = tabBySlug(tab);
  const content = useContentTab(tab);
  const section = content.data?.sections.find((entry) => entry.items.length > 0);
  const items = section?.items.slice(0, 3) ?? [];

  if (!definition) return null;

  return (
    <Reveal className={className} delay={delay}>
      <article className={PANEL}>
        <PanelHeader label={definition.label} icon={TAB_ICONS[tab]} />

        <PanelDescription>{definition.description}</PanelDescription>

        <div className="mt-4 flex-1">
          {content.isLoading ? (
            <ListSkeleton />
          ) : items.length === 0 ? (
            <p className="text-[12.5px] leading-relaxed text-muted">
              Nothing here just yet — this tab fills up as sources publish.
            </p>
          ) : (
            <>
              {section ? (
                <p className="mb-2 font-mono text-[9.5px] uppercase tracking-[0.12em] text-subtle">
                  {section.label}
                </p>
              ) : null}
              <ul className="divide-y divide-line">
                {items.map((item) => (
                  <li key={item.id}>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="focus-ring group/row flex items-baseline gap-3 rounded-sm py-2.5"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-2 block text-[12.5px] leading-snug text-ink transition-colors group-hover/row:text-accent">
                          {cleanText(item.title)}
                        </span>
                        <span className="mt-0.5 block font-mono text-[9.5px] uppercase tracking-[0.06em] text-subtle">
                          {itemMeta(item)}
                        </span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <PanelLink to={`/${tab}`} label={definition.label} />
      </article>
    </Reveal>
  );
}

/* ------------------------------------------------------------------- hero */

const PILLARS = [
  { label: 'Buzz', detail: 'Talk shop with people who ship', icon: MessageSquare, to: '/buzz' },
  {
    label: 'Discover',
    detail: 'Events, video, open source, podcasts',
    icon: Compass,
    to: '/discover',
  },
  {
    label: 'Technology',
    detail: 'The industry, as it is reported',
    icon: Newspaper,
    to: '/technology',
  },
  {
    label: 'Development',
    detail: 'How systems actually get built',
    icon: Code2,
    to: '/development',
  },
  {
    label: 'Cybersecurity',
    detail: 'What defenders are seeing',
    icon: Shield,
    to: '/cybersecurity',
  },
];

function HeroCard() {
  return (
    <div className="relative">
      <div className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-br from-accent/12 via-transparent to-accent2/10 blur-2xl" />
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <span className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-subtle">
            What&apos;s inside
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-subtle">
            <span className="h-1.5 w-1.5 rounded-full bg-up" aria-hidden="true" />
            Open
          </span>
        </div>
        <ul className="divide-y divide-line">
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.label}>
                <Link
                  to={item.to}
                  className="focus-ring group flex items-center gap-3.5 px-5 py-3.5 transition-colors hover:bg-raised/50"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line bg-raised/50 text-accent transition-colors group-hover:border-accent/30 group-hover:bg-accent/[0.07]">
                    <Icon size={16} strokeWidth={1.9} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-semibold text-ink">{item.label}</span>
                    <span className="block truncate text-[12px] text-muted">{item.detail}</span>
                  </span>
                  <ArrowRight
                    size={14}
                    className="shrink-0 text-subtle transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-accent"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

const SOURCES = [
  'The Verge',
  'TechCrunch',
  'The Register',
  'Ars Technica',
  'Hacker News',
  'Lobsters',
  'GitHub',
  'Hugging Face',
  'arXiv',
  'Martin Fowler',
  'Cloudflare',
  'OpenAI',
  'DeepMind',
  'BleepingComputer',
  'Krebs on Security',
  'CISA',
  'The Changelog',
  'Syntax',
  'LeetCode',
  'CTFtime',
];

/* ------------------------------------------------------------------- page */

export function LandingPage() {
  useDocumentTitle();
  const { isAuthenticated } = useAuth();
  useSpotlight();

  return (
    <div>
      <section className="relative overflow-hidden border-b border-line">
        <div className="hero-wash pointer-events-none absolute inset-0" aria-hidden="true" />
        <div
          className="hero-grid pointer-events-none absolute inset-0 opacity-60"
          aria-hidden="true"
        />

        <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-4 pb-16 pt-16 sm:px-6 sm:pb-20 sm:pt-20 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:px-8 lg:pb-24 lg:pt-28">
          <div>
            <p className="eyebrow">For people who build</p>

            <h1 className="display mt-5 text-[clamp(3rem,7.5vw,5.25rem)]">
              Everything worth
              <br />
              your time.
              <span className="text-accent"> Nothing else.</span>
            </h1>

            <p className="mt-6 max-w-lg text-[15px] leading-[1.75] text-muted">
              Conversations with people who build, the reporting that matters, the projects gaining
              momentum, and the events worth planning around — gathered in one place.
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
                    Join DevHive
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                  <Link to="/login" className={buttonStyles({ variant: 'secondary', size: 'lg' })}>
                    Sign in
                  </Link>
                </>
              )}
            </div>

            <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.12em] text-subtle">
              Free to join · Nothing ranked · Nothing promoted
            </p>
          </div>

          <HeroCard />
        </div>
      </section>

      <div className="border-b border-line bg-surface/40">
        <div className="mx-auto flex w-full max-w-6xl items-center gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <span className="shrink-0 font-mono text-[9.5px] font-medium uppercase tracking-[0.14em] text-subtle">
            Reporting from
          </span>
          <div className="edge-fade relative min-w-0 flex-1 overflow-hidden">
            <div className="flex w-max animate-marquee items-center gap-8 hover:[animation-play-state:paused]">
              {[...SOURCES, ...SOURCES].map((name, index) => (
                <span
                  key={`${name}-${index}`}
                  className="whitespace-nowrap text-[12px] text-muted/80"
                >
                  {name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <section
        id="sections"
        aria-labelledby="sections-heading"
        className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 pt-16 sm:px-6 lg:px-8 lg:pt-24"
      >
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="eyebrow">Four rooms, one door</p>
              <h2 id="sections-heading" className="display mt-4 text-[clamp(2rem,4vw,3rem)]">
                A short list, kept short.
              </h2>
              <p className="mt-3 max-w-xl text-[14px] leading-relaxed text-muted">
                No infinite scroll, no recommendations, no reason to stay longer than you meant to.
              </p>
            </div>
          </div>
        </Reveal>

        <div className="mt-9 grid gap-4 md:grid-cols-2 lg:grid-cols-12">
          <BuzzPanel className="md:col-span-2 lg:col-span-7" />
          <TabPanel tab="discover" className="md:col-span-2 lg:col-span-5" delay={60} />
          <TabPanel tab="technology" className="md:col-span-1 lg:col-span-4" delay={40} />
          <TabPanel tab="development" className="md:col-span-1 lg:col-span-4" delay={80} />
          <TabPanel tab="cybersecurity" className="md:col-span-2 lg:col-span-4" delay={120} />
        </div>
      </section>

      <section className="mx-auto mt-16 w-full max-w-6xl px-4 sm:px-6 lg:mt-24 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-line bg-surface px-6 py-12 shadow-soft sm:px-12 sm:py-16">
            <div
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_120%_at_0%_0%,rgb(var(--accent)/0.10),transparent_60%)]"
              aria-hidden="true"
            />
            <div className="relative flex flex-wrap items-end justify-between gap-8">
              <div className="max-w-xl">
                <p className="eyebrow">Come in</p>
                <h2 className="display mt-4 text-[clamp(2rem,4vw,3rem)]">
                  Bring what you&apos;re working on.
                </h2>
                <p className="mt-3 text-[14px] leading-relaxed text-muted">
                  Ask the question you&apos;ve been stuck on. Answer someone else&apos;s. Read
                  something good and close the tab.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Link
                  to={isAuthenticated ? '/buzz' : '/register'}
                  className={buttonStyles({ variant: 'primary', size: 'md' })}
                >
                  {isAuthenticated ? 'Write a post' : 'Create your account'}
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
              <p className="relative mt-8 text-[11.5px] leading-relaxed text-subtle">
                By creating an account you agree to our{' '}
                <Link to="/terms" className="link-quiet">
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link to="/privacy" className="link-quiet">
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
