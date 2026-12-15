'use client';

import { useMemo } from 'react';
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachWeekOfInterval,
  eachDayOfInterval,
  startOfDay,
} from 'date-fns';
import { MonthGrid } from '@/components/calendar';
import { resolveDayData, resolveBands, NO_GAP } from '@/components/calendar';
import type { PeriodBandData } from '@/components/calendar';
import { getHolidayMap } from '@/lib/holidays';
import type { CustomPeriod, GapInfo, LeaveSegment } from '@/lib/types';

interface MonthViewProps {
  month: Date;
  dueDate: Date;
  daycareStart?: Date;
  segments: LeaveSegment[];
  customPeriods: CustomPeriod[];
  lockedDates: { start: Date; end: Date }[];
  /** Gapet før barnehagestart. Utelates når barnehage ikke er valgt. */
  gap?: GapInfo;
  onDateSelect?: (date: Date) => void;
}

export function MonthView({
  month,
  dueDate,
  daycareStart,
  segments,
  customPeriods,
  lockedDates,
  gap,
  onDateSelect,
}: MonthViewProps) {
  const today = useMemo(() => startOfDay(new Date()), []);

  // Calendar range for this month view
  const calendarRange = useMemo(() => {
    const monthStart = startOfMonth(month);
    const monthEnd = endOfMonth(month);
    const calStart = startOfWeek(monthStart, { weekStartsOn: 1 });
    const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
    return { start: calStart, end: calEnd };
  }, [month]);

  // Holiday map
  const holidayMap = useMemo(() => {
    return getHolidayMap(calendarRange.start, calendarRange.end);
  }, [calendarRange]);

  // Compute all day data
  const days = useMemo(() => {
    const allDays = eachDayOfInterval(calendarRange);
    return allDays.map((date) =>
      resolveDayData(date, {
        segments,
        gap: gap ?? NO_GAP,
        dueDate,
        daycareStart: daycareStart ?? new Date(0),
        holidayMap,
        month,
        today,
        customPeriods,
        lockedDates,
      }),
    );
  }, [calendarRange, segments, gap, dueDate, daycareStart, holidayMap, month, today, customPeriods, lockedDates]);

  // Week bands
  const weekBands = useMemo(() => {
    const weeks = eachWeekOfInterval(calendarRange, { weekStartsOn: 1 });
    const bands = new Map<string, { mother: PeriodBandData[]; father: PeriodBandData[] }>();
    // Etiketten vises bare første gang en periode dukker opp i måneden. Resten av ukene
    // viser bare fargen, ellers gjentas «Mor permisjon» under hver eneste uke.
    const labelled = new Set<string>();
    for (const weekStart of weeks) {
      const week = resolveBands(weekStart, segments, customPeriods);
      for (const band of [...week.mother, ...week.father]) {
        if (!band.showLabel) continue;
        if (labelled.has(band.id)) band.showLabel = false;
        else labelled.add(band.id);
      }
      bands.set(weekStart.toISOString(), week);
    }
    return bands;
  }, [calendarRange, segments, customPeriods]);

  return (
    <>
      <MonthGrid
        month={month}
        days={days}
        weekBands={weekBands}
        interactive={false}
        showHeader={false}
        // Bjelkene ligger over dagrutene og tar ikke imot trykk. Trykk på en dag åpner
        // dagpanelet, og «Perioder denne måneden» under kalenderen gir direkte redigering.
        callbacks={{
          onDateSelect,
        }}
      />
    </>
  );
}
