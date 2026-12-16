/**
 * Modell for tidslinjen over kalenderen: hele planen fra første permisjonsdag til
 * barnehagestart, delt opp i måneder, rader per forelder, faser og milepæler.
 *
 * Alle varianter av tidslinjen tegner fra denne modellen, slik at de viser det samme
 * innholdet og bare skiller seg i hvordan det vises og brukes.
 *
 * Kilden er periodene i storen (det brukeren ser og endrer i kalenderen), ikke det
 * opprinnelige veiviserresultatet. Sluttdatoer er eksklusive her, som ellers internt.
 */

import {
  addDays,
  addMonths,
  differenceInCalendarDays,
  format,
  isSameYear,
  isValid,
  isWeekend,
  max as maxDate,
  min as minDate,
  startOfDay,
  startOfMonth,
  subDays,
} from 'date-fns';
import { nb } from 'date-fns/locale';
import { calculateGapCoverage, type GapCoverage, type UncoveredRange } from './gap-coverage';
import { formatDateRange, formatWorkdays } from '../format';
import { isHoliday } from '../holidays';
import type { CustomPeriod, GapInfo, Parent, PlannerPeriodType } from '../types';

export interface TimelineInput {
  periods: CustomPeriod[];
  dueDate: Date;
  /** Faktisk fødselsdato. Når den er kjent, viser milepælen «Født» i stedet for «Termin». */
  birthDate?: Date | null;
  /** Gapet før barnehagestart. `null` når barnehage ikke er valgt. */
  gap: GapInfo | null;
  /** Barnehagestart. `null` når barnehage ikke er valgt. */
  daycareStart: Date | null;
}

export interface TimelineItem {
  id: string;
  parent: Parent;
  type: PlannerPeriodType;
  start: Date;
  /** Eksklusiv */
  end: Date;
  /** Kort navn: "Permisjon", "Ferie", "Ulønnet" eller brukerens egen beskrivelse */
  label: string;
  isLocked: boolean;
  /** Andel av tidslinjen (0-1) der perioden starter og slutter */
  startRatio: number;
  endRatio: number;
}

export interface TimelineMonth {
  /** "2027-03" */
  key: string;
  start: Date;
  /** Første dag i neste måned (eksklusiv) */
  end: Date;
  startRatio: number;
  endRatio: number;
  /** Hvem som har permisjon, ferie osv. en eller flere dager denne måneden */
  parents: Parent[];
  /** Hverdager i måneden som ligger i gapet og mangler dekning */
  uncoveredWorkDays: number;
}

export type TimelineMilestoneKind = 'leaveStart' | 'due' | 'handover' | 'leaveEnd' | 'daycare';

export interface TimelineMilestone {
  kind: TimelineMilestoneKind;
  /** Selve dagen (for "Slutt" er det siste permisjonsdag, altså inklusiv) */
  date: Date;
  /** "Start", "Termin" (eller "Født"), "Far tar over", "Slutt", "Barnehagestart" */
  label: string;
  ratio: number;
}

export type TimelinePhaseKind = 'home' | 'gapUncovered' | 'daycare';

export interface TimelinePhase {
  kind: TimelinePhaseKind;
  start: Date;
  /** Eksklusiv */
  end: Date;
  /** Foreldre som er hjemme i fasen (tom for gap uten dekning og barnehagestart) */
  parents: Parent[];
  /** "Mor i permisjon", "Mor og far i permisjon", "Far har ferie", "Gap uten dekning" */
  title: string;
  /** "25. mai – 4. des. 2026", med inklusiv sluttdato */
  dateText: string;
  /** Tilleggsinformasjon, f.eks. "9 hverdager" eller "Dekker gapet" */
  detail: string | null;
  /** Om fasen ligger i gapet mellom permisjonsslutt og barnehagestart */
  inGap: boolean;
  startRatio: number;
  endRatio: number;
}

export interface TimelineGap {
  start: Date;
  /** Eksklusiv: barnehagestart */
  end: Date;
  startRatio: number;
  endRatio: number;
  coverage: GapCoverage;
  uncovered: Array<UncoveredRange & { startRatio: number; endRatio: number }>;
}

export interface TimelineModel {
  /** Første dag i første måned */
  start: Date;
  /** Første dag etter siste måned (eksklusiv) */
  end: Date;
  totalDays: number;
  months: TimelineMonth[];
  lanes: Record<Parent, TimelineItem[]>;
  gap: TimelineGap | null;
  milestones: TimelineMilestone[];
  /** Planen i kronologisk rekkefølge, som tekst. Grunnlag for skjermleser og lister. */
  phases: TimelinePhase[];
}

