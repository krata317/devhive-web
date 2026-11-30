import { ArrowUpRight, CalendarDays, Clock } from 'lucide-react';
import type { ExternalItem } from '@/lib/api/types';
import { cn } from '@/lib/cn';
import {
  formatDate,
  formatDateRange,
  formatDateTime,
  formatDayNumber,
  formatMonth,
  formatTimeRange,
  formatWeekday,
} from '@/lib/format';
import { platformLabel, stringListMeta, stringMeta } from '@/lib/sections';
import { Badge } from '@/components/ui/feedback';
import { ShareRail } from '@/components/share/ShareRail';

export type EventStatus = 'ongoing' | 'upcoming' | 'undated';

export function eventStatus(item: ExternalItem, now = Date.now()): EventStatus {
  const start = item.startsAt ? new Date(item.startsAt).getTime() : null;
  const end = item.endsAt ? new Date(item.endsAt).getTime() : null;

  if (start === null) return 'undated';
  if (start <= now && (end === null || end > now)) return 'ongoing';
  if (start > now) return 'upcoming';
  return 'undated';
}

/** True when the only date the source publishes is a registration deadline. */
export const isDeadlineEvent = (item: ExternalItem): boolean =>
  stringMeta(item.metadata, 'dateKind') === 'deadline';

/**
 * A contest is a timed round, so its date and its clock time are printed on separate lines —
 * a time read at a glance is the point of the card. Every other event keeps one line, because
 * a multi-day range reads worse when it is split.
 */
const isTimedContest = (section: string): boolean => section === 'contests';

export function EventCard({ item, section }: { item: ExternalItem; section: string }) {
  const status = eventStatus(item);
  const deadline = isDeadlineEvent(item) && item.startsAt !== null;
  const platform = platformLabel(item.metadata?.platform);
  const organizers = stringListMeta(item.metadata, 'organizers');
  const format = stringMeta(item.metadata, 'format');
  const contest = isTimedContest(section);

  return (
    <article
      className={cn(
        'group flex rounded-xl border border-line bg-surface transition-[border-color,box-shadow] hover:border-lineStrong hover:shadow-soft',
        (status === 'ongoing' || deadline) && 'border-l-[3px] border-l-accent',
      )}
    >
      <a
        href={item.url}
        target="_blank"
        rel="noreferrer noopener"
        className="focus-ring grid min-w-0 flex-1 grid-cols-[48px_1fr] gap-3 rounded-l-xl p-3.5"
      >
        {item.startsAt ? (
          <div
            className={cn(
              'flex h-fit flex-col items-center rounded-lg border px-1.5 py-1.5',
              status === 'ongoing' || deadline
                ? 'border-accent/30 bg-accent/8 text-accent'
                : 'border-line bg-raised/60 text-ink',
            )}
          >
            <span className="font-mono text-[9px] uppercase leading-none tracking-[0.1em] opacity-70">
              {formatMonth(item.startsAt)}
            </span>
            <span className="mt-1 font-mono text-[17px] font-medium leading-none">
              {formatDayNumber(item.startsAt)}
            </span>
            <span className="mt-1 font-mono text-[9px] uppercase leading-none tracking-[0.06em] opacity-70">
              {formatWeekday(item.startsAt)}
            </span>
          </div>
        ) : (
          <div className="flex h-fit flex-col items-center justify-center rounded-lg border border-dashed border-line bg-raised/40 px-2 py-3 text-subtle">
            <CalendarDays size={16} aria-hidden="true" />
            <span className="mt-1 font-mono text-[8px] uppercase leading-none tracking-[0.08em]">
              TBA
            </span>
          </div>
        )}

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            {deadline ? <Badge tone="accent">Registration open</Badge> : null}
            {!deadline && status === 'ongoing' ? <Badge tone="accent">Ongoing</Badge> : null}
            {!deadline && status === 'upcoming' ? <Badge tone="neutral">Upcoming</Badge> : null}
            {!deadline && status === 'undated' ? <Badge tone="muted">Date unconfirmed</Badge> : null}
            {platform ? <Badge tone="muted">{platform}</Badge> : null}
            {format ? <Badge tone="muted">{format}</Badge> : null}
          </div>

          <h3 className="mt-1.5 line-clamp-2 text-[14px] font-semibold leading-snug text-ink transition-colors group-hover:text-accent">
            {item.title}
          </h3>

          {contest && item.startsAt ? (
            <div className="mt-1 flex flex-col gap-0.5 text-[12px] leading-snug text-muted">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays size={11} className="shrink-0 text-subtle" aria-hidden="true" />
                {formatDate(item.startsAt, { weekday: 'short' })}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock size={11} className="shrink-0 text-subtle" aria-hidden="true" />
                {formatTimeRange(item.startsAt, item.endsAt)}
              </span>
            </div>
          ) : (
            <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[12px] text-muted">
              <Clock size={11} className="shrink-0 text-subtle" aria-hidden="true" />
              {deadline && item.startsAt
                ? `Registration closes ${formatDateTime(item.startsAt)}`
                : formatDateRange(item.startsAt, item.endsAt)}
            </p>
          )}

          {item.summary ? (
            // Two lines, then the text fades into the card rather than ending in an ellipsis.
            <p className="fade-clamp-2 mt-2 text-[12px] leading-relaxed text-muted">
              {item.summary}
            </p>
          ) : null}

          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10px] uppercase tracking-[0.08em] text-subtle">
            {organizers.length > 0 ? (
              <span className="truncate">{organizers.join(', ')}</span>
            ) : null}
            <span className="inline-flex items-center gap-1 transition-colors group-hover:text-accent">
              Source <ArrowUpRight size={10} aria-hidden="true" />
            </span>
          </div>
        </div>
      </a>

      <ShareRail url={item.url} title={item.title} />
    </article>
  );
}
