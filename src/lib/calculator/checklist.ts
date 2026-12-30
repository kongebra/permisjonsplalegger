import { addWeeks, addYears, differenceInCalendarDays, isValid, max as maxDate, min as minDate, subDays, subWeeks } from 'date-fns';
import { DEADLINES, FATHER_AROUND_BIRTH } from '../constants';
import type { CustomPeriod, Parent, ParentRights } from '../types';

export type ChecklistItemKind = 'apply' | 'employer' | 'aroundBirth' | 'daycare' | 'useBy';

export interface ChecklistItem {
  id: string;
  kind: ChecklistItemKind;
  parent?: Parent;
  /** Første dag i vinduet, eller fristen når det bare er én dato. `null` når datoen settes av andre (kommunen). */
  from: Date | null;
  /** Siste dag i vinduet, eller samme som `from` */
  to: Date | null;
  title: string;
  detail: string;
  sourceUrl: string;
}

export interface ChecklistInput {
  periods: CustomPeriod[];
  rights: ParentRights;
  dueDate: Date;
  /** Faktisk fødselsdato ved for tidlig fødsel, ellers `null` */
  birthDate: Date | null;
  /** Barnehagestart, eller `null` når barnehage ikke er valgt */
  daycareStart: Date | null;
}

const NAV_URL = 'https://www.nav.no/foreldrepenger';
const AML_URL = 'https://lovdata.no/lov/2005-06-17-62/%C2%A712-7';
const DAYCARE_URL = 'https://lovdata.no/lov/2005-06-17-64/%C2%A716';

const PARENT_NAMES: Record<Parent, string> = { mother: 'Mor', father: 'Far eller medmor' };

/** Første og siste permisjonsdag (eksklusiv slutt) for en forelder, eller `null` */
function leaveSpan(periods: CustomPeriod[], parent: Parent): { start: Date; end: Date } | null {
  const own = periods.filter(
    (p) => p.parent === parent && p.type === 'permisjon' && isValid(p.startDate) && isValid(p.endDate),
  );
  if (own.length === 0) return null;
  return { start: minDate(own.map((p) => p.startDate)), end: maxDate(own.map((p) => p.endDate)) };
}

/** Uker i forveien arbeidsgiver skal varsles (arbeidsmiljøloven § 12-7), eller `null` for korte fravær */
export function employerNoticeWeeks(absenceDays: number): number | null {
  const rule = DEADLINES.employerNotice.find((r) => absenceDays > r.absenceOverDays);
  return rule ? rule.noticeWeeks : null;
}

/**
 * Huskeliste med frister som følger av planen (docs/nav/frister.md), sortert etter dato.
 * Punkter uten dato (barnehagesøknaden) kommer sist.
 */
export function buildChecklist(input: ChecklistInput): ChecklistItem[] {
  const { periods, rights, dueDate, birthDate, daycareStart } = input;
  if (!isValid(dueDate)) return [];
  const items: ChecklistItem[] = [];
  const parents: Parent[] = rights === 'both' ? ['mother', 'father'] : [rights === 'mother-only' ? 'mother' : 'father'];

  for (const parent of parents) {
    const span = leaveSpan(periods, parent);
    if (!span) continue;
    const name = PARENT_NAMES[parent];

    // Søknad: NAV anbefaler 4–6 uker før, og mor kan tidligst søke i svangerskapsuke 22
    let from = subWeeks(span.start, DEADLINES.applyEarliestWeeksBefore);
    const to = subWeeks(span.start, DEADLINES.applyLatestWeeksBefore);
    let detail = 'Nav anbefaler 4–6 uker før permisjonen. Søker du for sent, mister du dager.';
    if (parent === 'mother') {
      const earliest = subWeeks(dueDate, DEADLINES.motherEarliestApplyWeeksBeforeDue);
      if (from < earliest) from = earliest;
      detail = `Tidligst i svangerskapsuke 22. ${detail} Dekningsgraden gjelder dere begge.`;
    }
    items.push({
      id: `apply-${parent}`,
      kind: 'apply',
      parent,
      from,
      to,
      title: `${name} søker om foreldrepenger`,
      detail,
      sourceUrl: NAV_URL,
    });

    // Varsel til arbeidsgiver etter hvor langt fraværet er
    const absenceDays = differenceInCalendarDays(span.end, span.start);
    const noticeWeeks = employerNoticeWeeks(absenceDays);
    if (noticeWeeks !== null) {
      const deadline = subWeeks(span.start, noticeWeeks);
      items.push({
        id: `employer-${parent}`,
        kind: 'employer',
        parent,
        from: deadline,
        to: deadline,
        title: `${name} sier fra til arbeidsgiveren`,
        detail: `Fravær ${noticeWeeks === 12 ? 'over ett år' : noticeWeeks === 4 ? 'over tolv uker' : 'over to uker'} skal varsles senest ${noticeWeeks === 1 ? 'én uke' : `${noticeWeeks} uker`} før.`,
        sourceUrl: AML_URL,
      });
    }
  }

  const born = birthDate && isValid(birthDate) ? birthDate : dueDate;

  // Fars to uker sammen med mor. Dekker arbeidsgiveren dem, kan kvoten spares til senere.
  if (rights === 'both') {
    items.push({
      id: 'around-birth',
      kind: 'aroundBirth',
      parent: 'father',
      from: minDate([subWeeks(dueDate, FATHER_AROUND_BIRTH.weeksBeforeDue), born]),
      to: subDays(addWeeks(born, FATHER_AROUND_BIRTH.weeksAfterBirth), 1),
      title: `${PARENT_NAMES.father} kan være hjemme rundt fødselen`,
      detail: `Inntil ${FATHER_AROUND_BIRTH.weeks} uker av kvoten kan brukes samtidig med mor. Spør arbeidsgiveren først, for mange får disse ukene dekket der. Da kan kvoten spares til senere.`,
      sourceUrl: NAV_URL,
    });
  }

  // Siste frist for å bruke foreldrepengene
  const useBy = addYears(born, DEADLINES.useLeaveBeforeAgeYears);
  items.push({
    id: 'use-by',
    kind: 'useBy',
    from: useBy,
    to: useBy,
    title: 'Foreldrepengene må være tatt ut',
    detail: 'Uker som ikke er tatt ut før barnet fyller 3 år, går tapt.',
    sourceUrl: NAV_URL,
  });

  items.sort((a, b) => (a.from?.getTime() ?? Infinity) - (b.from?.getTime() ?? Infinity));

  // Barnehagesøknaden har kommunens frist, så den står uten dato til slutt
  if (daycareStart && isValid(daycareStart)) {
    items.push({
      id: 'daycare',
      kind: 'daycare',
      from: null,
      to: null,
      title: 'Søk om barnehageplass',
      detail: `Søk innen kommunens frist for opptaket i ${daycareStart.getFullYear()} for å ha rett til plass.`,
      sourceUrl: DAYCARE_URL,
    });
  }

  return items;
}
