import { describe, expect, test } from 'bun:test';
import { buildTimelineModel, dateToRatio, monthAtRatio, formatTimelineRange } from './timeline';
import { calculateLeave } from './dates';
import { initializePeriodsFromLeave } from '../planner/initialize-periods';
import type { CustomPeriod, ParentRights } from '../types';

// Termin 15. juni 2026 og barnehagestart 1. august 2027, som i e2e-testene
const dueDate = new Date(2026, 5, 15);
const daycare = new Date(2027, 7, 1);

function plan(rights: ParentRights = 'both', extra: CustomPeriod[] = []) {
  const leave = calculateLeave(dueDate, 100, rights, 8, 0, daycare);
  const periods = [...initializePeriodsFromLeave(leave), ...extra];
  return { leave, periods, model: buildTimelineModel({ periods, dueDate, gap: leave.gap, daycareStart: daycare }) };
}

function ferie(parent: 'mother' | 'father', start: Date, end: Date): CustomPeriod {
  return { id: `ferie-${start.getTime()}`, type: 'ferie', parent, startDate: start, endDate: end };
}

describe('buildTimelineModel', () => {
  test('dekker hele måneder fra permisjonsstart til og med barnehagemåneden', () => {
    const { model, leave } = plan();
    expect(model.start).toEqual(new Date(2026, 4, 1));
    expect(model.end).toEqual(new Date(2027, 8, 1));
    expect(model.months[0].key).toBe('2026-05');
    expect(model.months.at(-1)?.key).toBe('2027-08');
    expect(model.months).toHaveLength(16);
    // Første permisjonsdag ligger i første måned
    expect(leave.mother.start >= model.start).toBe(true);
  });

  test('månedene fyller tidslinjen uten hull', () => {
    const { model } = plan();
    expect(model.months[0].startRatio).toBe(0);
    expect(model.months.at(-1)?.endRatio).toBe(1);
    for (let i = 1; i < model.months.length; i++) {
      expect(model.months[i].startRatio).toBe(model.months[i - 1].endRatio);
    }
  });

  test('fasene er kronologiske, uten overlapp, og slutter med barnehagestart', () => {
    const { model } = plan();
    const titles = model.phases.map((p) => p.title);
    expect(titles[0]).toBe('Mor i permisjon');
    expect(titles).toContain('Far i permisjon');
    expect(titles).toContain('Gap uten dekning');
    expect(titles.at(-1)).toBe('Barnehagestart');
    for (let i = 1; i < model.phases.length; i++) {
      expect(model.phases[i].start >= model.phases[i - 1].end).toBe(true);
    }
  });

  test('like perioder etter hverandre slås sammen til én fase', () => {
    const { model } = plan();
    // Før termin, obligatorisk, kvote og fellesperiode er alle "Mor i permisjon"
    expect(model.phases.filter((p) => p.title === 'Mor i permisjon')).toHaveLength(1);
  });

  test('gapet uten dekning stemmer med beregningen i gap-coverage', () => {
    const { model } = plan();
    const gapPhase = model.phases.find((p) => p.kind === 'gapUncovered');
    expect(model.gap?.coverage.remainingDays).toBeGreaterThan(0);
    const perMonth = model.months.reduce((sum, m) => sum + m.uncoveredWorkDays, 0);
    expect(perMonth).toBe(model.gap?.coverage.remainingDays ?? -1);
    expect(gapPhase?.detail).toMatch(/uten dekning$/);
    expect(gapPhase?.inGap).toBe(true);
  });

  test('ferie som dekker hele gapet fjerner gap-fasen og merkes som dekning', () => {
    const { leave } = plan();
    const { model } = plan('both', [ferie('father', leave.gap.start, leave.gap.end)]);
    expect(model.gap?.coverage.isCovered).toBe(true);
    expect(model.phases.some((p) => p.kind === 'gapUncovered')).toBe(false);
    const covering = model.phases.find((p) => p.title === 'Far har ferie');
    expect(covering?.detail).toBe('Dekker gapet');
    expect(model.months.every((m) => m.uncoveredWorkDays === 0)).toBe(true);
  });

  test('samtidig permisjon blir "Mor og far i permisjon"', () => {
    const { periods } = plan();
    const overlap: CustomPeriod = {
      id: 'overlapp',
      type: 'permisjon',
      parent: 'father',
      startDate: new Date(2026, 5, 15),
      endDate: new Date(2026, 5, 29),
    };
    const leave = calculateLeave(dueDate, 100, 'both', 8, 0, daycare);
    const model = buildTimelineModel({ periods: [...periods, overlap], dueDate, gap: leave.gap, daycareStart: daycare });
    const both = model.phases.find((p) => p.title === 'Mor og far i permisjon');
    expect(both?.dateText).toBe('15.–28. juni 2026');
    expect(both?.parents).toEqual(['mother', 'father']);
  });

  test('ulik aktivitet samtidig nevner begge', () => {
    const { leave } = plan();
    const { model } = plan('both', [ferie('father', new Date(2026, 6, 6), new Date(2026, 6, 11))]);
    expect(model.phases.map((p) => p.title)).toContain('Mor i permisjon, far har ferie');
    expect(leave).toBeTruthy();
  });

  test('milepælene kommer i rekkefølge med riktige datoer', () => {
    const { model, leave } = plan();
    const kinds = model.milestones.map((m) => m.kind);
    expect(kinds).toEqual(['leaveStart', 'due', 'handover', 'leaveEnd', 'daycare']);
    const end = model.milestones.find((m) => m.kind === 'leaveEnd');
    // "Slutt" er siste permisjonsdag, dagen før gapet starter
    expect(end?.date.getTime()).toBe(leave.gap.start.getTime() - 24 * 60 * 60 * 1000);
    expect(model.milestones.find((m) => m.kind === 'daycare')?.date).toEqual(daycare);
  });

  test('kun mor: ingen far-rad og ingen "Far tar over"', () => {
    const { model } = plan('mother-only');
    expect(model.lanes.father).toHaveLength(0);
    expect(model.milestones.some((m) => m.kind === 'handover')).toBe(false);
    expect(model.phases.some((p) => p.parents.includes('father'))).toBe(false);
  });

  test('kun far: ingen mor-rad, og tidslinjen starter ved termin', () => {
    const { model } = plan('father-only');
    expect(model.lanes.mother).toHaveLength(0);
    expect(model.milestones.some((m) => m.kind === 'handover')).toBe(false);
    expect(model.months[0].key).toBe('2026-06');
  });

  test('uten barnehage: ingen gap, ingen barnehagemilepæl, og slutten følger planen', () => {
    const leave = calculateLeave(dueDate, 100, 'both', 8, 0, daycare);
    const periods = initializePeriodsFromLeave(leave);
    const model = buildTimelineModel({ periods, dueDate, gap: null, daycareStart: null });
    expect(model.gap).toBeNull();
    expect(model.milestones.some((m) => m.kind === 'daycare')).toBe(false);
    expect(model.phases.some((p) => p.inGap)).toBe(false);
    const lastLeaveDay = new Date(leave.gap.start.getTime() - 24 * 60 * 60 * 1000);
    expect(model.months.at(-1)?.key).toBe(
      `${lastLeaveDay.getFullYear()}-${String(lastLeaveDay.getMonth() + 1).padStart(2, '0')}`,
    );
  });

  test('radene inneholder periodene til hver forelder, sortert', () => {
    const { model, periods } = plan();
    expect(model.lanes.mother.length + model.lanes.father.length).toBe(periods.length);
    for (const lane of [model.lanes.mother, model.lanes.father]) {
      for (let i = 1; i < lane.length; i++) expect(lane[i].start >= lane[i - 1].start).toBe(true);
    }
    expect(model.lanes.mother.some((i) => i.isLocked)).toBe(true);
  });
});

