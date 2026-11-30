import { useState, type ReactNode } from 'react';
import { ArrowUpRight, Download, Heart, Play, Star } from 'lucide-react';
import type { ExternalItem, SectionPresentation } from '@/lib/api/types';
import { cn } from '@/lib/cn';
import { formatCount, formatDate, hostOf } from '@/lib/format';
import { numberMeta, stringListMeta, stringMeta } from '@/lib/sections';
import { ShareButton } from '@/components/share/ShareButton';
import { ShareRail } from '@/components/share/ShareRail';
import { Badge } from '@/components/ui/feedback';

function Stat({ icon: Icon, value }: { icon: typeof Star; value: number | null }) {
  if (value === null) return null;
  return (
    <span className="inline-flex items-center gap-1 font-mono text-[10.5px] text-subtle">
      <Icon size={11} aria-hidden="true" />
      {formatCount(value)}
    </span>
  );
}

function Topic({ children }: { children: string }) {
  return (
    <span className="rounded-full border border-line px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.06em] text-subtle">
      {children}
    </span>
  );
}

/**
 * Shared card frame: the link wraps the content (so text stays selectable) and the share control
 * sits in its own column on the right, so the card is only as tall as its content.
 */
function Shell({
  href,
  title,
  children,
  className,
}: {
  href: string;
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <article
      className={cn(
        'group flex rounded-lg border border-line bg-surface transition-[border-color,box-shadow] hover:border-lineStrong hover:shadow-soft',
        className,
      )}
    >
      <a
        href={href}
        target="_blank"
        rel="noreferrer noopener"
        className="focus-ring min-w-0 flex-1 rounded-l-lg p-4"
      >
        {children}
      </a>
      <ShareRail url={href} title={title} />
    </article>
  );
}

function RepositoryCard({ item }: { item: ExternalItem }) {
  const stars = numberMeta(item.metadata, 'stars');
  const owner = stringMeta(item.metadata, 'owner');
  const name = stringMeta(item.metadata, 'name') ?? item.title;
  const language = stringMeta(item.metadata, 'language');
  const topics = stringListMeta(item.metadata, 'topics').slice(0, 3);

  return (
    <Shell href={item.url} title={item.title}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-mono text-[11px] text-subtle">{owner ?? hostOf(item.url)}</p>
          <h3 className="mt-0.5 truncate text-[15px] font-semibold text-ink transition-colors group-hover:text-accent">
            {name}
          </h3>
        </div>
        <ArrowUpRight
          size={14}
          className="mt-1 shrink-0 text-subtle transition-colors group-hover:text-accent"
          aria-hidden="true"
        />
      </div>

      {item.summary ? (
        <p className="mt-2 line-clamp-2 text-[12.5px] leading-relaxed text-muted">{item.summary}</p>
      ) : null}

      <div className="mt-3 flex flex-wrap items-center gap-2.5">
        <Stat icon={Star} value={stars} />
        {language ? (
          <span className="inline-flex items-center gap-1 font-mono text-[10.5px] text-subtle">
            <span className="h-1.5 w-1.5 rounded-full bg-accent/60" aria-hidden="true" />
            {language}
          </span>
        ) : null}
        {topics.map((topic) => (
          <Topic key={topic}>{topic}</Topic>
        ))}
      </div>
    </Shell>
  );
}

/** Hugging Face models and datasets share a section, so one card covers both. */
function ModelCard({ item }: { item: ExternalItem }) {
  const likes = numberMeta(item.metadata, 'likes');
  const downloads = numberMeta(item.metadata, 'downloads');
  const pipeline = stringMeta(item.metadata, 'pipelineTag');
  const assetKind = stringMeta(item.metadata, 'assetKind');
  const tags = stringListMeta(item.metadata, 'tags').slice(0, 3);

  return (
    <Shell href={item.url} title={item.title}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate font-mono text-[13px] font-medium text-ink transition-colors group-hover:text-accent">
            {item.title}
          </h3>
          {item.author ? (
            <p className="mt-0.5 truncate text-[11.5px] text-subtle">{item.author}</p>
          ) : null}
        </div>
        <Stat icon={Heart} value={likes} />
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        {assetKind ? (
          <Badge tone={assetKind === 'dataset' ? 'neutral' : 'accent'}>
            {assetKind === 'dataset' ? 'Dataset' : 'Model'}
          </Badge>
        ) : null}
        {pipeline ? <Topic>{pipeline.replace(/-/g, ' ')}</Topic> : null}
        {downloads !== null ? (
          <span className="inline-flex items-center gap-1 font-mono text-[10.5px] text-subtle">
            <Download size={10} aria-hidden="true" /> {formatCount(downloads)}
          </span>
        ) : null}
        {tags.map((tag) => (
          <Topic key={tag}>{tag}</Topic>
        ))}
      </div>
    </Shell>
  );
}

