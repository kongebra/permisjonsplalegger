/**
 * Datoberegninger for foreldrepermisjon
 */

import { differenceInCalendarDays } from 'date-fns';
import { LEAVE_CONFIG, WORK_DAYS_PER_WEEK } from '../constants';
import { isHoliday } from '../holidays';
import type {
  Coverage,
  ParentRights,
  LeaveSegment,
  LeaveResult,
  VacationWeek,
  GapInfo,
  JobType,
} from '../types';

/**
 * Legger til dager til en dato
 */
export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

/**
 * Legger til uker til en dato
 */
export function addWeeks(date: Date, weeks: number): Date {
  return addDays(date, weeks * 7);
}

/**
 * Trekker fra uker fra en dato
 */
export function subtractWeeks(date: Date, weeks: number): Date {
  return addWeeks(date, -weeks);
}

/**
 * Beregner antall dager mellom to datoer
 */
export function daysBetween(start: Date, end: Date): number {
  // Kalenderdager, ikke millisekunder: døgnet ved overgang til vintertid er 25 timer
  return differenceInCalendarDays(end, start);
}

/**
 * Beregner antall uker mellom to datoer (avrundet opp)
 */
export function weeksBetween(start: Date, end: Date): number {
  const days = daysBetween(start, end);
  return Math.ceil(days / 7);
}

/**
 * Beregner permisjonsstart (3 uker før termin)
 */
export function calculateLeaveStart(dueDate: Date, coverage: Coverage): Date {
  const config = LEAVE_CONFIG[coverage];
  return subtractWeeks(dueDate, config.preBirth);
}

/**
 * Totalt antall uker med foreldrepenger for hele familien.
 * Kun far/medmor har egne uker (40 ved 100%, 52 ved 80%), ellers gjelder
 * totalen for begge foreldre (49 / 61) som også er det kun mor får.
 */
export function getTotalLeaveWeeks(coverage: Coverage, rights: ParentRights): number {
  const config = LEAVE_CONFIG[coverage];
  return rights === 'father-only' ? config.fatherOnly.total : config.total;
}

/**
 * Antall uker med foreldrepenger per forelder i en gitt dekningsgrad.
 * `sharedWeeksToMother` er antall fellesuker til mor i samme dekningsgrad
 * og brukes kun når begge har rett.
 */
export function getParentLeaveWeeks(
  coverage: Coverage,
  rights: ParentRights,
  sharedWeeksToMother: number,
): { mother: number; father: number } {
  const config = LEAVE_CONFIG[coverage];

  if (rights === 'mother-only') {
    return { mother: config.total, father: 0 };
  }
  if (rights === 'father-only') {
    return { mother: 0, father: config.fatherOnly.total };
  }

  return {
    mother: config.preBirth + config.mother + sharedWeeksToMother,
    father: config.father + (config.shared - sharedWeeksToMother),
  };
}

/**
 * Beregner mors permisjonsperiode
 */
export function calculateMotherPeriod(
  leaveStart: Date,
  dueDate: Date,
  coverage: Coverage,
  sharedWeeksToMother: number,
  rights: ParentRights,
  prematureWeeks: number = 0,
): { start: Date; end: Date; weeks: number } {
  const config = LEAVE_CONFIG[coverage];

  let totalMotherWeeks: number;

  if (rights === 'mother-only') {
    // Mor får hele perioden
    totalMotherWeeks = config.total + prematureWeeks;
  } else if (rights === 'father-only') {
    // Mor får ingen permisjon; start/slutt settes til termindato så far starter riktig
    return { start: dueDate, end: dueDate, weeks: 0 };
  } else {
    // Begge har rett: mødrekvote + andel av fellesperiode
    totalMotherWeeks = config.preBirth + config.mother + sharedWeeksToMother + prematureWeeks;
  }

  const end = addWeeks(leaveStart, totalMotherWeeks);

  return {
    start: leaveStart,
    end,
    weeks: totalMotherWeeks,
  };
}

/**
 * Beregner fars permisjonsperiode
 * NB: Overlapp forkorter total kalendertid
 */