const TYPE_LABEL: Record<PlannerPeriodType, string> = {
  permisjon: 'Permisjon',
  ferie: 'Ferie',
  ulonnet: 'Ulønnet',
  annet: 'Annet',
};

const PARENT_NAME: Record<Parent, string> = { mother: 'Mor', father: 'Far' };

/** Hva en forelder gjør, som verbfrase: "i permisjon", "har ferie" */
function activityText(type: PlannerPeriodType, label: string | undefined): string {
  switch (type) {
    case 'permisjon':
      return 'i permisjon';
    case 'ferie':
      return 'har ferie';
    case 'ulonnet':
      return 'har ulønnet permisjon';
    case 'annet':
      return label ? `: ${label}` : 'har annet';
  }
}

/** Datoområde med årstall også når start og slutt er i samme år */
export function formatTimelineRange(start: Date, endExclusive: Date): string {
  const text = formatDateRange(start, endExclusive);
  const last = subDays(endExclusive, 1);
  return isSameYear(start, last) ? `${text} ${format(last, 'yyyy')}` : text;
}

/** Andel av tidslinjen (0-1) for en dato, klemt til tidslinjen */
export function dateToRatio(model: Pick<TimelineModel, 'start' | 'totalDays'>, date: Date): number {
  const ratio = differenceInCalendarDays(date, model.start) / model.totalDays;
  return Math.min(1, Math.max(0, ratio));
}

/** Måneden (første dag) som ligger på en andel av tidslinjen, klemt til første og siste måned */
export function monthAtRatio(model: Pick<TimelineModel, 'months'>, ratio: number): Date {
  const { months } = model;
  const found = months.find((m) => ratio >= m.startRatio && ratio < m.endRatio);
  if (found) return found.start;
  return ratio < 0.5 ? months[0].start : months[months.length - 1].start;
}

/** Sammenhengende bit av samme type for én forelder, slått sammen fra en eller flere perioder */
export interface TimelineRun {
  parent: Parent;
  type: PlannerPeriodType;
  label: string;
  start: Date;
  /** Eksklusiv */
  end: Date;
  startRatio: number;
  endRatio: number;
  itemIds: string[];
}

/**
 * Slår sammen perioder som ligger inntil hverandre og har samme type og navn, slik at
 * f.eks. mors permisjon før termin, obligatorisk del, kvote og fellesperiode tegnes som én bit.
 * Forventer periodene til én forelder, sortert på start (som i `model.lanes`).
 */
export function mergeLaneRuns(items: TimelineItem[]): TimelineRun[] {
  const runs: TimelineRun[] = [];
  for (const item of items) {
    const prev = runs[runs.length - 1];
    if (prev && prev.type === item.type && prev.label === item.label && item.start <= prev.end) {
      if (item.end > prev.end) {
        prev.end = item.end;
        prev.endRatio = item.endRatio;
      }
      prev.itemIds.push(item.id);
    } else {
      runs.push({
        parent: item.parent,
        type: item.type,
        label: item.label,
        start: item.start,
        end: item.end,
        startRatio: item.startRatio,
        endRatio: item.endRatio,
        itemIds: [item.id],
      });
    }
  }
  return runs;
}

/** Nøkkel for en måned, "2027-03" */
export function monthKey(date: Date): string {
  return format(date, 'yyyy-MM');
}

interface PhaseState {
  /** Sortert liste av "parent:type[:label]" */
  signature: string;
  active: CustomPeriod[];
  uncovered: boolean;
}

function phaseTitle(active: CustomPeriod[]): { title: string; parents: Parent[] } {
  const parents = (['mother', 'father'] as const).filter((p) => active.some((a) => a.parent === p));
  // Samme aktivitet for begge: "Mor og far i permisjon"
  const byParent = parents.map((parent) => {
    const own = active.filter((a) => a.parent === parent);
    // Permisjon vinner over annet hvis en forelder har flere perioder samtidig
    const main = own.find((a) => a.type === 'permisjon') ?? own[0];
    return { parent, text: activityText(main.type, main.label) };
  });
  if (byParent.length === 2 && byParent[0].text === byParent[1].text) {
    return { title: `Mor og far ${byParent[0].text}`, parents };
  }
  const parts = byParent.map(({ parent, text }, i) => {
    const name = i === 0 ? PARENT_NAME[parent] : PARENT_NAME[parent].toLowerCase();
    return text.startsWith(':') ? `${name}${text}` : `${name} ${text}`;
  });
  return { title: parts.join(', '), parents };
}