describe('ugyldige datoer', () => {
  test('ugyldig barnehagedato, termin og periode gir likevel måneder å vise', () => {
    const invalid = new Date('garbage');
    const { leave, periods } = plan();
    const model = buildTimelineModel({
      periods: [{ ...periods[0], startDate: invalid }, ...periods.slice(1)],
      dueDate: invalid,
      gap: { ...leave.gap, start: invalid },
      daycareStart: invalid,
    });
    expect(model.months.length).toBeGreaterThan(0);
    expect(model.months.every((m) => /^\d{4}-\d{2}$/.test(m.key))).toBe(true);
    expect(model.gap).toBeNull();
  });
});

describe('dateToRatio og monthAtRatio', () => {
  const { model } = plan();

  test('går begge veier for midten av en måned', () => {
    const mid = new Date(2027, 2, 15);
    expect(monthAtRatio(model, dateToRatio(model, mid))).toEqual(new Date(2027, 2, 1));
  });

  test('klemmer utenfor tidslinjen til første og siste måned', () => {
    expect(dateToRatio(model, new Date(2020, 0, 1))).toBe(0);
    expect(dateToRatio(model, new Date(2030, 0, 1))).toBe(1);
    expect(monthAtRatio(model, -0.2)).toEqual(new Date(2026, 4, 1));
    expect(monthAtRatio(model, 1)).toEqual(new Date(2027, 7, 1));
  });
});

