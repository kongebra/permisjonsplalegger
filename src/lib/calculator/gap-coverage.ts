/**
 * Hvor mye av gapet før barnehagestart som er dekket av ferie, ulønnet eller annet,
 * og hvilke hverdager som fortsatt mangler dekning.
 */

import { addDays, isWeekend } from 'date-fns';
import { isHoliday } from '../holidays';
import type { CustomPeriod, GapInfo } from '../types';

/** Periodetyper som dekker gapet (permisjon gjør ikke det, den er allerede brukt opp) */
export const GAP_COVERING_TYPES: ReadonlyArray<CustomPeriod['type']> = ['ferie', 'ulonnet', 'annet'];

export interface UncoveredRange {
  /** Første hverdag uten dekning */
  start: Date;
  /** Dagen etter siste hverdag uten dekning (eksklusiv) */
  end: Date;
  /** Hverdager (man-fre, uten helligdager) i området */
  workDays: number;
}

export interface GapCoverage {
  /** Hverdager i hele gapet */
  totalDays: number;
  /** Hverdager som er dekket av minst én periode */
  coveredDays: number;
  /** Hverdager uten dekning */
  remainingDays: number;
  isCovered: boolean;
  /** Sammenhengende områder uten dekning, i rekkefølge */
  uncoveredRanges: UncoveredRange[];
}

function isWorkday(date: Date): boolean {
  return !isWeekend(date) && !isHoliday(date);
}

/**
 * Går gjennom gapet dag for dag. En dag er dekket hvis minst én periode av riktig type
 * dekker den, så overlappende perioder telles bare én gang. Helger og helligdager teller
 * ikke, men de bryter heller ikke et område uten dekning.
 */
export function calculateGapCoverage(gap: GapInfo, periods: CustomPeriod[]): GapCoverage {
  const covering = periods.filter((p) => GAP_COVERING_TYPES.includes(p.type));
  const isCoveredDay = (day: Date) =>
    covering.some((p) => p.startDate <= day && day < p.endDate);

  let totalDays = 0;
  let coveredDays = 0;
  const uncoveredRanges: UncoveredRange[] = [];
  let current: UncoveredRange | null = null;

  for (let day = new Date(gap.start); day < gap.end; day = addDays(day, 1)) {
    const covered = isCoveredDay(day);

    if (covered) {
      // Dekket dag avslutter et åpent område
      if (current) uncoveredRanges.push(current);
      current = null;
    }

    if (!isWorkday(day)) continue;

    totalDays++;
    if (covered) {
      coveredDays++;
    } else if (current) {
      current.end = addDays(day, 1);
      current.workDays++;
    } else {
      current = { start: day, end: addDays(day, 1), workDays: 1 };
    }
  }
  if (current) uncoveredRanges.push(current);

  const remainingDays = totalDays - coveredDays;
  return {
    totalDays,
    coveredDays,
    remainingDays,
    isCovered: remainingDays === 0,
    uncoveredRanges,
  };
}