export function buildTimelineModel(input: TimelineInput): TimelineModel {
  // Ugyldige datoer (f.eks. fra en ødelagt lagret plan) skal ikke gi en tom tidslinje
  const dueDate = isValid(input.dueDate) ? input.dueDate : startOfDay(new Date());
  const daycareStart = input.daycareStart && isValid(input.daycareStart) ? input.daycareStart : null;
  // Gapet kan komme med klokkeslett (f.eks. fra lagret plan); regn i hele dager
  const gap =
    input.gap && isValid(input.gap.start) && isValid(input.gap.end)
      ? { ...input.gap, start: startOfDay(input.gap.start), end: startOfDay(input.gap.end) }
      : null;
  const periods = input.periods
    .filter((p) => isValid(p.startDate) && isValid(p.endDate) && p.endDate > p.startDate)
    .map((p) => ({ ...p, startDate: startOfDay(p.startDate), endDate: startOfDay(p.endDate) }));

  // Tidsrommet: fra måneden planen starter til og med måneden barnehagen starter
  const firstDay = periods.length > 0 ? minDate([...periods.map((p) => p.startDate), dueDate]) : dueDate;
  const lastDay = maxDate([
    ...periods.map((p) => subDays(p.endDate, 1)),
    dueDate,
    ...(daycareStart ? [daycareStart] : []),
  ]);
  const start = startOfMonth(firstDay);
  const end = startOfMonth(addMonths(lastDay, 1));
  const totalDays = Math.max(1, differenceInCalendarDays(end, start));
  const ratio = (date: Date) => dateToRatio({ start, totalDays }, date);

  const coverage = gap ? calculateGapCoverage(gap, periods) : null;
  const uncovered = coverage?.uncoveredRanges ?? [];
  const isUncovered = (day: Date) => uncovered.some((r) => r.start <= day && day < r.end);

  // Rader per forelder
  const lanes: Record<Parent, TimelineItem[]> = { mother: [], father: [] };
  for (const p of [...periods].sort((a, b) => a.startDate.getTime() - b.startDate.getTime())) {
    lanes[p.parent].push({
      id: p.id,
      parent: p.parent,
      type: p.type,
      start: p.startDate,
      end: p.endDate,
      label: p.type === 'annet' && p.label ? p.label : TYPE_LABEL[p.type],
      isLocked: p.isLocked === true,
      startRatio: ratio(p.startDate),
      endRatio: ratio(p.endDate),
    });
  }

  // Faser: del tiden opp der noe starter eller slutter, og slå sammen like nabobiter
  const boundaries = new Set<number>();
  for (const p of periods) {
    boundaries.add(p.startDate.getTime());
    boundaries.add(p.endDate.getTime());
  }
  for (const r of uncovered) {
    boundaries.add(r.start.getTime());
    boundaries.add(r.end.getTime());
  }
  const points = [...boundaries].sort((a, b) => a - b).map((t) => new Date(t));

  const rawPhases: Array<{ start: Date; end: Date; state: PhaseState }> = [];
  for (let i = 0; i < points.length - 1; i++) {
    const from = points[i];
    const to = points[i + 1];
    const active = periods.filter((p) => p.startDate <= from && from < p.endDate);
    const uncoveredHere = active.length === 0 && isUncovered(from);
    // Tomme biter (f.eks. en helg etter siste gapdag) blir ikke egne faser
    if (active.length === 0 && !uncoveredHere) continue;
    const signature = uncoveredHere
      ? 'gap'
      : active
          .map((a) => `${a.parent}:${a.type}:${a.type === 'annet' ? a.label ?? '' : ''}`)
          .sort()
          .filter((s, idx, arr) => arr.indexOf(s) === idx)
          .join('|');
    const prev = rawPhases[rawPhases.length - 1];
    if (prev && prev.state.signature === signature && prev.end.getTime() === from.getTime()) {
      prev.end = to;
    } else {
      rawPhases.push({ start: from, end: to, state: { signature, active, uncovered: uncoveredHere } });
    }
  }

  // En fase er i gapet når den overlapper det, også om den begynner før
  const overlapsGap = (from: Date, to: Date) => !!gap && from < gap.end && to > gap.start;
  const phases: TimelinePhase[] = rawPhases.map(({ start: s, end: e, state }) => {
    if (state.uncovered) {
      const workDays = uncovered
        .filter((r) => r.start >= s && r.end <= e)
        .reduce((sum, r) => sum + r.workDays, 0);
      return {
        kind: 'gapUncovered',
        start: s,
        end: e,
        parents: [],
        title: 'Gap uten dekning',
        dateText: formatTimelineRange(s, e),
        detail: `${formatWorkdays(workDays)} uten dekning`,
        inGap: true,
        startRatio: ratio(s),
        endRatio: ratio(e),
      };
    }
    const { title, parents } = phaseTitle(state.active);
    const phaseInGap = overlapsGap(s, e);
    return {
      kind: 'home',
      start: s,
      end: e,
      parents,
      title,
      dateText: formatTimelineRange(s, e),
      detail: phaseInGap ? 'Dekker gapet' : null,
      inGap: phaseInGap,
      startRatio: ratio(s),
      endRatio: ratio(e),
    };
  });

  if (daycareStart) {
    phases.push({
      kind: 'daycare',
      start: daycareStart,
      end: addDays(daycareStart, 1),
      parents: [],
      title: 'Barnehagestart',
      dateText: format(daycareStart, 'd. MMMM yyyy', { locale: nb }),
      detail: null,
      inGap: false,
      startRatio: ratio(daycareStart),
      endRatio: ratio(addDays(daycareStart, 1)),
    });
  }

  // Milepæler
  const leavePeriods = periods.filter((p) => p.type === 'permisjon');
  const milestones: TimelineMilestone[] = [];
  const pushMilestone = (kind: TimelineMilestoneKind, date: Date, label: string) =>
    milestones.push({ kind, date, label, ratio: ratio(date) });

  if (leavePeriods.length > 0) {
    pushMilestone('leaveStart', minDate(leavePeriods.map((p) => p.startDate)), 'Start');
  }
  if (input.birthDate && isValid(input.birthDate)) {
    pushMilestone('due', startOfDay(input.birthDate), 'Født');
  } else {
    pushMilestone('due', startOfDay(dueDate), 'Termin');
  }
  // Far tar over: første dag far er i permisjon og mor ikke er det, etter at mor har hatt permisjon
  const motherHadLeave = leavePeriods.some((p) => p.parent === 'mother');
  const handover = motherHadLeave
    ? phases.find(
        (ph) =>
          ph.kind === 'home' &&
          ph.parents.length === 1 &&
          ph.parents[0] === 'father' &&
          ph.title === 'Far i permisjon',
      )
    : undefined;
  if (handover) pushMilestone('handover', handover.start, 'Far tar over');
  if (leavePeriods.length > 0) {
    pushMilestone('leaveEnd', subDays(maxDate(leavePeriods.map((p) => p.endDate)), 1), 'Slutt');
  }
  if (daycareStart) pushMilestone('daycare', startOfDay(daycareStart), 'Barnehagestart');
  milestones.sort((a, b) => a.date.getTime() - b.date.getTime());

  // Måneder
  const months: TimelineMonth[] = [];
  for (let m = start; m < end; m = addMonths(m, 1)) {
    const next = addMonths(m, 1);
    const overlapping = periods.filter((p) => p.startDate < next && p.endDate > m);
    const parents = (['mother', 'father'] as const).filter((par) =>
      overlapping.some((p) => p.parent === par),
    );
    let uncoveredWorkDays = 0;
    for (const r of uncovered) {
      if (r.end <= m || r.start >= next) continue;
      // Tell hverdagene i den delen av området som ligger i måneden
      for (let d = maxDate([r.start, m]); d < minDate([r.end, next]); d = addDays(d, 1)) {
        if (isUncoveredWorkday(d, uncovered)) uncoveredWorkDays++;
      }
    }
    months.push({
      key: monthKey(m),
      start: m,
      end: next,
      startRatio: ratio(m),
      endRatio: ratio(next),
      parents,
      uncoveredWorkDays,
    });
  }

  return {
    start,
    end,
    totalDays,
    months,
    lanes,
    gap:
      gap && coverage
        ? {
            start: gap.start,
            end: gap.end,
            startRatio: ratio(gap.start),
            endRatio: ratio(gap.end),
            coverage,
            uncovered: uncovered.map((r) => ({ ...r, startRatio: ratio(r.start), endRatio: ratio(r.end) })),
          }
        : null,
    milestones,
    phases,
  };
}

/** Hverdag uten dekning: i et udekket område, og verken helg eller helligdag */
function isUncoveredWorkday(day: Date, ranges: UncoveredRange[]): boolean {
  if (isWeekend(day) || isHoliday(day)) return false;
  return ranges.some((r) => r.start <= day && day < r.end);
}
