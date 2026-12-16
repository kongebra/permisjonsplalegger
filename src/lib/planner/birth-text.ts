/**
 * Forklaring til foreldrene på hva fødselsdatoen gjør med planen.
 * Tallene kommer fra getBirthTiming i src/lib/calculator/birth-timing.ts.
 */

import type { BirthTiming } from '@/lib/calculator/birth-timing';
import { formatCalendarDays, formatWorkdays } from '@/lib/format';

export function describeBirthTiming(timing: BirthTiming): string | null {
  switch (timing.kind) {
    case 'not-born':
      return null;
    case 'on-due-date':
      return 'Barnet kom på termin, så permisjonen er som planlagt.';
    case 'late': {
      const after = formatCalendarDays(timing.shiftDays);
      return timing.sharedReductionDays > 0
        ? `Barnet kom ${after} etter termin. Permisjonen slutter samme dag som planlagt, men fellesperioden blir ${formatWorkdays(timing.sharedReductionDays)} kortere.`
        : `Barnet kom ${after} etter termin, i helgen. Permisjonen er som planlagt.`;
    }
    case 'early': {
      const before = formatCalendarDays(-timing.shiftDays);
      const lost =
        timing.lostPreBirthDays > 0
          ? `${formatWorkdays(timing.lostPreBirthDays)} av permisjonen før fødsel faller bort, og`
          : 'Ingen dager før fødsel faller bort, men';
      return `Barnet kom ${before} før termin. ${lost} permisjonen slutter ${before} tidligere.`;
    }
    case 'premature':
      return 'Barnet kom før svangerskapsuke 33. Nav forlenger permisjonen med dagene fra fødselen til termin, så den slutter omtrent som planlagt.';
  }
}
