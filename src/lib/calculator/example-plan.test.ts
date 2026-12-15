import { describe, expect, test } from 'bun:test';
import { buildExamplePlan } from './example-plan';
import { LEAVE_CONFIG } from '../constants';

describe('buildExamplePlan', () => {
  const plan = buildExamplePlan(2027);

  test('barnehagestart er 1. august året etter fødsel', () => {
    expect(plan.daycareStart).toEqual(new Date(2028, 7, 1));
  });

  test('mor, far og gap fyller hele linjen uten overlapp', () => {
    const sum = plan.mother.width + plan.father.width + plan.gap.width;
    expect(sum).toBeCloseTo(1, 5);
    expect(plan.father.offset).toBeCloseTo(plan.mother.offset + plan.mother.width, 5);
    expect(plan.gap.offset).toBeCloseTo(plan.father.offset + plan.father.width, 5);
  });

  test('ukene til mor og far stemmer med kvotene ved 100 %', () => {
    const config = LEAVE_CONFIG[100];
    expect(plan.mother.weeks + plan.father.weeks).toBe(config.total);
  });

  test('80 % gir kortere gap enn 100 %', () => {
    expect(buildExamplePlan(2027, 80).gap.weeks).toBeLessThan(plan.gap.weeks);
  });

  test('far tar over dagen mors permisjon slutter, og gapet varer til barnehagestart', () => {
    expect(plan.father.start).toEqual(plan.mother.end);
    expect(plan.gap.start).toEqual(plan.father.end);
    expect(plan.gap.end).toEqual(plan.daycareStart);
  });
});