export function calculateFatherPeriod(
  motherEnd: Date,
  coverage: Coverage,
  sharedWeeksToMother: number,
  overlapWeeks: number,
  rights: ParentRights,
): { start: Date; end: Date; weeks: number } | null {
  if (rights === 'mother-only') {
    return null;
  }

  const config = LEAVE_CONFIG[coverage];

  let totalFatherWeeks: number;

  if (rights === 'father-only') {
    // Far får hele perioden (40 uker ved 100%, 52 uker ved 80%)
    totalFatherWeeks = config.fatherOnly.total;
  } else {
    // Begge har rett: fedrekvote + resten av fellesperiode
    const sharedWeeksToFather = config.shared - sharedWeeksToMother;
    totalFatherWeeks = config.father + sharedWeeksToFather;
  }

  // Far starter på motherEnd (som er eksklusiv = dagen etter mors siste dag)
  // Ved overlapp: far starter X uker før mor slutter
  let fatherStart: Date;
  if (overlapWeeks === 0) {
    // motherEnd er allerede eksklusiv (dagen etter mors siste dag)
    // så far starter direkte på motherEnd
    fatherStart = new Date(motherEnd);
  } else {
    fatherStart = subtractWeeks(motherEnd, overlapWeeks);
  }

  const fatherEnd = addWeeks(fatherStart, totalFatherWeeks);

  return {
    start: fatherStart,
    end: fatherEnd,
    weeks: totalFatherWeeks,
  };
}

/**
 * Teller hverdager (man-fre ekskl. helligdager) mellom to datoer
 */
export function countWorkdaysInRange(start: Date, end: Date): number {
  let count = 0;
  const current = new Date(start);
  while (current < end) {
    const day = current.getDay();
    if (day >= 1 && day <= 5 && !isHoliday(current)) count++;
    current.setDate(current.getDate() + 1);
  }
  return count;
}

/**
 * Beregner gap mellom permisjonsslutt og barnehagestart
 */
export function calculateGap(
  lastLeaveEnd: Date,
  daycareStartDate: Date
): GapInfo {
  const days = daysBetween(lastLeaveEnd, daycareStartDate);
  const weeks = Math.ceil(days / 7);
  const workDays = countWorkdaysInRange(lastLeaveEnd, daycareStartDate);

  return {
    start: lastLeaveEnd,
    end: daycareStartDate,
    weeks: Math.max(0, weeks),
    days: Math.max(0, days),
    workDays: Math.max(0, workDays),
  };
}

/**
 * Beregner feriedager som trengs for å dekke gap
 */
export function calculateVacationDaysNeeded(
  _gap: GapInfo,
  vacationWeeks: VacationWeek[]
): { mother: number; father: number } {
  const motherVacationWeeks = vacationWeeks.filter(
    (v) => v.parent === 'mother'
  ).length;
  const fatherVacationWeeks = vacationWeeks.filter(
    (v) => v.parent === 'father'
  ).length;

  return {
    mother: motherVacationWeeks * WORK_DAYS_PER_WEEK,
    father: fatherVacationWeeks * WORK_DAYS_PER_WEEK,
  };
}

/**
 * Bygger array av LeaveSegment for Gantt-visualisering
 */
