import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Code2,
  Compass,
  LayoutGrid,
  MessageSquare,
  Newspaper,
  Shield,
  Users,
} from 'lucide-react';
import type { ContentTabSlug } from '@/lib/api/types';
import { useAuth } from '@/providers/AuthProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { buttonStyles } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { tabBySlug } from '@/lib/sections';
import { cn } from '@/lib/cn';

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

type ShotKey = 'buzz' | ContentTabSlug;

/**
 * The product tour is built from real screenshots rather than live data: the landing page then
 * has nothing to fetch, nothing to go stale, and nothing that changes shape between visits.
 */
const SHOTS: Array<{
  key: ShotKey;
  label: string;
  icon: typeof MessageSquare;
  caption: string;
}> = [
  {
    key: 'buzz',
    label: 'Buzz',
    icon: MessageSquare,
    caption:
      'Questions, answers and strong opinions from people who write software for a living.',
  },
  {
    key: 'discover',
    label: 'Discover',
    icon: Compass,
    caption: tabBySlug('discover')?.description ?? '',
  },
  {
    key: 'technology',
    label: 'Technology',
    icon: Newspaper,
    caption: tabBySlug('technology')?.description ?? '',
  },
  {
    key: 'development',
    label: 'Development',
    icon: Code2,
    caption: tabBySlug('development')?.description ?? '',
  },
  {
    key: 'security',
    label: 'Security',
    icon: Shield,
    caption: tabBySlug('security')?.description ?? '',
  },
];

const SOURCES = [
  'The Verge',
  'Ars Technica',
  'TechCrunch',
  'Hacker News',
  'MIT Technology Review',
  'The Register',
  'Krebs on Security',
  '404 Media',
  'The Pragmatic Engineer',
  'Lobsters',
  'BleepingComputer',
  'InfoQ',
];

const PRINCIPLES = [
  {
    icon: BookOpen,
    title: 'Open to read',
    body: 'Every tab works without an account. Sign in only when you want to join in.',
  },
  {
    icon: LayoutGrid,
    title: 'Nothing reshuffles',
    body: 'Buzz, Discover, Technology, Development and Security. Each keeps its shape from one visit to the next.',
  },
  {
    icon: Users,
    title: 'Written by people',
    body: 'Questions, answers and links from developers who are building something right now.',
  },
];

/**
 * The frame mirrors the product's own navigation, so switching tabs here reads as the same
 * gesture as switching tabs inside the app.
 */
function ProductTour() {
  const [active, setActive] = useState<ShotKey>('discover');
  const { resolvedMode } = useTheme();
  const shot = SHOTS.find((entry) => entry.key === active) ?? SHOTS[0]!;

  // The first screenshot carries the page; the other four in this theme, plus this tab in the
  // other theme, are fetched once the page is idle. Switching tabs or themes is then instant
  // without making the initial load pay for all ten.
  useEffect(() => {
    const other = resolvedMode === 'dark' ? 'light' : 'dark';
    const timer = window.setTimeout(() => {
      for (const entry of SHOTS) {
        if (entry.key === active) continue;
        const image = new Image();
        image.src = `/shots/${resolvedMode}/${entry.key}.webp`;
      }
      const mirror = new Image();
      mirror.src = `/shots/${other}/${active}.webp`;
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [active, resolvedMode]);

  return (
    <div className="relative mt-12 sm:mt-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-6 -top-10 bottom-6 -z-10 rounded-[3rem] bg-accent/[0.07] blur-3xl"
      />

      <Reveal>
        <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-lift">
          <div
            role="tablist"
            aria-label="Tabs"
            className="fade-right no-scrollbar flex items-center gap-1 overflow-x-auto border-b border-line bg-raised/40 px-2 py-2 pr-8"
          >
            {SHOTS.map((entry) => {
              const Icon = entry.icon;
              const selected = entry.key === active;
              return (
                <button
                  key={entry.key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActive(entry.key)}
                  className={cn(
                    'focus-ring inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-[12px] font-medium transition-colors',
                    selected
                      ? 'bg-surface text-ink shadow-soft'
                      : 'text-muted hover:bg-surface/60 hover:text-ink',
                  )}
                >
                  <Icon
                    size={13}
                    className={selected ? 'text-accent' : 'text-subtle'}
                    aria-hidden="true"
                  />
                  {entry.label}
                </button>
              );
            })}
          </div>

          <div className="aspect-[16/10] bg-canvas">
            <img
              key={`${shot.key}-${resolvedMode}`}
              src={`/shots/${resolvedMode}/${shot.key}.webp`}
              alt={`The ${shot.label} tab in DevHive`}
              width={1440}
              height={900}
              className="h-full w-full object-cover object-top"
            />
          </div>
        </div>
      </Reveal>

      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <p className="max-w-xl text-[13px] leading-relaxed text-muted">{shot.caption}</p>
        <Link
          to={`/${shot.key}`}
          className="focus-ring inline-flex shrink-0 items-center gap-1 rounded text-[12.5px] font-medium text-accent transition-colors hover:text-ink"
        >
          Open {shot.label}
          <ArrowRight size={13} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

export function LandingPage() {
  useDocumentTitle();
  useSpotlight();
  const { isAuthenticated } = useAuth();

  return (
    <div>
      <section className="relative overflow-hidden border-b border-line">
        <div className="hero-wash pointer-events-none absolute inset-0" aria-hidden="true" />
        <div
          className="hero-grid pointer-events-none absolute inset-0 opacity-60"
          aria-hidden="true"
        />

        <div className="relative mx-auto w-full max-w-6xl px-4 pb-16 pt-16 text-center sm:px-6 sm:pt-20 lg:px-8 lg:pt-24">
          <p className="eyebrow">For people who build</p>

          <h1 className="display mx-auto mt-5 max-w-3xl text-[clamp(2.75rem,7vw,5rem)]">
            Everything worth your time.
            <span className="text-accent"> Nothing else.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-[15px] leading-[1.75] text-muted">
            Conversations with people who build, the reporting that matters, the projects gaining
            momentum, and the events worth planning around — gathered in one place.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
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
                <Link to="/buzz" className={buttonStyles({ variant: 'secondary', size: 'lg' })}>
                  Read without an account
                </Link>
              </>
            )}
          </div>

          <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.12em] text-subtle">
            Free to read · Free to join · Nothing promoted
          </p>

          <ProductTour />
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
          <div className="max-w-2xl">
            <p className="eyebrow">Five rooms, one door</p>
            <h2 id="sections-heading" className="display mt-4 text-[clamp(2rem,4vw,3rem)]">
              A short list, kept short.
            </h2>
            <p className="mt-3 max-w-xl text-[14px] leading-relaxed text-muted">
              No infinite scroll, no recommendations, no reason to stay longer than you meant to.
            </p>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {PRINCIPLES.map((principle, index) => {
            const Icon = principle.icon;
            return (
              <Reveal key={principle.title} delay={index * 60} className="h-full">
                <article className="panel panel-hover spotlight flex h-full flex-col p-5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-raised/60 text-accent">
                    <Icon size={16} strokeWidth={1.9} aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-[14.5px] font-semibold tracking-[-0.01em] text-ink">
                    {principle.title}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
                    {principle.body}
                  </p>
                </article>
              </Reveal>
            );
          })}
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
