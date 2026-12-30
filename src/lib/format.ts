/**
 * Shared formatting utilities
 */

import { format, isSameDay, isSameMonth, isSameYear, subDays } from 'date-fns';
import { nb } from 'date-fns/locale';
import { WORK_DAYS_PER_WEEK } from './constants';

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('nb-NO', {
    style: 'currency',
    currency: 'NOK',
    maximumFractionDigits: 0,
  }).format(value);
}

/** Velger entall for nøyaktig 1, ellers flertall (norsk: "1 uke", "2 uker") */
export function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

/** "1 uke" / "3 uker" */
export function formatWeeks(count: number): string {
  return pluralize(count, 'uke', 'uker');
}

/** "1 dag" / "3 dager" */
export function formatDays(count: number): string {
  return pluralize(count, 'dag', 'dager');
}

/**
 * Arbeidsdager (man-fre) som uker og dager i en 5-dagers uke:
 * 51 -> "10 uker 1 dag", 5 -> "1 uke", 3 -> "3 dager".
 * Samme format som gap-statusen i kalenderen.
 */
export function formatWorkdays(workDays: number): string {
  const weeks = Math.floor(workDays / WORK_DAYS_PER_WEEK);
  const days = workDays % WORK_DAYS_PER_WEEK;
  if (weeks === 0) return formatDays(days);
  return days > 0 ? `${formatWeeks(weeks)} ${formatDays(days)}` : formatWeeks(weeks);
}

/** Kalenderdager som uker og dager: 35 -> "5 uker", 9 -> "1 uke 2 dager", 3 -> "3 dager" */
export function formatCalendarDays(days: number): string {
  const weeks = Math.floor(days / 7);
  const rest = days % 7;
  if (weeks === 0) return formatDays(rest);
  return rest > 0 ? `${formatWeeks(weeks)} ${formatDays(rest)}` : formatWeeks(weeks);
}

/** Permisjonsuker som kan ha dager i tillegg (f.eks. ved fødsel etter termin): 17.8 -> "17 uker 4 dager", 0 -> "0 uker" */
export function formatLeaveWeeks(weeks: number): string {
  const workDays = Math.round(weeks * WORK_DAYS_PER_WEEK);
  return workDays === 0 ? formatWeeks(0) : formatWorkdays(workDays);
}

/**
 * Datoområde for visning, med inklusiv sluttdato (internt er slutten eksklusiv):
 * "20.–31. juli", "28. juli – 3. aug." og "28. des. 2027 – 3. jan. 2028".
 */
export function formatDateRange(start: Date, endExclusive: Date): string {
  const last = subDays(endExclusive, 1);
  if (isSameDay(start, last)) return format(start, 'd. MMMM', { locale: nb });
  if (!isSameYear(start, last)) {
    return `${format(start, 'd. MMM yyyy', { locale: nb })} – ${format(last, 'd. MMM yyyy', { locale: nb })}`;
  }
  if (isSameMonth(start, last)) {
    return `${format(start, 'd.', { locale: nb })}–${format(last, 'd. MMMM', { locale: nb })}`;
  }
  return `${format(start, 'd. MMM', { locale: nb })} – ${format(last, 'd. MMM', { locale: nb })}`;
}

/**
 * Måneder fra og med første til og med siste: "juli 2027", "januar–juli 2028"
 * og "november 2027 – februar 2028".
 */
export function formatMonthSpan(first: Date, last: Date): string {
  if (isSameMonth(first, last)) return format(first, 'MMMM yyyy', { locale: nb });
  if (isSameYear(first, last)) {
    return `${format(first, 'MMMM', { locale: nb })}–${format(last, 'MMMM yyyy', { locale: nb })}`;
  }
  return `${format(first, 'MMMM yyyy', { locale: nb })} – ${format(last, 'MMMM yyyy', { locale: nb })}`;
}
