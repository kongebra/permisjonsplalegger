import { describe, expect, test } from 'bun:test';
import { format } from 'date-fns';
import { buildChecklist, employerNoticeWeeks } from './checklist';
import { calculateLeave } from './dates';
import { initializePeriodsFromLeave } from '../planner/initialize-periods';
import type { ParentRights } from '../types';

// Termin 15. juni 2026, 100 % og barnehagestart 1. august 2027, som i e2e-testene
const dueDate = new Date(2026, 5, 15);
const daycare = new Date(2027, 7, 1);
const d = (date: Date | null) => (date ? format(date, 'yyyy-MM-dd') : null);

function checklist(rights: ParentRights = 'both', daycareStart: Date | null = daycare) {
  const leave = calculateLeave(dueDate, 100, rights, 8, 0, daycare);
  const periods = initializePeriodsFromLeave(leave);
  return { leave, items: buildChecklist({ periods, rights, dueDate, birthDate: null, daycareStart }) };
}

describe('employerNoticeWeeks', () => {
  test('følger grensene i arbeidsmiljøloven § 12-7', () => {
    expect(employerNoticeWeeks(14)).toBeNull();
    expect(employerNoticeWeeks(15)).toBe(1);
    expect(employerNoticeWeeks(84)).toBe(1);
    expect(employerNoticeWeeks(85)).toBe(4);
    expect(employerNoticeWeeks(365)).toBe(4);
    expect(employerNoticeWeeks(366)).toBe(12);
  });
});

describe('buildChecklist', () => {
  test('mor søker 6–4 uker før første permisjonsdag', () => {
    const { leave, items } = checklist();
    const apply = items.find((i) => i.id === 'apply-mother')!;
    expect(d(leave.mother.start)).toBe('2026-05-25');
    expect(d(apply.from)).toBe('2026-04-13');
    expect(d(apply.to)).toBe('2026-04-27');
    expect(apply.detail).toContain('svangerskapsuke 22');
  });

  test('far søker 6–4 uker før sin første permisjonsdag', () => {
    const { leave, items } = checklist();
    const apply = items.find((i) => i.id === 'apply-father')!;
    expect(d(apply.from)).toBe(d(new Date(leave.father.start.getTime() - 42 * 86_400_000)));
    expect(apply.title).toBe('Far eller medmor søker om foreldrepenger');
  });

  test('varsel til arbeidsgiver senest 4 uker før når permisjonen er over tolv uker', () => {
    const { items } = checklist();
    const notice = items.find((i) => i.id === 'employer-mother')!;
    expect(d(notice.from)).toBe('2026-04-27');
    expect(notice.detail).toBe('Fravær over tolv uker skal varsles senest 4 uker før.');
  });

  test('siste frist er når barnet fyller 3 år, og barnehagesøknaden står sist uten dato', () => {
    const { items } = checklist();
    expect(d(items.find((i) => i.id === 'use-by')!.from)).toBe('2029-06-15');
    const last = items[items.length - 1];
    expect(last.id).toBe('daycare');
    expect(last.from).toBeNull();
    expect(last.detail).toContain('opptaket i 2027');
  });

  test('punktene med dato er sortert', () => {
    const dated = checklist().items.filter((i) => i.from).map((i) => i.from!.getTime());
    expect(dated).toEqual([...dated].sort((a, b) => a - b));
  });

  test('bare mor: ingen punkter for far, og uten barnehage ingen barnehagesøknad', () => {
    const { items } = checklist('mother-only', null);
    expect(items.some((i) => i.parent === 'father')).toBe(false);
    expect(items.some((i) => i.kind === 'daycare')).toBe(false);
  });

  test('for tidlig fødsel flytter treårsfristen', () => {
    const leave = calculateLeave(dueDate, 100, 'both', 8, 0, daycare);
    const items = buildChecklist({
      periods: initializePeriodsFromLeave(leave),
      rights: 'both',
      dueDate,
      birthDate: new Date(2026, 4, 1),
      daycareStart: daycare,
    });
    expect(d(items.find((i) => i.id === 'use-by')!.from)).toBe('2029-05-01');
  });
});

describe('fars to uker rundt fødselen', () => {
  const find = (rights: ParentRights, birthDate: Date | null = null) =>
    buildChecklist({ periods: [], rights, dueDate, birthDate, daycareStart: null }).find((i) => i.id === 'around-birth');

  test('fra to uker før termin til og med dagen før det har gått seks uker', () => {
    // Termin mandag 15. juni 2026: 1. juni til og med søndag 26. juli
    expect(d(find('both')!.from)).toBe('2026-06-01');
    expect(d(find('both')!.to)).toBe('2026-07-26');
  });

  test('slutten følger fødselsdatoen, og starten er aldri etter fødselen', () => {
    expect(d(find('both', new Date(2026, 5, 20))!.to)).toBe('2026-07-31');
    expect(d(find('both', new Date(2026, 4, 25))!.from)).toBe('2026-05-25');
  });

  test('vises bare når begge har rett', () => {
    expect(find('mother-only')).toBeUndefined();
    expect(find('father-only')).toBeUndefined();
  });
});