describe('formatTimelineRange', () => {
  test('har med årstall også innen samme år', () => {
    expect(formatTimelineRange(new Date(2027, 6, 20), new Date(2027, 6, 31))).toBe('20.–30. juli 2027');
    expect(formatTimelineRange(new Date(2026, 4, 25), new Date(2026, 11, 5))).toBe('25. mai – 4. des. 2026');
  });

  test('over årsskiftet står årstallet på begge datoene', () => {
    expect(formatTimelineRange(new Date(2026, 11, 28), new Date(2027, 0, 4))).toBe('28. des. 2026 – 3. jan. 2027');
  });
});

describe('gap med klokkeslett', () => {
  test('ferie i et gap som har klokkeslett, merkes likevel som dekning', () => {
    const leave = calculateLeave(dueDate, 100, 'both', 8, 0, daycare);
    const periods = initializePeriodsFromLeave(leave);
    const withTime = { ...leave.gap, start: new Date(leave.gap.start.getTime() + 12 * 3600 * 1000) };
    const model = buildTimelineModel({
      periods: [...periods, ferie('father', leave.gap.start, leave.gap.end)],
      dueDate,
      gap: withTime,
      daycareStart: daycare,
    });
    expect(model.phases.find((p) => p.title === 'Far har ferie')?.detail).toBe('Dekker gapet');
  });
});

describe('mergeLaneRuns', () => {
  test('mors permisjon fra veiviseren blir én bit, og ferie etterpå en egen', async () => {
    const { mergeLaneRuns } = await import('./timeline');
    const { leave } = plan();
    const { model } = plan('both', [ferie('mother', new Date(2026, 11, 7), new Date(2026, 11, 12))]);
    const runs = mergeLaneRuns(model.lanes.mother);
    expect(model.lanes.mother.length).toBeGreaterThan(2);
    const leaveRuns = runs.filter((r) => r.type === 'permisjon');
    expect(leaveRuns).toHaveLength(1);
    expect(leaveRuns[0].start).toEqual(leave.mother.start);
    expect(runs.filter((r) => r.type === 'ferie')).toHaveLength(1);
    expect(runs.flatMap((r) => r.itemIds)).toHaveLength(model.lanes.mother.length);
  });

  test('perioder med mellomrom slås ikke sammen', async () => {
    const { mergeLaneRuns } = await import('./timeline');
    const { model } = plan('both', [
      ferie('father', new Date(2027, 6, 5), new Date(2027, 6, 10)),
      ferie('father', new Date(2027, 6, 19), new Date(2027, 6, 24)),
    ]);
    expect(mergeLaneRuns(model.lanes.father).filter((r) => r.type === 'ferie')).toHaveLength(2);
  });
});
