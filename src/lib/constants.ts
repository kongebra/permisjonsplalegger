/**
 * Konstanter for permisjonsberegninger
 * G (Grunnbeløpet) oppdateres årlig av NAV - sjekk nav.no for gjeldende verdi
 */

export const G = 136_549; // Grunnbeløpet per 1. mai 2026

// Maks beregningsgrunnlag for NAV (6G)
export const MAX_BASIS = 6 * G;

// NAV: valget av dekningsgrad i mors søknad gjelder også far/medmor og kan ikke gjøres om.
// Kilde: https://www.nav.no/foreldrepenger (se docs/nav/foreldrepenger.md)
export const COVERAGE_IS_FINAL =
  'Dekningsgraden gjelder for begge foreldrene, og den kan ikke endres etter at dere har søkt NAV.';

// Unntaket for de 6 ukene etter fødselen (docs/nav/foreldrepenger.md)
export const MANDATORY_LEAVE_EXCEPTION =
  'Unntak: Er mor syk, eller er mor eller barnet lagt inn på sykehus, kan ukene brukes senere. Kontakt Nav hvis det gjelder dere.';

// Dekningsgrad som andel av lønn
export const COVERAGE_RATE = {
  100: 1.0,
  80: 0.8,
} as const;

export const WORK_DAYS_PER_MONTH = 21.7; // Standard for beregning av dagsats

// Under denne forskjellen (kr) kaller vi valget mellom 80% og 100% en liten forskjell
export const SMALL_ECONOMY_DIFFERENCE = 10_000;

// En årsak nevnes i anbefalingen bare hvis den utgjør minst denne andelen av forskjellen
export const MIN_RECOMMENDATION_REASON_SHARE = 0.1;

// Ukedager i en arbeidsuke (NAV bruker 5-dagers uke)
export const WORK_DAYS_PER_WEEK = 5;

// Én stønadsdag hos NAV som andel av en uke. Uker med dager i tillegg skrives som f.eks. 20 + ONE_LEAVE_DAY.
const ONE_LEAVE_DAY = 1 / WORK_DAYS_PER_WEEK;

export const LEAVE_CONFIG = {
  100: {
    total: 49,
    mother: 15, // Mødrekvote
    father: 15, // Fedrekvote
    shared: 16, // Fellesperiode
    preBirth: 3, // Uker før termin
    motherMandatoryPostBirth: 6, // Obligatoriske uker etter fødsel
    fatherOnly: {
      noRequirement: 10,   // Fritt å ta ut uten aktivitetskrav
      withRequirement: 30, // Krever at mor er i godkjent aktivitet
      total: 40,           // NAV: 40 uker ved 100%
    },
  },
  80: {
    total: 61 + ONE_LEAVE_DAY, // NAV: 61 uker og 1 dag
    mother: 19,
    father: 19,
    shared: 20 + ONE_LEAVE_DAY, // NAV: 20 uker og 1 dag
    preBirth: 3,
    motherMandatoryPostBirth: 6,
    fatherOnly: {
      noRequirement: 10,
      withRequirement: 42 + ONE_LEAVE_DAY, // NAV: 42 uker og 1 dag
      total: 52 + ONE_LEAVE_DAY,           // NAV: 52 uker og 1 dag
    },
  },
} as const;

// Feriepenger: NAV dekker kun de første X ukene
export const FERIEPENGER_NAV_WEEKS = {
  100: 12,
  80: 15,
} as const;

// Feriepengesats etter ferieloven § 10 nr. 2: 10,2 % av feriepengegrunnlaget.
// Over 60 år med rett til ekstraferie forhøyes satsen med 2,3 prosentpoeng (12,5 %, § 10 nr. 3),
// men det er ikke modellert. 12 % er en vanlig tariff- eller avtalesats ved fem ukers ferie,
// ikke lovens sats, og brukes ikke i appen.
export const FERIEPENGER_RATE = 0.102;

// Kontantstøtte for barn uten fulltidsplass i barnehage (docs/nav/kontantstotte.md).
// Full sats per måned, fra og med måneden barnet fyller 13 måneder til og med måneden det fyller 19, høyst 7 måneder.
export const KONTANTSTOTTE = {
  monthlyAmount: 7_500,
  fromAgeMonths: 13,
  toAgeMonths: 19,
  maxMonths: 7,
} as const;

// Frister rundt søknad og varsel (docs/nav/frister.md)
export const DEADLINES = {
  /** NAV anbefaler å søke 4–6 uker før perioden starter */
  applyEarliestWeeksBefore: 6,
  applyLatestWeeksBefore: 4,
  /** Mor kan tidligst søke i svangerskapsuke 22, altså 18 uker før termin (uke 40) */
  motherEarliestApplyWeeksBeforeDue: 18,
  /** Foreldrepengene må tas ut før barnet fyller 3 år */
  useLeaveBeforeAgeYears: 3,
  /** Arbeidsmiljøloven § 12-7: varsel i forveien etter hvor langt fraværet er */
  employerNotice: [
    { absenceOverDays: 365, noticeWeeks: 12 }, // utover ett år
    { absenceOverDays: 12 * 7, noticeWeeks: 4 }, // utover tolv uker
    { absenceOverDays: 2 * 7, noticeWeeks: 1 }, // utover to uker
  ],
} as const;

// Far eller medmor kan ta to uker av kvoten samtidig med mor rundt fødselen (docs/nav/foreldrepenger.md)
export const FATHER_AROUND_BIRTH = {
  weeks: 2,
  weeksBeforeDue: 2,
  weeksAfterBirth: 6,
} as const;

// Fødsel før svangerskapsuke 33, altså mer enn 7 uker før termin, gir utvidet periode (ftrl. § 14-10 a)
export const PREMATURE_WEEKS_BEFORE_DUE_DATE = 7;

// Wizard steg-konfigurasjon (single source of truth)
export const WIZARD_STEPS = [
  { key: 'dueDate', label: 'Termin' },
  { key: 'rights', label: 'Rettigheter' },
  { key: 'coverage', label: 'Dekning' },
  { key: 'distribution', label: 'Fordeling' },
  { key: 'daycare', label: 'Barnehage' },
  { key: 'jobSettings', label: 'Jobb' },
  { key: 'economy', label: 'Økonomi' },
  { key: 'summary', label: 'Oppsummering' },
] as const;

export const TOTAL_WIZARD_STEPS = WIZARD_STEPS.length;
