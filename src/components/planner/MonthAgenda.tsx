'use client';

import { endOfMonth, format, isSameMonth, startOfMonth, addDays } from 'date-fns';
import { nb } from 'date-fns/locale';
import { ChevronRight, Lock, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getPeriodColor } from '@/components/calendar/colors';
import { formatDateRange, pluralize } from '@/lib/format';
import type { UncoveredRange } from '@/lib/calculator/gap-coverage';
import type { CustomPeriod } from '@/lib/types';

interface MonthAgendaProps {
  month: Date;
  periods: CustomPeriod[];
  /** Områder i gapet uten dekning (tom liste når barnehage ikke er valgt) */
  uncoveredRanges: UncoveredRange[];
  dueDate: Date;
  daycareStart?: Date;
  onEditPeriod: (periodId: string) => void;
  onFillGap: (range: UncoveredRange) => void;
}

const TYPE_LABELS: Record<CustomPeriod['type'], string> = {
  permisjon: 'Permisjon',
  ferie: 'Ferie',
  ulonnet: 'Ulønnet permisjon',
  annet: 'Annet',
};

// Periodene fra veiviseren har en mer presis betydning enn bare «Permisjon»
const SEGMENT_LABELS: Record<string, string> = {
  preBirth: 'Permisjon før termin',
  mandatory: 'Obligatorisk etter fødsel',
  quota: 'Kvote',
  shared: 'Fellesperiode',
  overlap: 'Overlapp',
  'activity-required': 'Med aktivitetskrav',
};

const PARENT_LABELS = { mother: 'Mor', father: 'Far' } as const;

function periodTitle(period: CustomPeriod): string {
  if (period.label) return period.label;
  if (period.type === 'permisjon' && period.segmentType) {
    return SEGMENT_LABELS[period.segmentType] ?? TYPE_LABELS.permisjon;
  }
  return TYPE_LABELS[period.type];
}

/**
 * Liste over det som skjer i måneden som vises: perioder, gap og viktige datoer.
 * Den gjør kalenderen lett å skanne, og er veien inn til redigering for tastatur og
 * skjermleser, siden bjelkene i rutenettet er pynt.
 */
export function MonthAgenda({
  month,
  periods,
  uncoveredRanges,
  dueDate,
  daycareStart,
  onEditPeriod,
  onFillGap,
}: MonthAgendaProps) {
  const monthStart = startOfMonth(month);
  const monthEnd = addDays(endOfMonth(month), 1); // eksklusiv

  const monthPeriods = periods
    .filter((p) => p.startDate < monthEnd && p.endDate > monthStart)
    .sort((a, b) => a.startDate.getTime() - b.startDate.getTime() || a.parent.localeCompare(b.parent));
  const monthGaps = uncoveredRanges.filter((r) => r.start < monthEnd && r.end > monthStart);
  const showDueDate = isSameMonth(dueDate, month);
  const showDaycare = daycareStart ? isSameMonth(daycareStart, month) : false;

  const isEmpty = monthPeriods.length === 0 && monthGaps.length === 0 && !showDueDate && !showDaycare;

  return (
    <section aria-labelledby="maaned-agenda" className="space-y-2">
      <h3 id="maaned-agenda" className="text-sm font-semibold text-muted-foreground">
        Perioder denne måneden
      </h3>

      {isEmpty ? (
        <p className="text-sm text-muted-foreground">
          Ingenting planlagt denne måneden. Bruk «Legg til periode» for å legge inn ferie eller annet.
        </p>
      ) : (
        <ul className="divide-y rounded-xl border bg-card">
          {showDueDate && (
            <li className="flex items-center gap-3 px-3 py-2.5 text-sm">
              <span aria-hidden="true" className="size-3 shrink-0 rounded-full ring-2 ring-inset ring-duedate" />
              <span className="font-medium">Termin</span>
              <span className="ml-auto text-muted-foreground">{format(dueDate, 'd. MMMM', { locale: nb })}</span>
            </li>
          )}

          {monthPeriods.map((period) => {
            const title = periodTitle(period);
            const parent = PARENT_LABELS[period.parent];
            const range = formatDateRange(period.startDate, period.endDate);
            const swatch = (
              <span
                aria-hidden="true"
                className={cn(
                  'size-3 shrink-0 rounded-sm',
                  period.type !== 'annet' && getPeriodColor(period.parent, period.type),
                  period.type === 'ulonnet' && 'opacity-80',
                )}
                style={period.type === 'annet' && period.color ? { backgroundColor: period.color } : undefined}
              />
            );
            const text = (
              <span className="min-w-0 flex-1">
                <span className="block font-medium truncate">
                  {parent} · {title}
                </span>
                <span className="block text-xs text-muted-foreground">{range}</span>
              </span>
            );

            if (period.isLocked) {
              return (
                <li key={period.id} className="flex items-center gap-3 px-3 py-2.5 text-sm">
                  {swatch}
                  {text}
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Lock aria-hidden="true" className="size-3.5" />
                    Låst
                  </span>
                </li>
              );
            }

            return (
              <li key={period.id}>
                <button
                  type="button"
                  onClick={() => onEditPeriod(period.id)}
                  aria-label={`Endre ${title.toLowerCase()} for ${parent.toLowerCase()}, ${range}`}
                  className="flex w-full min-h-12 items-center gap-3 px-3 py-2.5 text-left text-sm transition-colors hover:bg-muted/50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                >
                  {swatch}
                  {text}
                  <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
                </button>
              </li>
            );
          })}

          {monthGaps.map((gap) => (
            <li key={gap.start.getTime()} className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2.5 text-sm">
              <span aria-hidden="true" className="size-3 shrink-0 rounded-sm bg-gap-hatch" />
              <span className="min-w-0 flex-1">
                <span className="block font-medium">Gap uten dekning</span>
                <span className="block text-xs text-muted-foreground">
                  {formatDateRange(gap.start, gap.end)} · {pluralize(gap.workDays, 'hverdag', 'hverdager')} uten dekning
                </span>
              </span>
              <button
                type="button"
                onClick={() => onFillGap(gap)}
                className="inline-flex min-h-9 items-center gap-1 rounded-md border px-2.5 text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <Plus aria-hidden="true" className="size-3.5" />
                Fyll med ferie
              </button>
            </li>
          ))}

          {showDaycare && daycareStart && (
            <li className="flex items-center gap-3 px-3 py-2.5 text-sm">
              <span aria-hidden="true" className="size-3 shrink-0 rounded-full ring-2 ring-inset ring-daycare" />
              <span className="font-medium">Barnehagestart</span>
              <span className="ml-auto text-muted-foreground">{format(daycareStart, 'd. MMMM', { locale: nb })}</span>
            </li>
          )}
        </ul>
      )}
    </section>
  );
}
