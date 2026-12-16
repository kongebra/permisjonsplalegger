import { describe, expect, test } from 'bun:test';
import { calculateCashBenefit } from './cash-benefit';
import { getDefaultDaycareStart } from './index';

const months = (r: ReturnType<typeof calculateCashBenefit>) =>
  r.months.map((m) => `${m.month.getFullYear()}-${String(m.month.getMonth() + 1).padStart(2, '0')}`);

describe('calculateCashBenefit', () => {
  test('født i juni med barnehage i august året etter: bare juli', () => {
    const birth = new Date(2026, 5, 15);
    const result = calculateCashBenefit(birth, getDefaultDaycareStart(birth));
    expect(months(result)).toEqual(['2027-07']);
    expect(result.total).toBe(7_500);
  });

  test('født i desember venter til august: alle sju månedene', () => {
    const birth = new Date(2026, 11, 10);
    const result = calculateCashBenefit(birth, getDefaultDaycareStart(birth));
    expect(months(result)).toEqual(['2028-01', '2028-02', '2028-03', '2028-04', '2028-05', '2028-06', '2028-07']);
    expect(result.total).toBe(52_500);
  });

  test('født i august med barnehage i august året etter: ingen måneder', () => {
    const birth = new Date(2026, 7, 20);
    expect(calculateCashBenefit(birth, getDefaultDaycareStart(birth)).months).toEqual([]);
  });

  test('måneden barnehagen starter regnes ikke med', () => {
    const birth = new Date(2026, 0, 31);
    // 13 måneder: februar 2027. Barnehage 1. april 2027 gir februar og mars.
    expect(months(calculateCashBenefit(birth, new Date(2027, 3, 1)))).toEqual(['2027-02', '2027-03']);
    // Barnehage midt i april gir heller ikke april
    expect(months(calculateCashBenefit(birth, new Date(2027, 3, 15)))).toEqual(['2027-02', '2027-03']);
  });

  test('uten barnehagestart: fra 13 til og med 19 måneder, høyst sju', () => {
    const result = calculateCashBenefit(new Date(2026, 2, 1), null);
    expect(months(result)).toEqual(['2027-04', '2027-05', '2027-06', '2027-07', '2027-08', '2027-09', '2027-10']);
  });

  test('ugyldige datoer gir ingen kontantstøtte', () => {
    expect(calculateCashBenefit(new Date('x'), null).total).toBe(0);
    expect(calculateCashBenefit(new Date(2026, 0, 1), new Date('x')).total).toBe(0);
  });
});
