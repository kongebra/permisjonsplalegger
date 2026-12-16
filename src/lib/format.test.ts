import { describe, expect, test } from 'bun:test';
import { formatDateRange, formatDays, formatMonthSpan, formatWeeks, formatWorkdays, pluralize } from './format';

describe('pluralize', () => {
  test('bruker entall for 1', () => {
    expect(pluralize(1, 'uke', 'uker')).toBe('1 uke');
  });
  test('bruker flertall for 0 og for tall over 1', () => {
    expect(pluralize(0, 'uke', 'uker')).toBe('0 uker');
    expect(pluralize(2, 'uke', 'uker')).toBe('2 uker');
  });
});

describe('formatWeeks og formatDays', () => {
  test('uker', () => {
    expect(formatWeeks(1)).toBe('1 uke');
    expect(formatWeeks(10)).toBe('10 uker');
  });
  test('dager', () => {
    expect(formatDays(1)).toBe('1 dag');
    expect(formatDays(4)).toBe('4 dager');
    expect(formatDays(0)).toBe('0 dager');
  });
});

describe('formatWorkdays', () => {
  test('under en uke vises som dager', () => {
    expect(formatWorkdays(0)).toBe('0 dager');
    expect(formatWorkdays(1)).toBe('1 dag');
    expect(formatWorkdays(4)).toBe('4 dager');
  });
  test('hele uker', () => {
    expect(formatWorkdays(5)).toBe('1 uke');
    expect(formatWorkdays(20)).toBe('4 uker');
  });
  test('uker og dager, 5 arbeidsdager per uke', () => {
    expect(formatWorkdays(51)).toBe('10 uker 1 dag');
    expect(formatWorkdays(7)).toBe('1 uke 2 dager');
  });
});

describe('formatDateRange', () => {
  test('viser inklusiv sluttdato innen samme måned', () => {
    expect(formatDateRange(new Date(2027, 6, 20), new Date(2027, 7, 1))).toBe('20.–31. juli');
  });
  test('viser begge måneder når området krysser et månedsskifte', () => {
    expect(formatDateRange(new Date(2027, 6, 28), new Date(2027, 7, 4))).toBe('28. juli – 3. aug.');
  });
  test('viser år når området krysser et årsskifte', () => {
    expect(formatDateRange(new Date(2027, 11, 28), new Date(2028, 0, 4))).toBe('28. des. 2027 – 3. jan. 2028');
  });
  test('én dag vises som én dato', () => {
    expect(formatDateRange(new Date(2027, 6, 20), new Date(2027, 6, 21))).toBe('20. juli');
  });
});

describe('formatMonthSpan', () => {
  test('én måned, samme år og over årsskiftet', () => {
    expect(formatMonthSpan(new Date(2027, 6, 1), new Date(2027, 6, 1))).toBe('juli 2027');
    expect(formatMonthSpan(new Date(2028, 0, 1), new Date(2028, 6, 1))).toBe('januar–juli 2028');
    expect(formatMonthSpan(new Date(2027, 10, 1), new Date(2028, 1, 1))).toBe('november 2027 – februar 2028');
  });
});
