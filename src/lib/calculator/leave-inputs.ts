/**
 * Hjelpere som gjør om valgene i veiviseren til input for calculateLeave.
 */

import type { Coverage } from '../types';
import { getBirthTiming } from './birth-timing';
import { getMaxSharedWeeksToMother } from './dates';

/**
 * Antall ekstra uker permisjon ved prematur fødsel (før uke 33), i hele uker.
 * Gir 0 uten fødselsdato, eller når barnet er født i uke 33 eller senere.
 */
export function getPrematureWeeks(
  dueDate: Date,
  coverage: Coverage,
  birthDate: Date | null | undefined,
): number {
  return getBirthTiming(dueDate, coverage, birthDate).prematureWeeks;
}

/**
 * Gjør om fellesuker til mor fra én dekningsgrad til en annen.
 *
 * Store og kalender lagrer `sharedWeeksToMother` i valgt dekningsgrads enhet
 * (16 fellesuker ved 100 %, 20 ved 80 %). Når vi bytter dekningsgrad, eller
 * regner på den andre dekningsgraden i økonomisammenligningen, beholder vi
 * andelen og runder til hele uker. Samme regel overalt, slik at kalender,
 * oppsummering og økonomi viser de samme ukene.
 */
export function convertSharedWeeksToMother(
  sharedWeeksToMother: number,
  from: Coverage,
  to: Coverage,
): number {
  if (from === to) return sharedWeeksToMother;
  const maxTo = getMaxSharedWeeksToMother(to);
  const ratio = sharedWeeksToMother / getMaxSharedWeeksToMother(from);
  return Math.min(maxTo, Math.max(0, Math.round(ratio * maxTo)));
}
