import { describe, expect, test } from 'bun:test';
import { addDays, differenceInBusinessDays } from 'date-fns';
import type { Coverage, ParentRights } from '../types';
import { compareScenarios } from './economy';
import { addLeaveWeeks, calculateLeave, splitSharedWeeks } from './dates';

const daycare = new Date(2028, 7, 1);
const leave = (due: Date, coverage: Coverage, rights: ParentRights, toMother: number, shift = 0) =>
  calculateLeave(due, coverage, rights, toMother, 0, daycare, [], 0, shift);

describe('NAVs enkeltdag ved 80%', () => {
  test('mor har hele fellesperioden: siste dag er én hverdag senere enn 42 hele uker', () => {
    // Termin 15. juni, start 25. mai 2026: 3 + 19 + 20 uker = mandag 15. mars 2027, og én dag til
    const result = leave(new Date(2026, 5, 15), 80, 'both', 20);
    expect(result.mother.start).toEqual(new Date(2026, 4, 25));
    expect(result.mother.end).toEqual(new Date(2027, 2, 16)); // eksklusiv
    // Far: 19 uker fra tirsdag 16. mars, til og med mandag 26. juli
    expect(result.father.start).toEqual(new Date(2027, 2, 16));
    expect(result.father.end).toEqual(new Date(2027, 6, 27));
  });

  test('dagen går til far, eller til mor når hun tar hele fellesperioden', () => {
    expect(splitSharedWeeks(80, 0)).toEqual({ mother: 0, father: 20.2 });
    expect(splitSharedWeeks(80, 19).father).toBeCloseTo(1.2);
    expect(splitSharedWeeks(80, 20)).toEqual({ mother: 20.2, father: 0 });
    expect(splitSharedWeeks(100, 16)).toEqual({ mother: 16, father: 0 });
  });

  test('en helg på veien blir med, men teller ikke som stønadsdag', () => {
    expect(addLeaveWeeks(new Date(2026, 0, 2), 0.2)).toEqual(new Date(2026, 0, 3)); // fredag
    expect(addLeaveWeeks(new Date(2026, 0, 3), 0.2)).toEqual(new Date(2026, 0, 6)); // lørdag -> t.o.m. mandag
  });

  // Alle ukedager for termin, og alle fordelinger: 306 stønadsdager (61 * 5 + 1), 261 for kun far (52 * 5 + 1)
  for (let weekday = 0; weekday < 7; weekday++) {
    const due = addDays(new Date(2026, 5, 15), weekday);
    test(`antall stønadsdager stemmer med NAV, termin ${due.toDateString()}`, () => {
      const workdays = (l: ReturnType<typeof leave>) =>
        l.segments.reduce((sum, s) => sum + differenceInBusinessDays(s.end, s.start), 0);
      for (let toMother = 0; toMother <= 20; toMother++) {
        expect(workdays(leave(due, 80, 'both', toMother))).toBe(306);
      }
      expect(workdays(leave(due, 80, 'mother-only', 0))).toBe(306);
      expect(workdays(leave(due, 80, 'father-only', 0))).toBe(261);
      expect(workdays(leave(due, 100, 'both', 8))).toBe(245);
    });

    test(`født etter termin: slutten ligger fast også ved 80%, termin ${due.toDateString()}`, () => {
      for (const [rights, toMother] of [['both', 20], ['both', 10], ['both', 1], ['mother-only', 0], ['father-only', 0]] as const) {
        const onTime = leave(due, 80, rights, toMother);
        for (let shift = 1; shift <= 21; shift++) {
          const late = leave(due, 80, rights, toMother, shift);
          expect(late.gap.start).toEqual(onTime.gap.start);
        }
      }
    });

    test(`NAV-utbetalingen er lik uansett ukedag, termin ${due.toDateString()}`, () => {
      const economy = { monthlySalary: 50_000, monthlyCommissionLoss: 0, employerCoversAbove6G: false, employerPaysFeriepenger: false };
      const result = compareScenarios({
        dueDate: due, coverage: 80, rights: 'mother-only', sharedWeeksToMother: 10, daycareStartDate: daycare, motherEconomy: economy,
      });
      // 61,2 * 600 000 / 52 * 0,8
      expect(result.scenario80.breakdown.navPayout).toBeCloseTo(564_923.08, 1);
    });
  }
});
