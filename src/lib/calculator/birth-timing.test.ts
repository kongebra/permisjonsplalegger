import { describe, expect, test } from 'bun:test';
import { getBirthTiming, getEffectiveBirthDate } from './birth-timing';
import { addDays, addWeeks, calculateLeave } from './dates';

// Termin mandag 6. juli 2026. Mor starter 15. juni (3 uker før).
const due = new Date(2026, 6, 6);
const daycare = new Date(2027, 7, 1);

const leave = (birthShiftDays: number, rights: 'both' | 'mother-only' | 'father-only' = 'both', toMother = 8) =>
  calculateLeave(due, 100, rights, toMother, 0, daycare, [], 0, birthShiftDays);

const seg = (r: ReturnType<typeof calculateLeave>, parent: string, type: string) =>
  r.segments.find((s) => s.parent === parent && s.type === type);

describe('getBirthTiming', () => {
  test('uten fødselsdato planlegger vi fra termin', () => {
    expect(getBirthTiming(due, 100, null).kind).toBe('not-born');
    expect(getBirthTiming(due, 100, new Date(Number.NaN)).kind).toBe('not-born');
  });

  test('født på termin endrer ingenting', () => {
    expect(getBirthTiming(due, 100, new Date(2026, 6, 6))).toMatchObject({ kind: 'on-due-date', shiftDays: 0 });
  });

  test('født én dag etter termin: én dag trekkes fra fellesperioden', () => {
    expect(getBirthTiming(due, 100, new Date(2026, 6, 7))).toMatchObject({
      kind: 'late',
      shiftDays: 1,
      sharedReductionDays: 1,
    });
  });

  test('født lørdag etter termin: bare hverdagene trekkes fra', () => {
    expect(getBirthTiming(due, 100, new Date(2026, 6, 11))).toMatchObject({ shiftDays: 5, sharedReductionDays: 5 });
  });

  test('født én uke før termin: mor mister en uke av perioden før fødsel', () => {
    expect(getBirthTiming(due, 100, new Date(2026, 5, 29))).toMatchObject({
      kind: 'early',
      shiftDays: -7,
      lostPreBirthDays: 5,
    });
  });

  test('født mer enn 3 uker før termin: alle de 15 dagene før fødsel faller bort', () => {
    expect(getBirthTiming(due, 100, new Date(2026, 5, 1))).toMatchObject({
      kind: 'early',
      shiftDays: -35,
      lostPreBirthDays: 15,
    });
  });

  test('født før uke 33: utvidet periode i hele uker, ingen dager tapt', () => {
    expect(getBirthTiming(due, 100, new Date(2026, 4, 4))).toMatchObject({
      kind: 'premature',
      prematureWeeks: 6,
      shiftDays: 0,
      lostPreBirthDays: 0,
    });
  });

  test('getEffectiveBirthDate bruker fødselsdato når den finnes', () => {
    expect(getEffectiveBirthDate(due, null)).toEqual(due);
    expect(getEffectiveBirthDate(due, new Date(2026, 6, 7))).toEqual(new Date(2026, 6, 7));
  });
});

describe('calculateLeave med fødsel før eller etter termin', () => {
  const onTime = leave(0);

  test('født etter termin: permisjonen slutter samme dag, mors fellesuker blir kortere', () => {
    const late = leave(1);
    expect(seg(late, 'mother', 'preBirth')).toMatchObject({ start: new Date(2026, 5, 15), end: new Date(2026, 6, 7) });
    expect(seg(late, 'mother', 'mandatory')?.start).toEqual(new Date(2026, 6, 7));
    expect(late.mother.end).toEqual(onTime.mother.end);
    expect(late.father.end).toEqual(onTime.father.end);
    expect(late.gap.days).toBe(onTime.gap.days);
    expect(seg(late, 'mother', 'shared')?.weeks).toBeCloseTo(8 - 1 / 7);
  });

  test('født etter termin uten fellesuker til mor: dagene tas fra fars fellesuker', () => {
    const late = leave(3, 'both', 0);
    const lateOnTime = leave(0, 'both', 0);
    expect(late.mother.end).toEqual(addDays(lateOnTime.mother.end, 3));
    expect(late.father.end).toEqual(lateOnTime.father.end);
    expect(seg(late, 'father', 'shared')?.weeks).toBeCloseTo(16 - 3 / 7);
  });

  test('født før termin: alt etter fødselen flyttes like mye tidligere, og gapet blir større', () => {
    const early = leave(-7);
    expect(seg(early, 'mother', 'preBirth')).toMatchObject({ start: new Date(2026, 5, 15), end: new Date(2026, 5, 29) });
    expect(early.mother.end).toEqual(addDays(onTime.mother.end, -7));
    expect(early.father.end).toEqual(addDays(onTime.father.end, -7));
    expect(early.gap.days).toBe(onTime.gap.days + 7);
  });

  test('født mer enn 3 uker før termin: ingen periode før fødsel, permisjonen starter ved fødsel', () => {
    const early = leave(-35);
    expect(seg(early, 'mother', 'preBirth')).toBeUndefined();
    expect(early.mother.start).toEqual(new Date(2026, 5, 1));
    expect(early.father.end).toEqual(addDays(onTime.father.end, -35));
  });

  test('bare mor har rett og barnet kommer sent: slutten ligger fast', () => {
    expect(leave(4, 'mother-only').mother.end).toEqual(leave(0, 'mother-only').mother.end);
  });

  test('bare far har rett: far starter ved fødselen, men slutter senest 40 uker etter termin', () => {
    expect(leave(-10, 'father-only').father.start).toEqual(addDays(due, -10));
    const late = leave(4, 'father-only');
    expect(late.father.start).toEqual(addDays(due, 4));
    expect(late.father.end).toEqual(addWeeks(due, 40));
  });
});
