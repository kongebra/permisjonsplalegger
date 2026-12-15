import { describe, expect, test } from 'bun:test';
import { calculateGapCoverage } from './gap-coverage';
import { calculateGap, countWorkdaysInRange } from './dates';
import type { CustomPeriod } from '../types';

// Gap: mandag 2. august til mandag 23. august 2027 (tre hele uker, ingen helligdager)
const gap = calculateGap(new Date(2027, 7, 2), new Date(2027, 7, 23));

function period(type: CustomPeriod['type'], start: Date, end: Date): CustomPeriod {
  return { id: `${type}-${start.getTime()}`, type, parent: 'father', startDate: start, endDate: end };
}

describe('calculateGapCoverage', () => {
  test('uten perioder er hele gapet udekket, i ett område', () => {
    const c = calculateGapCoverage(gap, []);
    expect(c.totalDays).toBe(15);
    expect(c.totalDays).toBe(gap.workDays);
    expect(c.remainingDays).toBe(15);
    expect(c.isCovered).toBe(false);
    expect(c.uncoveredRanges).toHaveLength(1);
    expect(c.uncoveredRanges[0].start).toEqual(new Date(2027, 7, 2));
    // Slutter dagen etter siste hverdag, ikke på søndagen
    expect(c.uncoveredRanges[0].end).toEqual(new Date(2027, 7, 21));
  });

  test('ferie midt i gapet deler det i to områder', () => {
    const c = calculateGapCoverage(gap, [
      period('ferie', new Date(2027, 7, 9), new Date(2027, 7, 14)),
    ]);
    expect(c.coveredDays).toBe(5);
    expect(c.remainingDays).toBe(10);
    expect(c.uncoveredRanges.map((r) => r.workDays)).toEqual([5, 5]);
    expect(c.uncoveredRanges[0].end).toEqual(new Date(2027, 7, 7));
    expect(c.uncoveredRanges[1].start).toEqual(new Date(2027, 7, 16));
  });

  test('overlappende perioder telles bare én gang', () => {
    const c = calculateGapCoverage(gap, [
      period('ferie', new Date(2027, 7, 2), new Date(2027, 7, 7)),
      period('ulonnet', new Date(2027, 7, 4), new Date(2027, 7, 11)),
    ]);
    expect(c.coveredDays).toBe(7);
    expect(c.remainingDays).toBe(8);
  });

  test('permisjon dekker ikke gapet', () => {
    const c = calculateGapCoverage(gap, [
      period('permisjon', new Date(2027, 7, 2), new Date(2027, 7, 23)),
    ]);
    expect(c.remainingDays).toBe(15);
  });

  test('helt dekket gap har ingen udekkede områder', () => {
    const c = calculateGapCoverage(gap, [
      period('annet', new Date(2027, 7, 1), new Date(2027, 7, 30)),
    ]);
    expect(c.isCovered).toBe(true);
    expect(c.uncoveredRanges).toEqual([]);
  });

  test('helligdager teller ikke som hverdager', () => {
    // Gap over påsken 2027 (skjærtorsdag 25. mars til 2. påskedag 29. mars)
    const easterGap = calculateGap(new Date(2027, 2, 22), new Date(2027, 3, 5));
    const c = calculateGapCoverage(easterGap, []);
    expect(c.totalDays).toBe(countWorkdaysInRange(easterGap.start, easterGap.end));
    expect(c.totalDays).toBe(7);
  });
});
