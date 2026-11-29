import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';
import type { ContentTabSlug, SectionOrder } from '@/lib/api/types';
import { CONTENT_TABS, tabBySlug } from '@/lib/sections';
import { useSettings, useUpdateSettings } from '@/features/settings/queries';
import { errorMessage } from '@/lib/api';
import { useToast } from '@/providers/ToastProvider';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/feedback';
import { cn } from '@/lib/cn';
import { SettingsCard } from './SettingsLayout';

const sameOrder = (a: string[], b: string[]) =>
  a.length === b.length && a.every((value, index) => value === b[index]);

const sameMap = (a: SectionOrder, b: SectionOrder) =>
  CONTENT_TABS.every((tab) => sameOrder(a[tab.slug] ?? [], b[tab.slug] ?? []));

export function SectionsSettings() {
  const settings = useSettings();
  const update = useUpdateSettings();
  const toast = useToast();
  const [orders, setOrders] = useState<SectionOrder | null>(null);
  const [active, setActive] = useState<ContentTabSlug>('discover');

  useEffect(() => {
    if (!settings.data || orders) return;
    setOrders(
      Object.fromEntries(
        CONTENT_TABS.map((tab) => [tab.slug, [...(settings.data.sectionOrder[tab.slug] ?? [])]]),
      ),
    );
  }, [settings.data, orders]);

  if (settings.isLoading || !orders) {
    if (settings.isError) {
      return (
        <SettingsCard title="Section order" description="These preferences could not be loaded.">
          <p className="text-[12.5px] text-danger">{errorMessage(settings.error)}</p>
        </SettingsCard>
      );
    }
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  const definition = tabBySlug(active) ?? CONTENT_TABS[0]!;
  const order = orders[definition.slug] ?? definition.sections.map((section) => section.key);
  const defaults = definition.sections.map((section) => section.key);
  const labels = new Map(definition.sections.map((section) => [section.key, section.label]));
  const dirty = !sameMap(orders, settings.data?.sectionOrder ?? {});

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= order.length) return;

    setOrders((current) => {
      if (!current) return current;
      const next = [...order];
      const [item] = next.splice(index, 1);
      if (!item) return current;
      next.splice(target, 0, item);
      return { ...current, [definition.slug]: next };
    });
  };

  const save = () => {
    update.mutate(
      { sectionOrder: orders },
      {
        onSuccess: () => toast.push({ title: 'Section order saved', tone: 'success' }),
        onError: (error) =>
          toast.push({
            title: 'Could not save the order',
            description: errorMessage(error),
            tone: 'error',
          }),
      },
    );
  };

  return (
    <div className="space-y-4">
      <SettingsCard
        title="Section order"
        description="Choose the order sections appear in on each tab."
        footer={
          <Button
            variant="ghost"
            size="sm"
            iconLeft={<RotateCcw size={12} />}
            onClick={() =>
              setOrders((current) =>
                current ? { ...current, [definition.slug]: [...defaults] } : current,
              )
            }
          >
            Reset this tab
          </Button>
        }
      >
        <div className="mb-4 flex flex-wrap gap-1.5">
          {CONTENT_TABS.map((tab) => (
            <button
              key={tab.slug}
              type="button"
              onClick={() => setActive(tab.slug)}
              className={cn('chip', active === tab.slug && 'border-accent/35 bg-accent/10 text-accent')}
              aria-pressed={active === tab.slug}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <ul className="space-y-1">
          {order.map((section, index, list) => (
            <li
              key={section}
              className="flex items-center gap-2 rounded-lg border border-line bg-surface px-2.5 py-2"
            >
              <span className="w-5 shrink-0 font-mono text-[10.5px] text-subtle">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="min-w-0 flex-1 truncate text-[13px] text-ink">
                {labels.get(section) ?? section}
              </span>
              <button
                type="button"
                aria-label={`Move ${labels.get(section) ?? section} up`}
                disabled={index === 0}
                onClick={() => move(index, -1)}
                className="focus-ring inline-flex h-6 w-6 items-center justify-center rounded text-subtle transition-colors hover:bg-raised hover:text-ink disabled:pointer-events-none disabled:opacity-30"
              >
                <ChevronUp size={14} />
              </button>
              <button
                type="button"
                aria-label={`Move ${labels.get(section) ?? section} down`}
                disabled={index === list.length - 1}
                onClick={() => move(index, 1)}
                className="focus-ring inline-flex h-6 w-6 items-center justify-center rounded text-subtle transition-colors hover:bg-raised hover:text-ink disabled:pointer-events-none disabled:opacity-30"
              >
                <ChevronDown size={14} />
              </button>
            </li>
          ))}
        </ul>
      </SettingsCard>

      <div className="flex flex-wrap items-center justify-end gap-2">
        {update.isError ? (
          <span className="text-[11.5px] text-danger">{errorMessage(update.error)}</span>
        ) : null}
        <Button
          variant="ghost"
          size="sm"
          disabled={!dirty || update.isPending}
          onClick={() => {
            if (!settings.data) return;
            setOrders(
              Object.fromEntries(
                CONTENT_TABS.map((tab) => [
                  tab.slug,
                  [...(settings.data.sectionOrder[tab.slug] ?? [])],
                ]),
              ),
            );
          }}
        >
          Discard changes
        </Button>
        <Button
          variant="primary"
          size="sm"
          disabled={!dirty}
          loading={update.isPending}
          onClick={save}
        >
          Save order
        </Button>
      </div>
    </div>
  );
}