export function buildLeaveSegments(
  dueDate: Date,
  coverage: Coverage,
  rights: ParentRights,
  sharedWeeksToMother: number,
  overlapWeeks: number,
  _daycareStartDate: Date,
  _vacationWeeks: VacationWeek[],
  prematureWeeks: number = 0,
  birthShiftDays: number = 0,
): LeaveSegment[] {
  const segments: LeaveSegment[] = [];
  const config = LEAVE_CONFIG[coverage];

  // Fødsel før eller etter termin (se birth-timing.ts). Prematur fødsel har egen modell i hele uker.
  const shift = prematureWeeks > 0 ? 0 : birthShiftDays;
  const birth = addDays(dueDate, shift);
  // Født etter termin: dagene etter termin trekkes fra fellesperioden, så slutten ligger fast
  let lateDaysLeft = Math.max(0, shift);
  // Kutter en periode med de dagene som gjenstår å trekke fra
  const shorten = (start: Date, weeks: number): { end: Date; weeks: number } => {
    const cut = Math.min(lateDaysLeft, weeks * 7);
    lateDaysLeft -= cut;
    return { end: addDays(addWeeks(start, weeks), -cut), weeks: weeks - cut / 7 };
  };

  // leaveStart med prematur-justering
  const normalLeaveStart = calculateLeaveStart(dueDate, coverage);
  const leaveStart = prematureWeeks > 0
    ? subtractWeeks(normalLeaveStart, prematureWeeks)
    : normalLeaveStart;

  if (rights === 'father-only') {
    // Far starter ved fødselen (termin hvis barnet ikke er født ennå)
    const fatherStart = birth;
    const noReqEnd = addWeeks(fatherStart, config.fatherOnly.noRequirement);
    // Født etter termin: perioden slutter fortsatt like lenge etter termin
    const withReq = shorten(noReqEnd, config.fatherOnly.withRequirement);
    const withReqEnd = withReq.end;

    segments.push({
      parent: 'father',
      type: 'quota',
      start: fatherStart,
      end: noReqEnd,
      weeks: config.fatherOnly.noRequirement,
    });

    segments.push({
      parent: 'father',
      type: 'activity-required',
      start: noReqEnd,
      end: withReqEnd,
      weeks: withReq.weeks,
    });

    return segments;
  }

  let currentDate = leaveStart;

  if (shift !== 0) {
    // Mor: Før fødsel, fra 3 uker før termin til fødselen.
    // Født før termin: resten av de 3 ukene faller bort. Født etter termin: perioden blir lengre.
    if (birth > leaveStart) {
      segments.push({
        parent: 'mother',
        type: 'preBirth',
        start: leaveStart,
        end: birth,
        weeks: daysBetween(leaveStart, birth) / 7,
      });
    }
    currentDate = birth;
  } else if (config.preBirth + prematureWeeks > 0) {
    // Mor: Før fødsel (3 uker + premature uker)
    const preBirthEnd = addWeeks(currentDate, config.preBirth + prematureWeeks);
    segments.push({
      parent: 'mother',
      type: 'preBirth',
      start: currentDate,
      end: preBirthEnd,
      weeks: config.preBirth + prematureWeeks,
    });
    currentDate = preBirthEnd;
  }

  // Mor: Obligatorisk etter fødsel (6 uker)
  const mandatoryEnd = addWeeks(currentDate, config.motherMandatoryPostBirth);
  segments.push({
    parent: 'mother',
    type: 'mandatory',
    start: currentDate,
    end: mandatoryEnd,
    weeks: config.motherMandatoryPostBirth,
  });
  currentDate = mandatoryEnd;

  // Mor: Resten av mødrekvote (mother - 6 obligatoriske uker som er del av mødrekvote)
  const remainingMotherQuota = config.mother - config.motherMandatoryPostBirth;
  if (remainingMotherQuota > 0) {
    const quotaEnd = addWeeks(currentDate, remainingMotherQuota);
    segments.push({
      parent: 'mother',
      type: 'quota',
      start: currentDate,
      end: quotaEnd,
      weeks: remainingMotherQuota,
    });
    currentDate = quotaEnd;
  }

  // Mor: Fellesperiode
  // Ved "begge har rett": sharedWeeksToMother fra slider
  // Ved "kun mor": hele fellesperioden går til mor
  const motherSharedWeeks = rights === 'mother-only' ? config.shared : sharedWeeksToMother;
  if (motherSharedWeeks > 0) {
    const shared = shorten(currentDate, motherSharedWeeks);
    if (shared.end > currentDate) {
      segments.push({
        parent: 'mother',
        type: 'shared',
        start: currentDate,
        end: shared.end,
        weeks: shared.weeks,
      });
    }
    currentDate = shared.end;
  }

  // Mor: Fedrekvoten (kun når mor er alene - hun får hele permisjonen)
  if (rights === 'mother-only' && config.father > 0) {
    const fatherQuotaEnd = addWeeks(currentDate, config.father);
    segments.push({
      parent: 'mother',
      type: 'quota', // Vises som vanlig kvote, men går til mor
      start: currentDate,
      end: fatherQuotaEnd,
      weeks: config.father,
    });
    currentDate = fatherQuotaEnd;
  }

  const motherEnd = currentDate;

  if (rights === 'mother-only') {
    return segments;
  }

  // Far starter når mor er ferdig (eksklusiv slutt), eventuelt tidligere ved overlapp
  const fatherStartBase = motherEnd;

  // Far: Starter før mor slutter hvis overlapp
  const fatherStart = subtractWeeks(fatherStartBase, overlapWeeks);
  const sharedWeeksToFather = config.shared - sharedWeeksToMother;

  // Far: Overlapp-periode
  if (overlapWeeks > 0) {
    segments.push({
      parent: 'father',
      type: 'overlap',
      start: fatherStart,
      end: fatherStartBase,
      weeks: overlapWeeks,
    });
  }

  // Far: Fedrekvote
  const fatherQuotaStart = fatherStartBase;
  const fatherQuotaEnd = addWeeks(fatherQuotaStart, config.father - overlapWeeks);
  if (config.father - overlapWeeks > 0) {
    segments.push({
      parent: 'father',
      type: 'quota',
      start: fatherQuotaStart,
      end: fatherQuotaEnd,
      weeks: config.father - overlapWeeks,
    });
  }

  // Far: Fellesperiode
  if (sharedWeeksToFather > 0) {
    const fatherSharedStart = fatherQuotaEnd;
    const shared = shorten(fatherSharedStart, sharedWeeksToFather);
    if (shared.end > fatherSharedStart) {
      segments.push({
        parent: 'father',
        type: 'shared',
        start: fatherSharedStart,
        end: shared.end,
        weeks: shared.weeks,
      });
    }
  }

  return segments;
}