function PaperCard({ item }: { item: ExternalItem }) {
  const authors = stringListMeta(item.metadata, 'authors');

  return (
    <Shell href={item.url} title={item.title}>
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-[14.5px] font-medium leading-snug text-ink transition-colors group-hover:text-accent">
          {item.title}
        </h3>
        <span className="mt-0.5 shrink-0 font-mono text-[10px] uppercase tracking-[0.08em] text-subtle">
          {item.publishedAt ? formatDate(item.publishedAt) : ''}
        </span>
      </div>
      {authors.length > 0 ? (
        <p className="mt-1.5 line-clamp-1 text-[11.5px] text-subtle">{authors.join(', ')}</p>
      ) : item.author ? (
        <p className="mt-1.5 text-[11.5px] text-subtle">{item.author}</p>
      ) : null}
      {item.summary ? (
        <p className="mt-2 line-clamp-2 text-[12.5px] leading-relaxed text-muted">{item.summary}</p>
      ) : null}
    </Shell>
  );
}

/**
 * A video is the only card whose artwork carries the item, so it gets the full width of the
 * card and the share control only shares the text row below it. Splitting the card this way
 * keeps the thumbnail as large as the grid allows without a rail running down its side.
 */
function VideoCard({ item }: { item: ExternalItem }) {
  const [failed, setFailed] = useState(false);
  const views = numberMeta(item.metadata, 'views');

  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-line bg-surface transition-[border-color,box-shadow] hover:border-lineStrong hover:shadow-soft">
      {/* The artwork links to the same video as the title below. It is hidden from assistive
          technology and from the tab order so the card is announced once, not twice; the title
          link carries the accessible name. Do not remove these two attributes. */}
      <a
        href={item.url}
        target="_blank"
        rel="noreferrer noopener"
        aria-hidden="true"
        tabIndex={-1}
        className="block"
      >
        {item.imageUrl && !failed ? (
          <div className="relative aspect-video w-full overflow-hidden bg-raised">
            <img
              src={item.imageUrl}
              alt=""
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setFailed(true)}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
            <span className="absolute bottom-2 right-2 rounded bg-black/70 px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.08em] text-white">
              YouTube
            </span>
          </div>
        ) : (
          <div className="flex aspect-video items-center justify-center bg-raised">
            <Play size={20} className="text-subtle" aria-hidden="true" />
          </div>
        )}
      </a>

      <div className="flex items-stretch">
        <a
          href={item.url}
          target="_blank"
          rel="noreferrer noopener"
          className="focus-ring min-w-0 flex-1 rounded-bl-lg p-3.5"
        >
          <h3 className="line-clamp-2 text-[13.5px] font-medium leading-snug text-ink transition-colors group-hover:text-accent">
            {item.title}
          </h3>
          <p className="mt-1 truncate font-mono text-[10.5px] text-subtle">
            {item.author ?? 'YouTube'}
            {views !== null ? ` · ${formatCount(views)} views` : ''}
          </p>
        </a>

        <div className="flex w-9 shrink-0 items-start justify-center pt-3">
          <ShareButton url={item.url} title={item.title} iconOnly />
        </div>
      </div>
    </article>
  );
}

export function TrendingItem({
  item,
  presentation,
}: {
  item: ExternalItem;
  presentation: SectionPresentation;
}) {
  switch (presentation) {
    case 'repository':
      return <RepositoryCard item={item} />;
    case 'model':
      return <ModelCard item={item} />;
    case 'paper':
      return <PaperCard item={item} />;
    case 'video':
      return <VideoCard item={item} />;
    default:
      return (
        <Shell href={item.url} title={item.title}>
          <h3 className="text-[14px] font-medium text-ink">{item.title}</h3>
          <p className="mt-1 text-[12px] text-muted">{item.summary}</p>
        </Shell>
      );
  }
}

