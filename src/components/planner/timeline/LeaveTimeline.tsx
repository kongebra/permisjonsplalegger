'use client';

import { useMemo, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { format } from 'date-fns';
import { nb } from 'date-fns/locale';
import { Check, Pencil } from 'lucide-react';
import { getPeriodColor } from '@/components/calendar/colors';
import {
  buildTimelineModel,
  formatTimelineRange,
  monthAtRatio,
  monthKey,
  type TimelineItem,
  type TimelineModel,
  type TimelineMonth,
} from '@/lib/calculator/timeline';
import { formatWorkdays } from '@/lib/format';
import type { CustomPeriod, GapInfo, Parent, ParentRights } from '@/lib/types';
import { cn } from '@/lib/utils';
import { TimelineMilestoneBar } from './TimelineMilestoneBar';
import { TimelinePhaseList } from './TimelinePhaseList';

const parents = { mother: 'Mor', father: 'Far' };
const specialTypes = { ferie: 'Ferie', ulonnet: 'Ulønnet', annet: 'Annet' };
const patterns = {
  permisjon: '',
  ferie: 'border border-dashed border-foreground',
  ulonnet: 'border-y-[3px] border-double border-foreground',
  annet: 'border-y-2 border-dotted border-foreground',
};
interface LeaveTimelineProps {
  /** Alle periodene i planen, også de som er avledet fra veiviseren */
  periods: CustomPeriod[];
  dueDate: Date;
  /** Faktisk fødselsdato, null før fødsel */
  birthDate?: Date | null;
  rights: ParentRights;
  /** Gapet før barnehagestart. `null` når barnehage ikke er valgt. */
  gap: GapInfo | null;
  /** Barnehagestart. `null` når barnehage ikke er valgt. */
  daycareDate: Date | null;
  /** Måneden kalenderen viser nå (første dag i måneden). Kan ligge utenfor planen. */
  activeMonth: Date;
  /** Bytt måned i kalenderen. Får alltid første dag i måneden. */
  onMonthChange: (month: Date) => void;
  /** Åpne redigering av en periode */
  onPeriodSelect: (periodId: string) => void;
}

interface MonthAxisProps {
  model: TimelineModel;
  activeMonth: Date;
  index: number;
  onMonthChange: (month: Date) => void;
}

interface MonthSummaryProps {
  model: TimelineModel;
  month?: TimelineMonth;
  activeMonth: Date;
  onPeriodSelect: (periodId: string) => void;
}

const focus = 'cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

type Span = Pick<TimelineItem, 'startRatio' | 'endRatio'>;

function position({ startRatio, endRatio }: Span) {
  return { left: `${startRatio * 100}%`, right: `${(1 - endRatio) * 100}%` };
}

function PeriodBand({ item }: { item: TimelineItem }) {
  return (
    <div
      style={position(item)}
      className={cn(
        'absolute inset-y-0 min-w-px rounded-[2px]',
        getPeriodColor(item.parent, item.type),
        patterns[item.type],
        item.type !== 'permisjon' && 'z-10',
      )}
    />
  );
}

function MonthAxis({
  model,
  activeMonth,
  index,
  onMonthChange,
}: MonthAxisProps) {
  const { months } = model;
  const [preview, setPreview] = useState<TimelineMonth>();
  const current = months[index];
  const last = months.length - 1;
  const nearest = monthKey(activeMonth) < months[0].key ? 0 : last;
  const monthName = format(activeMonth, 'MMMM yyyy', { locale: nb });

  function navigate(event: KeyboardEvent) {
    let next: number;
    switch (event.key) {
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = last;
        break;
      case 'ArrowUp':
      case 'ArrowRight':
        next = current ? Math.min(last, index + 1) : nearest;
        break;
      case 'ArrowDown':
      case 'ArrowLeft':
        next = current ? Math.max(0, index - 1) : nearest;
        break;
      default:
        return;
    }
    event.preventDefault();
    setPreview(undefined);
    onMonthChange(months[next].start);
  }

  function pointedMonth(event: PointerEvent<HTMLDivElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    return monthAtRatio(model, (event.clientX - left) / width);
  }

  function point(event: PointerEvent<HTMLDivElement>) {
    const start = pointedMonth(event);
    setPreview(months.find((month) => month.start === start));
  }

  return (
    <div
      role="slider"
      aria-label="Velg måned i planen"
      aria-valuemin={1}
      aria-valuemax={months.length}
      aria-valuenow={(current ? index : nearest) + 1}
      aria-valuetext={current ? monthName : `${monthName}, utenfor planen`}
      tabIndex={0}
      data-timeline-nav=""
      className={cn(focus, 'absolute inset-0 z-20 touch-pan-y select-none rounded-sm')}
      onKeyDown={navigate}
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        point(event);
      }}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) point(event);
      }}
      onLostPointerCapture={() => setPreview(undefined)}
      onPointerUp={(event) => {
        if (!event.isPrimary || event.button !== 0) return;
        onMonthChange(pointedMonth(event));
      }}
    >
      {months.map((month, i) => {
        const selected = month === current;
        const yearStart = month.key.endsWith('-01');
        // Smale måneder viser bare årstall. Første måned får årstall hvis neste årsskifte ikke ligger rett etter.
        const showYear = yearStart || (i === 0 && !months.slice(1, 4).some((m) => m.key.endsWith('-01')));
        const shortName = format(month.start, 'LLL', { locale: nb });
        return (
          <span
            key={month.key}
            data-timeline-month={month.key}
            data-active={selected}
            title={format(month.start, 'MMMM yyyy', { locale: nb })}
            style={position(month)}
            className={cn(
              '@container absolute inset-y-0 border-l border-foreground/10 text-center hover:bg-foreground/5',
              yearStart && 'border-foreground/50',
              selected && 'z-10 rounded-[3px] border-transparent ring-2 ring-hero ring-offset-1 ring-offset-background dark:ring-foreground',
              preview === month && !selected && 'bg-foreground/10',
            )}
          >
            <span
              className={cn(
                'relative block h-4 text-[11px] leading-4 font-medium text-muted-foreground',
                yearStart && 'font-bold text-foreground',
                selected && '@min-[2.25rem]:bg-hero @min-[2.25rem]:text-hero-foreground dark:@min-[2.25rem]:bg-foreground dark:@min-[2.25rem]:text-background',
              )}
            >
              {/* Brede måneder: kort månedsnavn */}
              <span className="hidden @min-[2.25rem]:inline">{shortName}</span>
              {/* Smale måneder: valgt måned som egen lapp, ellers årstall ved årsskifte */}
              {selected ? (
                <span
                  className={cn(
                    'absolute top-0 z-10 whitespace-nowrap rounded-sm bg-hero px-1 text-hero-foreground @min-[2.25rem]:hidden dark:bg-foreground dark:text-background',
                    i === 0 ? 'left-0' : i === last ? 'right-0' : 'left-1/2 -translate-x-1/2',
                  )}
                >
                  {shortName}
                </span>
              ) : (
                showYear && (
                  <span className="absolute top-0 left-0.5 whitespace-nowrap text-[10px] font-semibold text-foreground @min-[2.25rem]:hidden">
                    {format(month.start, 'yyyy')}
                  </span>
                )
              )}
            </span>
          </span>
        );
      })}
      {preview && preview !== current && (
        <span
          className="pointer-events-none absolute -top-8 z-20 -translate-x-1/2 whitespace-nowrap rounded-md bg-hero px-2 py-1 text-hero-foreground"
          style={{ left: `clamp(4rem, ${(preview.startRatio + preview.endRatio) * 50}%, 100% - 4rem)` }}
        >
          {format(preview.start, 'MMMM yyyy', { locale: nb })}
        </span>
      )}
    </div>
  );
}

