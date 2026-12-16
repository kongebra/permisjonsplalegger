import { describe, expect, test } from 'bun:test';
import { getBirthTiming } from '@/lib/calculator/birth-timing';
import { describeBirthTiming } from './birth-text';

const due = new Date(2026, 6, 6); // mandag
const text = (birth: Date | null) => describeBirthTiming(getBirthTiming(due, 100, birth));

describe('describeBirthTiming', () => {
  test('ikke født: ingen tekst', () => {
    expect(text(null)).toBeNull();
  });

  test('én dag etter termin', () => {
    expect(text(new Date(2026, 6, 7))).toBe(
      'Barnet kom 1 dag etter termin. Permisjonen slutter samme dag som planlagt, men fellesperioden blir 1 dag kortere.',
    );
  });

  test('fem uker før termin', () => {
    expect(text(new Date(2026, 5, 1))).toBe(
      'Barnet kom 5 uker før termin. 3 uker av permisjonen før fødsel faller bort, og permisjonen slutter 5 uker tidligere.',
    );
  });

  test('prematur', () => {
    expect(text(new Date(2026, 4, 4))).toContain('før svangerskapsuke 33');
  });
});
