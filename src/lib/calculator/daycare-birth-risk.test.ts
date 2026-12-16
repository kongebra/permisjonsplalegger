import { describe, expect, test } from 'bun:test';
import { getDaycareBirthRisks } from './daycare-birth-risk';

describe('getDaycareBirthRisks', () => {
  test('termin sent i november: kommer barnet i desember, venter barnehagen til august', () => {
    expect(getDaycareBirthRisks(new Date(2026, 10, 25))).toEqual([
      {
        direction: 'late',
        boundary: new Date(2026, 11, 1),
        plannedDaycareStart: new Date(2027, 10, 1),
        daycareStart: new Date(2028, 7, 1),
      },
    ]);
  });

  test('termin sent i august: kommer barnet i september, flyttes starten til september', () => {
    const [risk] = getDaycareBirthRisks(new Date(2026, 7, 28));
    expect(risk).toMatchObject({ direction: 'late', daycareStart: new Date(2027, 8, 1) });
  });

  test('termin tidlig i desember: kommer barnet i november, kan det starte i november året etter', () => {
    const [risk] = getDaycareBirthRisks(new Date(2026, 11, 5));
    expect(risk).toMatchObject({
      direction: 'early',
      boundary: new Date(2026, 10, 30),
      plannedDaycareStart: new Date(2028, 7, 1),
      daycareStart: new Date(2027, 10, 1),
    });
  });

  test('termin midt i juni eller sent i juli: ingen forskjell', () => {
    expect(getDaycareBirthRisks(new Date(2026, 5, 15))).toEqual([]);
    expect(getDaycareBirthRisks(new Date(2026, 6, 25))).toEqual([]);
  });
});
