/**
 * Eksempelplan for forsiden: en vanlig plan for begge foreldre,
 * regnet ut med de samme funksjonene som resten av appen.
 */

import { differenceInCalendarDays } from 'date-fns';
import { calculateLeave } from './dates';
import { getDefaultDaycareStart, getDefaultSharedWeeksToMother } from './index';
import type { Coverage } from '../types';

export interface ExamplePlanPart {
  /** Andel av hele tidslinjen (0-1) fra start */
  offset: number;
  /** Andel av hele tidslinjen (0-1) */
  width: number;
  /** Lengde i hele uker */
  weeks: number;
  /** Første dag */
  start: Date;
  /** Dagen etter siste dag (eksklusiv, som ellers i kalkulatoren) */
  end: Date;
}

export interface ExamplePlan {
  dueDate: Date;
  coverage: Coverage;
  daycareStart: Date;
  mother: ExamplePlanPart;
  father: ExamplePlanPart;
  gap: ExamplePlanPart;
}

/**
 * Bygger eksempelplanen: termin 1. april i gitt år, fellesperioden delt likt
 * og barnehagestart etter barnehageloven. Andelene brukes til å tegne linjen.
 */
export function buildExamplePlan(year: number, coverage: Coverage = 100): ExamplePlan {
  const dueDate = new Date(year, 3, 1);
  const daycareStart = getDefaultDaycareStart(dueDate);
  const leave = calculateLeave(
    dueDate,
    coverage,
    'both',
    getDefaultSharedWeeksToMother(coverage),
    0,
    daycareStart,
  );

  // Tidslinjen går fra første permisjonsdag til barnehagestart
  const start = leave.mother.start;
  const total = differenceInCalendarDays(daycareStart, start);

  const part = (from: Date, to: Date): ExamplePlanPart => {
    const days = Math.max(0, differenceInCalendarDays(to, from));
    return {
      offset: differenceInCalendarDays(from, start) / total,
      width: days / total,
      weeks: Math.round(days / 7),
      start: from,
      end: to,
    };
  };

  return {
    dueDate,
    coverage,
    daycareStart,
    mother: part(leave.mother.start, leave.mother.end),
    father: part(leave.father.start, leave.father.end),
    gap: part(leave.gap.start, leave.gap.end),
  };
}