function MonthSummary({
  model,
  month,
  activeMonth,
  onPeriodSelect,
}: MonthSummaryProps) {
  const name = format(activeMonth, 'MMMM yyyy', { locale: nb });
  if (!month) return <span className="block first-letter:uppercase">{name} er utenfor planen</span>;

  const intersects = (range: Span) => range.startRatio < month.endRatio && range.endRatio > month.startRatio;
  const phases = model.phases.filter(intersects);
  const items = month.parents.flatMap((parent) => model.lanes[parent].filter(intersects));
  const item = items.length === 1 && !items[0].isLocked ? items[0] : null;
  const text: string[] = [];
  if (items.some((period) => period.type !== 'permisjon')) {
    for (const parent of month.parents) {
      const labels = items.filter((period) => period.parent === parent)
        .map((period) => period.type === 'annet' ? period.label : period.label.toLowerCase());
      text.push(`${parents[parent]}: ${[...new Set(labels)].join(', ')}`);
    }
  } else if (phases.some((phase) => phase.parents.length === 2)) {
    text.push('Mor og far i permisjon samtidig');
  } else {
    const titles = phases.filter((phase) => phase.kind === 'home').map((phase) => phase.title);
    if (titles.length) text.push([...new Set(titles)].join(' → '));
  }
  if (model.gap && model.gap.coverage.totalDays > 0 && intersects(model.gap)) {
    text.push(`${formatWorkdays(month.uncoveredWorkDays)} uten dekning`);
  }
  if (phases.some((phase) => phase.kind === 'daycare')) text.push('Barnehagestart');
  const summary = (
    <span className="min-w-0 [overflow-wrap:anywhere]">
      <strong className="block font-semibold first-letter:uppercase">{name}</strong>
      {text.join(' · ') || 'Ingen perioder'}
    </span>
  );

  return item ? (
    <button
      type="button"
      className={cn(focus, 'flex min-h-11 items-center gap-1.5 rounded-sm text-left hover:underline')}
      onClick={() => onPeriodSelect(item.id)}
    >
      {summary}
      <Pencil aria-hidden="true" className="size-3.5 shrink-0" />
      <span className="sr-only">
        Endre {item.label.toLowerCase()} for {parents[item.parent].toLowerCase()}, {formatTimelineRange(item.start, item.end)}
      </span>
    </button>
  ) : summary;
}

