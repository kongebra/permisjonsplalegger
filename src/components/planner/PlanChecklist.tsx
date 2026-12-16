'use client';

import { useMemo } from 'react';
import { addDays, format, isSameDay, startOfDay } from 'date-fns';
import { nb } from 'date-fns/locale';
import { buildChecklist, type ChecklistItem } from '@/lib/calculator/checklist';
import { formatTimelineRange } from '@/lib/calculator/timeline';
import type { CustomPeriod, ParentRights } from '@/lib/types';
import { cn } from '@/lib/utils';

interface PlanChecklistProps {
  periods: CustomPeriod[];
  rights: ParentRights;
  dueDate: Date;
  birthDate: Date | null;
  daycareStart: Date | null;
}

function dateText(item: ChecklistItem): string | null {
  if (!item.from || !item.to) return null;
  if (isSameDay(item.from, item.to)) {
    return `${item.kind === 'employer' ? 'Senest ' : ''}${format(item.from, 'd. MMMM yyyy', { locale: nb })}`;
  }
  return formatTimelineRange(item.from, addDays(item.to, 1));
}

/** Huskeliste med søknadsfrister og varsler som følger av planen */
export function PlanChecklist({ periods, rights, dueDate, birthDate, daycareStart }: PlanChecklistProps) {
  const items = useMemo(
    () => buildChecklist({ periods, rights, dueDate, birthDate, daycareStart }),
    [periods, rights, dueDate, birthDate, daycareStart],
  );
  const today = startOfDay(new Date());

  if (items.length === 0) return null;

  return (
    <section aria-labelledby="huskeliste" className="space-y-2">
      <h3 id="huskeliste" className="text-sm font-semibold text-muted-foreground">
        Huskeliste
      </h3>
      <ol className="divide-y rounded-xl border bg-card">
        {items.map((item) => {
          const when = dateText(item);
          const isPast = item.to !== null && item.to < today;
          return (
            <li key={item.id} className="flex gap-3 px-3 py-2.5 text-sm">
              <span
                className={cn(
                  'w-28 shrink-0 text-xs font-medium tabular-nums sm:w-36',
                  isPast ? 'text-muted-foreground line-through' : 'text-foreground',
                )}
              >
                {when ?? 'Kommunens frist'}
                {isPast && <span className="sr-only"> (passert)</span>}
              </span>
              <span className="min-w-0 flex-1 space-y-0.5">
                <span className="block font-medium">{item.title}</span>
                <span className="block text-xs text-muted-foreground">
                  {item.detail}{' '}
                  <a
                    href={item.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-2 hover:text-foreground"
                  >
                    Kilde<span className="sr-only">: {item.title.toLowerCase()} (åpnes i ny fane)</span>
                  </a>
                </span>
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
