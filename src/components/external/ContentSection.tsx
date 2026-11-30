import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type {
  ContentSection as ContentSectionData,
  ContentTabSlug,
  SectionPresentation,
} from '@/lib/api/types';
import { TAB_PATHS } from '@/lib/sections';
import { EventCard } from './EventCard';
import { NewsLeadCard, NewsRow } from './NewsCard';
import { PodcastCard } from './PodcastCard';
import { TrendingItem } from './TrendingItem';

/** One renderer per presentation, so a section's card never depends on which tab it is in. */
export function ContentItems({
  presentation,
  sectionKey,
  items,
  lead = false,
}: {
  presentation: SectionPresentation;
  sectionKey: string;
  items: ContentSectionData['items'];
  lead?: boolean;
}) {
  if (presentation === 'article') {
    const [first, ...rest] = items;
    const showLead = lead && first && first.imageUrl;
    const rows = showLead ? rest : items;

    return (
      <div className="space-y-2">
        {showLead ? <NewsLeadCard item={first} /> : null}
        {rows.map((item) => (
          <NewsRow key={item.id} item={item} />
        ))}
      </div>
    );
  }

  if (presentation === 'event') {
    // Events are two-up, like podcasts: the card is wide enough for a title and two lines of
    // description, and four of them fit in two rows instead of one long column.
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <EventCard key={item.id} item={item} section={sectionKey} />
        ))}
      </div>
    );
  }

  if (presentation === 'podcast') {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <PodcastCard key={item.id} item={item} />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {items.map((item) => (
        <TrendingItem key={item.id} item={item} presentation={presentation} />
      ))}
    </div>
  );
}

export function ContentSectionBlock({
  tab,
  section,
  lead = false,
}: {
  tab: ContentTabSlug;
  section: ContentSectionData;
  lead?: boolean;
}) {
  const titleId = `section-title-${section.key}`;

  return (
    <section
      id={`section-${section.key}`}
      className="scroll-mt-24"
      aria-labelledby={titleId}
    >
      <div className="mb-3 flex items-end justify-between gap-3 border-b border-line pb-2.5">
        <div className="min-w-0">
          <h2
            id={titleId}
            className="text-[13px] font-semibold uppercase tracking-[0.1em] text-ink"
          >
            {section.label}
          </h2>
          <p className="mt-1 text-[12px] leading-relaxed text-muted">{section.description}</p>
        </div>
        <Link
          to={`${TAB_PATHS[tab]}/${section.key}`}
          className="focus-ring inline-flex shrink-0 items-center gap-1 text-[11.5px] text-muted transition-colors hover:text-accent"
        >
          View more
          <ArrowRight size={12} aria-hidden="true" />
        </Link>
      </div>

      <ContentItems
        presentation={section.presentation}
        sectionKey={section.key}
        items={section.items}
        lead={lead}
      />
    </section>
  );
}