/**
 * Tidslinjen over kalenderen: milepæler, én rad per forelder og en egen rad for gapet.
 * Rammen følger måneden kalenderen viser, og oppsummeringen under sier hva som skjer i den.
 */
export function LeaveTimeline({
  periods,
  dueDate,
  birthDate = null,
  rights,
  gap: leaveGap,
  daycareDate,
  activeMonth,
  onMonthChange,
  onPeriodSelect,
}: LeaveTimelineProps) {
  const model = useMemo(
    () =>
      buildTimelineModel({
        periods,
        dueDate,
        birthDate,
        gap: daycareDate ? leaveGap : null,
        daycareStart: daycareDate,
      }),
    [periods, dueDate, birthDate, daycareDate, leaveGap],
  );
  // Uten måneder er det ingenting å vise (skal ikke skje, men tidslinjen skal aldri krasje kalenderen)
  if (model.months.length === 0) return null;
  const key = monthKey(activeMonth);
  const index = model.months.findIndex((month) => month.key === key);
  const lanes: Parent[] = rights === 'both' ? ['mother', 'father'] : [rights === 'mother-only' ? 'mother' : 'father'];
  const types = new Set(lanes.flatMap((parent) => model.lanes[parent].map((item) => item.type)));
  const legend = (['ferie', 'ulonnet', 'annet'] as const).filter((type) => types.has(type));
  const gap = model.gap && model.gap.coverage.totalDays > 0 ? model.gap : null;
  const remaining = gap?.coverage.remainingDays ?? 0;

  return (
    <section
      aria-label="Permisjonstidslinje"
      data-timeline=""
      data-active-month={key}
      data-uncovered-workdays={remaining}
      className="space-y-1 text-xs"
    >
      <TimelineMilestoneBar model={model} onMonthChange={onMonthChange} activeMonth={activeMonth} />
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-2 pr-1">
        <div aria-hidden="true" className="space-y-1 pt-5 font-medium leading-3.5">
          {lanes.map((parent) => <div key={parent}>{parents[parent]}</div>)}
          {gap && <div>Gap</div>}
        </div>
        <div className="relative">
          <div aria-hidden="true" className="space-y-1 pt-5">
            {lanes.map((parent) => (
              <div key={parent} className="relative h-3.5 overflow-hidden rounded-sm bg-muted">
                {model.lanes[parent].map((item) => <PeriodBand key={item.id} item={item} />)}
              </div>
            ))}
            {gap && (
              <div className="relative h-3.5 overflow-hidden rounded-sm bg-muted">
                {gap.coverage.coveredDays > 0 && (
                  <div style={position(gap)} className="absolute inset-y-1 rounded-sm bg-success-fg" />
                )}
                {gap.uncovered.map((range) => (
                  <div
                    key={range.startRatio}
                    style={position(range)}
                    className="bg-gap-hatch absolute inset-y-0 min-w-px rounded-sm border border-gap-border"
                  />
                ))}
              </div>
            )}
          </div>
          <MonthAxis model={model} activeMonth={activeMonth} index={index} onMonthChange={onMonthChange} />
        </div>
      </div>
      {legend.length > 0 && (
        <div aria-hidden="true" className="flex flex-wrap justify-center gap-x-3 pt-1 text-muted-foreground">
          {legend.map((type) => (
            <span key={type} className="inline-flex items-center gap-1">
              <span className={cn('h-2.5 w-5 rounded-[2px] bg-muted', patterns[type])} />
              {specialTypes[type]}
            </span>
          ))}
        </div>
      )}
      <div className="flex min-h-11 items-center justify-between gap-2">
        <div aria-live="polite" aria-atomic="true" className="min-w-0">
          <MonthSummary month={model.months[index]} model={model} activeMonth={activeMonth} onPeriodSelect={onPeriodSelect} />
        </div>
        {gap?.coverage.isCovered && (
          <span className="flex items-center gap-1 font-medium text-success-fg">
            <Check aria-hidden="true" className="size-4" />
            Gapet er dekket
          </span>
        )}
      </div>
      <TimelinePhaseList model={model} />
    </section>
  );
}
