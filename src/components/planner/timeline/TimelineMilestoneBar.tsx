'use client';

import { format } from 'date-fns';
import { nb } from 'date-fns/locale';
import { Toolbar } from 'radix-ui';
import { monthAtRatio, monthKey, type TimelineModel } from '@/lib/calculator/timeline';
import { cn } from '@/lib/utils';

interface TimelineMilestoneBarProps {
  model: TimelineModel;
  onMonthChange: (month: Date) => void;
  /** Måneden kalenderen viser nå, så milepælen i den måneden kan markeres */
  activeMonth?: Date;
}

/**
 * Milepælrad med alle milepælene i planen og datoene deres.
 * Hele raden er ett tab-stopp, og piltastene flytter mellom milepælene.
 */
export function TimelineMilestoneBar({ model, onMonthChange, activeMonth }: TimelineMilestoneBarProps) {
  const activeKey = activeMonth ? monthKey(activeMonth) : null;

  return (
    <Toolbar.Root
      aria-label="Hopp til milepæl"
      className="flex divide-x rounded-lg bg-card text-xs ring-1 ring-border"
    >
      {model.milestones.map(({ kind, date, label, ratio }) => {
        const name = kind === 'daycare' ? 'Bhg' : label;
        const isActive = activeKey !== null && monthKey(date) === activeKey;
        return (
          <Toolbar.Button
            key={kind}
            aria-current={isActive ? 'true' : undefined}
            onClick={() => onMonthChange(monthAtRatio(model, ratio))}
            className={cn(
              'min-h-10 min-w-0 grow cursor-pointer px-0.5 font-medium first:rounded-l-lg last:rounded-r-lg',
              'transition-colors motion-reduce:transition-none hover:bg-muted',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
              isActive && 'bg-muted',
              kind === 'daycare' && 'text-success-fg',
            )}
          >
            <span className="block font-semibold">{name}</span>{' '}
            <span className="block text-muted-foreground">
              {format(date, 'd. MMM', { locale: nb })}
              <span className="sr-only sm:not-sr-only"> {format(date, 'yyyy')}</span>
              {kind === 'daycare' && <span className="sr-only">, barnehagestart</span>}
            </span>
          </Toolbar.Button>
        );
      })}
    </Toolbar.Root>
  );
}
