/**
 * Hva fødselsdatoen betyr for permisjonen, sammenlignet med termin.
 *
 * Regler fra Navs rundskriv til folketrygdloven kapittel 14 (docs/nav/foreldrepenger.md):
 * - Født etter termin: stønadsperioden er fortsatt 46 uker etter termin.
 *   Dagene mellom termin og fødsel trekkes fra fellesperioden.
 * - Født før termin: de dagene mor ikke rakk å ta før fødselen, faller bort.
 *   Perioden etter fødselen regnes fra fødselen, så permisjonen slutter tidligere.
 * - Født før svangerskapsuke 33: perioden forlenges med dagene fra fødsel til termin
 *   (§ 14-10 a). Dette regnes i hele uker, som før.
 */

import { differenceInBusinessDays, differenceInCalendarDays, isValid } from 'date-fns';
import { LEAVE_CONFIG, PREMATURE_WEEKS_BEFORE_DUE_DATE } from '../constants';
import type { Coverage } from '../types';
import { subtractWeeks, weeksBetween } from './dates';

export type BirthTimingKind = 'not-born' | 'on-due-date' | 'premature' | 'early' | 'late';

export interface BirthTiming {
  kind: BirthTimingKind;
  /** Uker permisjonen forlenges ved fødsel før uke 33. 0 ellers. */
  prematureWeeks: number;
  /**
   * Kalenderdager fra termin til fødsel ved fødsel før termin (negativ) eller etter termin (positiv).
   * 0 når barnet ikke er født, kom på termin eller er prematurt (da brukes prematureWeeks).
   */
  shiftDays: number;
  /** Stønadsdager (hverdager) mor mister før fødsel fordi barnet kom før termin */
  lostPreBirthDays: number;
  /** Stønadsdager (hverdager) som trekkes fra fellesperioden fordi barnet kom etter termin */
  sharedReductionDays: number;
}

const NONE: BirthTiming = {
  kind: 'not-born',
  prematureWeeks: 0,
  shiftDays: 0,
  lostPreBirthDays: 0,
  sharedReductionDays: 0,
};

/**
 * Finner hvordan fødselsdatoen endrer permisjonen.
 * Uten fødselsdato (eller med ugyldig dato) planlegger vi ut fra termin.
 */
export function getBirthTiming(
  dueDate: Date,
  coverage: Coverage,
  birthDate: Date | null | undefined,
): BirthTiming {
  if (!birthDate || !isValid(birthDate) || !isValid(dueDate)) return NONE;

  const shift = differenceInCalendarDays(birthDate, dueDate);
  if (shift === 0) return { ...NONE, kind: 'on-due-date' };

  const preBirthWeeks = LEAVE_CONFIG[coverage].preBirth;
  const leaveStart = subtractWeeks(dueDate, preBirthWeeks);

  if (shift > 0) {
    return {
      ...NONE,
      kind: 'late',
      shiftDays: shift,
      sharedReductionDays: differenceInBusinessDays(birthDate, dueDate),
    };
  }

  // Før svangerskapsuke 33: utvidet periode, regnet i hele uker fra fødsel til ordinær start
  if (birthDate < subtractWeeks(dueDate, PREMATURE_WEEKS_BEFORE_DUE_DATE)) {
    return {
      ...NONE,
      kind: 'premature',
      prematureWeeks: Math.max(0, Math.round(weeksBetween(birthDate, leaveStart))),
    };
  }

  // Født før termin: dagene fra fødsel til termin, høyst de 15 dagene før fødsel, faller bort
  const lostPreBirthDays =
    birthDate <= leaveStart ? preBirthWeeks * 5 : differenceInBusinessDays(dueDate, birthDate);

  return { ...NONE, kind: 'early', shiftDays: shift, lostPreBirthDays };
}

/** Datoen planen regner fødselen fra: faktisk fødselsdato hvis den er kjent, ellers termin. */
export function getEffectiveBirthDate(dueDate: Date, birthDate: Date | null | undefined): Date {
  return birthDate && isValid(birthDate) ? birthDate : dueDate;
}
