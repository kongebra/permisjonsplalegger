/**
 * Barnehageretten følger fødselsmåneden (docs/nav/barnehagerett.md), ikke termin.
 * Kommer barnet på andre siden av et månedsskifte enn termin, kan retten flytte seg mye,
 * for eksempel fra november året etter til august året deretter når barnet kommer i desember.
 */

import { addDays, endOfMonth, isSameDay, startOfMonth, subDays } from 'date-fns';
import { getDefaultDaycareStart } from './index';

/** Hvor tidlig og sent fødselen vanligvis skjer: fra 3 uker før til 2 uker etter termin */
const EARLY_WINDOW_DAYS = 21;
const LATE_WINDOW_DAYS = 14;

export interface DaycareBirthRisk {
  direction: 'early' | 'late';
  /** Første dag (late) eller siste dag (early) i den andre måneden */
  boundary: Date;
  /** Barnehagestart hvis barnet kommer på termin */
  plannedDaycareStart: Date;
  /** Barnehagestart hvis barnet kommer på andre siden av månedsskiftet */
  daycareStart: Date;
}

/**
 * Finner månedsskifter i fødselsvinduet rundt termin som endrer retten til barnehageplass.
 * Gir en tom liste når terminen ikke ligger nær et slikt skifte.
 */
export function getDaycareBirthRisks(dueDate: Date): DaycareBirthRisk[] {
  const planned = getDefaultDaycareStart(dueDate);
  const risks: DaycareBirthRisk[] = [];

  const lastDayBefore = subDays(startOfMonth(dueDate), 1);
  if (lastDayBefore >= subDays(dueDate, EARLY_WINDOW_DAYS)) {
    const start = getDefaultDaycareStart(lastDayBefore);
    if (!isSameDay(start, planned)) {
      risks.push({ direction: 'early', boundary: lastDayBefore, plannedDaycareStart: planned, daycareStart: start });
    }
  }

  const firstDayAfter = addDays(endOfMonth(dueDate), 1);
  if (startOfMonth(firstDayAfter) <= addDays(dueDate, LATE_WINDOW_DAYS)) {
    const boundary = startOfMonth(firstDayAfter);
    const start = getDefaultDaycareStart(boundary);
    if (!isSameDay(start, planned)) {
      risks.push({ direction: 'late', boundary, plannedDaycareStart: planned, daycareStart: start });
    }
  }

  return risks;
}
