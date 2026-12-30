import { afterEach, describe, expect, test } from 'bun:test';
import { usePlannerStore } from './index';
import { deserializePeriods } from './slices/persistenceSlice';

const midnight = (y: number, m: number, d: number) => new Date(y, m - 1, d);
const at = (y: number, m: number, d: number, h: number) => new Date(y, m - 1, d, h, 30);

describe('datoer i storen ligger alltid ved midnatt', () => {
  afterEach(() => usePlannerStore.getState().resetWizard());

  test('termin er midnatt også før brukeren har valgt noe', () => {
    expect(usePlannerStore.getState().dueDate.getHours()).toBe(0);
  });

  test('termin, fødselsdato og barnehagestart mister klokkeslettet, men beholder dagen', () => {
    const s = usePlannerStore.getState();
    s.setDueDate(at(2026, 6, 15, 10));
    s.setBirthDate(at(2026, 6, 17, 23));
    s.setDaycareStartDate(at(2027, 8, 16, 8));
    const { dueDate, birthDate, daycareStartDate } = usePlannerStore.getState();
    expect(dueDate).toEqual(midnight(2026, 6, 15));
    expect(birthDate).toEqual(midnight(2026, 6, 17));
    expect(daycareStartDate).toEqual(midnight(2027, 8, 16));
  });

  test('perioder i eldre planer rettes til midnatt samme dag', () => {
    const base = { id: 'a', type: 'permisjon', parent: 'mother' } as const;
    const [period, ...rest] = deserializePeriods([
      { ...base, startDate: at(2026, 5, 25, 10).toISOString(), endDate: at(2026, 6, 15, 10).toISOString() },
      // Mindre enn én dag: ingen periode
      { ...base, id: 'b', startDate: at(2026, 5, 25, 8).toISOString(), endDate: at(2026, 5, 25, 10).toISOString() },
    ]);
    expect(period.startDate).toEqual(midnight(2026, 5, 25));
    expect(period.endDate).toEqual(midnight(2026, 6, 15));
    expect(rest).toEqual([]);
  });
});