/**
 * Hovedfunksjon: Beregner hele permisjonsfordelingen
 */
export function calculateLeave(
  dueDate: Date,
  coverage: Coverage,
  rights: ParentRights,
  sharedWeeksToMother: number,
  overlapWeeks: number,
  daycareStartDate: Date,
  vacationWeeks: VacationWeek[] = [],
  prematureWeeks: number = 0,
  birthShiftDays: number = 0,
): LeaveResult {
  // Prematur fødsel: leaveStart flyttes X uker bakover
  const leaveStart = prematureWeeks > 0
    ? subtractWeeks(calculateLeaveStart(dueDate, coverage), prematureWeeks)
    : calculateLeaveStart(dueDate, coverage);
  const birth = prematureWeeks > 0 ? dueDate : addDays(dueDate, birthShiftDays);

  const segments = buildLeaveSegments(
    dueDate,
    coverage,
    rights,
    sharedWeeksToMother,
    overlapWeeks,
    daycareStartDate,
    vacationWeeks,
    prematureWeeks,
    birthShiftDays,
  );

  // Periodene for hver forelder er summen av segmentene deres
  const motherPeriod = periodFromSegments(segments, 'mother') ?? { start: birth, end: birth, weeks: 0 };
  const fatherPeriod = periodFromSegments(segments, 'father');

  // Finn siste slutt-dato
  const lastLeaveEnd = fatherPeriod
    ? new Date(Math.max(motherPeriod.end.getTime(), fatherPeriod.end.getTime()))
    : motherPeriod.end;

  const gap = calculateGap(lastLeaveEnd, daycareStartDate);
  const vacationDaysNeeded = calculateVacationDaysNeeded(gap, vacationWeeks);

  // Total kalendertid (overlapp forkorter denne)
  // Far-only: permisjon starter ved fødsel, ikke 3 uker før termin
  const calendarStart = rights === 'father-only' ? birth : motherPeriod.start;
  const totalCalendarWeeks = weeksBetween(calendarStart, lastLeaveEnd);

  return {
    segments,
    mother: motherPeriod,
    father: fatherPeriod ?? { start: leaveStart, end: leaveStart, weeks: 0 },
    overlap:
      overlapWeeks > 0 && fatherPeriod
        ? {
            start: subtractWeeks(motherPeriod.end, overlapWeeks),
            end: motherPeriod.end,
            weeks: overlapWeeks,
          }
        : null,
    gap,
    totalCalendarWeeks,
    vacationDaysNeeded,
  };
}

/** Første start, siste slutt og sum av uker for én forelders segmenter */
function periodFromSegments(
  segments: LeaveSegment[],
  parent: 'mother' | 'father',
): { start: Date; end: Date; weeks: number } | null {
  const own = segments.filter((s) => s.parent === parent);
  if (own.length === 0) return null;
  return {
    start: new Date(Math.min(...own.map((s) => s.start.getTime()))),
    end: new Date(Math.max(...own.map((s) => s.end.getTime()))),
    weeks: own.reduce((sum, s) => sum + s.weeks, 0),
  };
}

/**
 * Get day of week (0 = Sunday, 1 = Monday, ... 6 = Saturday)
 */
function getDay(date: Date): number {
  return date.getDay();
}

/**
 * Count vacation days used in a period based on job type
 * - Office (man-fre): Weekdays 1-5 minus holidays
 * - Shift (man-lør): Weekdays 1-6, holidays count as normal work days
 */
export function countVacationDays(start: Date, end: Date, jobType: JobType): number {
  let count = 0;
  const current = new Date(start);

  while (current < end) {
    const weekday = getDay(current);

    if (jobType === 'office') {
      // Monday-Friday (1-5), minus holidays
      if (weekday >= 1 && weekday <= 5 && !isHoliday(current)) {
        count++;
      }
    } else {
      // Shift work: Monday-Saturday (1-6), holidays count as normal
      if (weekday >= 1 && weekday <= 6) {
        count++;
      }
    }

    current.setDate(current.getDate() + 1);
  }

  return count;
}
