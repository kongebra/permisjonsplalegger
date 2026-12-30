import { describe, expect, test } from 'bun:test';
import { getDefaultDaycareStart } from '../calculator';
import { describeDaycareRight } from './daycare-text';

describe('tidligst barnehagestart for hver fødselsmåned i 2026 (barnehageloven § 16)', () => {
  const august = [new Date(2027, 7, 1), 'fra januar til august'] as const;
  const cases = [
    ...Array.from({ length: 8 }, () => august),
    [new Date(2027, 8, 1), 'innen utgangen av september'],
    [new Date(2027, 9, 1), 'innen utgangen av oktober'],
    [new Date(2027, 10, 1), 'innen utgangen av november'],
    [new Date(2028, 7, 1), 'i desember'],
  ] as const;

  test.each(cases.map((c, month) => [month + 1, ...c] as const))('måned %d', (month, start, text) => {
    // Både første og siste dag i måneden
    for (const birth of [new Date(2026, month - 1, 1), new Date(2026, month, 0)]) {
      expect(getDefaultDaycareStart(birth)).toEqual(start);
      expect(describeDaycareRight(birth)).toContain(text);
    }
  });
});
