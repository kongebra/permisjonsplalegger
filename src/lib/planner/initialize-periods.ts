import { differenceInCalendarDays } from 'date-fns';
import type { LeaveResult, LeaveSegment, CustomPeriod, PlannerPeriodType } from '@/lib/types';

const SEGMENT_TO_PERIOD_TYPE: Record<string, PlannerPeriodType> = {
  preBirth: 'permisjon',
  mandatory: 'permisjon',
  quota: 'permisjon',
  shared: 'permisjon',
  overlap: 'permisjon',
  'activity-required': 'permisjon',
  vacation: 'ferie',
  unpaid: 'ulonnet',
};

const LOCKED_SEGMENT_TYPES = new Set(['preBirth', 'mandatory']);

let idCounter = 0;

function generateWizardPeriodId(segment: LeaveSegment): string {
  return `wizard-${segment.parent}-${segment.type}-${++idCounter}`;
}

/**
 * Convert wizard LeaveResult segments into editable CustomPeriods.
 *
 * - preBirth and mandatory → locked (not editable)
 * - quota, shared, overlap, activity-required → editable permisjon
 * - vacation → editable ferie
 * - unpaid → editable ulønnet
 * - gap → NOT converted (shown as warning in StatsBar)
 */
export function initializePeriodsFromLeave(result: LeaveResult): CustomPeriod[] {
  idCounter = 0;
  const periods: CustomPeriod[] = [];

  for (const segment of result.segments) {
    if (segment.type === 'gap') continue;

    const periodType = SEGMENT_TO_PERIOD_TYPE[segment.type];
    if (!periodType) continue;

    periods.push({
      id: generateWizardPeriodId(segment),
      type: periodType,
      parent: segment.parent,
      startDate: segment.start,
      endDate: segment.end,
      isFromWizard: true,
      isLocked: LOCKED_SEGMENT_TYPES.has(segment.type),
      segmentType: segment.type,
    });
  }

  return periods;
}

/**
 * Re-initialize wizard periods while preserving user-added periods.
 * Used when settings change (due date, coverage, etc.) and wizard periods
 * need to be recalculated.
 */
export function reinitializePreservingUserPeriods(
  currentPeriods: CustomPeriod[],
  newLeaveResult: LeaveResult,
): CustomPeriod[] {
  const userPeriods = currentPeriods.filter((p) => !p.isFromWizard);
  const newWizardPeriods = initializePeriodsFromLeave(newLeaveResult);
  return [...newWizardPeriods, ...userPeriods];
}

// En stønadsdag flytter en dato høyst 3 kalenderdager (når en helg ligger imellom)
const MAX_SHIFT_DAYS = 3;

/**
 * Planer lagret før 80% ble dagpresist mangler NAVs ekstra dag (61 uker og 1 dag).
 * Perioder fra veiviseren som ellers er urørt, får de nye datoene. Har brukeren
 * flyttet eller slettet noen av dem, lar vi hele planen være slik den er.
 */
export function addMissingLeaveDay(periods: CustomPeriod[], leave: LeaveResult): CustomPeriod[] {
  const updated = initializePeriodsFromLeave(leave);
  const stored = periods.filter((p) => p.isFromWizard);
  if (stored.length !== updated.length) return periods;

  const isShifted = (from: Date, to: Date) => {
    const days = differenceInCalendarDays(to, from);
    return days >= 0 && days <= MAX_SHIFT_DAYS;
  };
  const replacements = new Map<string, CustomPeriod>();
  for (const [i, next] of updated.entries()) {
    const old = stored[i];
    const untouched =
      old.type === next.type &&
      old.parent === next.parent &&
      old.segmentType === next.segmentType &&
      isShifted(old.startDate, next.startDate) &&
      isShifted(old.endDate, next.endDate);
    if (!untouched) return periods;
    replacements.set(old.id, { ...old, startDate: next.startDate, endDate: next.endDate });
  }
  return periods.map((p) => replacements.get(p.id) ?? p);
}
