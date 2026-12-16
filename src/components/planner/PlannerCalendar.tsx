'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { startOfMonth, addDays, isSameMonth, format } from 'date-fns';
import { nb } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Grid3X3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MonthView } from './MonthView';
import { YearOverview } from './YearOverview';
import { AddPeriodFab } from './AddPeriodFab';
import { PeriodModal } from './PeriodModal';
import { DayDetailPanel } from './DayDetailPanel';
import { PlanStatusBar } from './PlanStatusBar';
import { LeaveTimeline } from './timeline/LeaveTimeline';
import { MiniMonthStrip } from './MiniMonthStrip';
import { MonthAgenda } from './MonthAgenda';
import { PlanChecklist } from './PlanChecklist';
import { BirthNote } from './BirthNote';
import { PlanFeedback } from './PlanFeedback';
import posthog from 'posthog-js';
import { trackEvent } from '@/lib/analytics';
import { useCalculatedLeave, usePeriods, useUi, useWizard } from '@/store/hooks';
import { usePlannerStore } from '@/store';
import { LEAVE_CONFIG } from '@/lib/constants';
import { calculateGapCoverage, type UncoveredRange } from '@/lib/calculator/gap-coverage';
import { formatWorkdays } from '@/lib/format';
import type { CustomPeriod } from '@/lib/types';

export function PlannerCalendar() {
  const containerRef = useRef<HTMLDivElement>(null);
  // Melding etter en endring: hva som skjedde, og om det kan angres
  const [feedback, setFeedback] = useState<{ message: string; canUndo: boolean } | null>(null);
  const undo = usePlannerStore((s) => s.undo);
  const setShowSettings = usePlannerStore((s) => s.setShowSettings);

  // Store state
  const { dueDate, coverage, rights, daycareStartDate, daycareEnabled, birthDate } = useWizard();
  const { periods, addPeriod, updatePeriod, deletePeriod, initializeFromLeave } = usePeriods();
  const {
    activeMonth,
    showMonthOverview,
    selectedDate,
    showDayDetail,
    editingPeriodId,
    showPeriodModal,
    setActiveMonth,
    navigateMonth,
    setShowMonthOverview,
    selectDate,
    clearSelectedDate,
    openPeriodModal,
    openPeriodDraft,
    periodDraft,
    closePeriodModal,
  } = useUi();

  // Month slide direction tracking — set from event handlers, not effects
  const [monthDirection, setMonthDirection] = useState<'forward' | 'backward' | null>(null);

  // PostHog A/B-test: mini-måneder strip
  const [showMiniMonths, setShowMiniMonths] = useState(false);
  useEffect(() => {
    const check = () => {
      setShowMiniMonths(posthog.isFeatureEnabled('calendar-mini-months') === true);
    };
    check();
    return posthog.onFeatureFlags(check);
  }, []);

  const navigateMonthWithDirection = useCallback(
    (delta: number) => {
      setMonthDirection(delta > 0 ? 'forward' : 'backward');
      navigateMonth(delta);
    },
    [navigateMonth],
  );

  const setActiveMonthWithDirection = useCallback(
    (month: Date) => {
      setMonthDirection(month > activeMonth ? 'forward' : 'backward');
      setActiveMonth(month);
    },
    [activeMonth, setActiveMonth],
  );

  // Calculated leave result
  const leaveResult = useCalculatedLeave();

  // Get editing period
  const editingPeriod = useMemo(() => {
    if (!editingPeriodId) return null;
    return periods.find((p) => p.id === editingPeriodId) || null;
  }, [editingPeriodId, periods]);

  // Calculate locked dates (mandatory periods)
  const lockedDates = useMemo(() => {
    const locked: { start: Date; end: Date }[] = [];
    const config = LEAVE_CONFIG[coverage];

    if (rights !== 'father-only') {
      const preBirthStart = addDays(dueDate, -config.preBirth * 7);
      locked.push({ start: preBirthStart, end: dueDate });

      const mandatoryEnd = addDays(dueDate, config.motherMandatoryPostBirth * 7);
      locked.push({ start: dueDate, end: mandatoryEnd });
    }

    return locked;
  }, [dueDate, coverage, rights]);

  // Handle day click — open detail panel
  const handleDateSelect = useCallback(
    (date: Date) => {
      selectDate(date);
    },
    [selectDate],
  );

  // Handle editing a period from the day detail panel
  const handleEditFromDetail = useCallback(
    (periodId: string) => {
      clearSelectedDate();
      openPeriodModal(periodId);
    },
    [clearSelectedDate, openPeriodModal],
  );

  // Handle period band click — open modal for editing
  const handlePeriodSelect = useCallback(
    (periodId: string) => {
      const period = periods.find((p) => p.id === periodId);
      if (period?.isLocked) return;
      openPeriodModal(periodId);
    },
    [periods, openPeriodModal],
  );

  // Gapet og hvor mye som er dekket. Bare når barnehagestart er valgt.
  const gapCoverage = useMemo(
    () =>
      daycareEnabled && daycareStartDate ? calculateGapCoverage(leaveResult.gap, periods) : null,
    [daycareEnabled, daycareStartDate, leaveResult.gap, periods],
  );

  // Etter en endring: si hva som skjedde, og hvordan gapet endret seg
  const reportChange = useCallback(
    (action: string) => {
      const before = gapCoverage?.remainingDays ?? null;
      let message = `${action}.`;
      if (before !== null && daycareEnabled && daycareStartDate) {
        // Storen er oppdatert synkront, så den nye dekningen kan regnes ut med en gang
        const after = calculateGapCoverage(leaveResult.gap, usePlannerStore.getState().periods)
          .remainingDays;
        if (after !== before) {
          message +=
            after === 0
              ? ' Gapet er nå dekket.'
              : ` Gapet er nå ${formatWorkdays(after)} (var ${formatWorkdays(before)}).`;
        }
      }
      setFeedback({ message, canUndo: true });
    },
    [gapCoverage, daycareEnabled, daycareStartDate, leaveResult.gap],
  );

  // Handle period save from modal
  const handlePeriodSave = useCallback(
    (periodData: Omit<CustomPeriod, 'id'>) => {
      addPeriod(periodData);
      reportChange('Perioden er lagt til');
    },
    [addPeriod, reportChange],
  );

  // Handle period update from modal
  const handlePeriodUpdate = useCallback(
    (id: string, updates: Partial<CustomPeriod>) => {
      updatePeriod(id, updates);
      reportChange('Perioden er endret');
    },
    [updatePeriod, reportChange],
  );

  // Handle period delete from modal
  const handlePeriodDelete = useCallback(
    (id: string) => {
      deletePeriod(id);
      reportChange('Perioden er slettet');
    },
    [deletePeriod, reportChange],
  );

  const handleUndo = useCallback(() => {
    undo();
    setFeedback({ message: 'Endringen er angret.', canUndo: false });
  }, [undo]);

  const dismissFeedback = useCallback(() => setFeedback(null), []);

  // «Fyll gapet»: åpner «Ny periode» med ferie i det udekkede området
  const handleFillGap = useCallback(
    (range: UncoveredRange) => {
      trackEvent('gap_fill_opened', { work_days: range.workDays });
      openPeriodDraft({
        type: 'ferie',
        // Den som har permisjon sist, tar som regel ferien etterpå
        parent: rights === 'mother-only' ? 'mother' : 'father',
        startDate: range.start,
        endDate: range.end,
      });
    },
    [openPeriodDraft, rights],
  );

  // Swipe handling for mobile navigation
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      if (touchStart.current === null) return;

      const diff = touchStart.current.x - e.changedTouches[0].clientX;
      const diffY = touchStart.current.y - e.changedTouches[0].clientY;
      const threshold = 60;

      // Skrå scrolling skal ikke bytte måned: sveipet må være klart mer vannrett enn loddrett
      if (Math.abs(diff) > threshold && Math.abs(diff) > Math.abs(diffY) * 1.5) {
        if (diff > 0) {
          navigateMonthWithDirection(1);
        } else {
          navigateMonthWithDirection(-1);
        }
      }

      touchStart.current = null;
    },
    [navigateMonthWithDirection],
  );

  // Fyll perioder fra beregningen ved første visning. Må ikke skje under
  // render: storen oppdaterer KalenderPage, og React advarer om oppdatering av
  // en annen komponent midt i render. Layout-effekten kjører før første paint,
  // så kalenderen blir ikke tom et øyeblikk. initializeFromLeave gjør ingenting
  // hvis det allerede finnes perioder.
  useLayoutEffect(() => {
    initializeFromLeave(leaveResult);
    // Bare ved mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Set active month after mount to avoid setState-during-render warning
  useEffect(() => {
    if (leaveResult.mother.start && !isSameMonth(activeMonth, leaveResult.mother.start)) {
      setActiveMonth(startOfMonth(leaveResult.mother.start));
    }
    // Only run on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Calculate date range for overview
  const dateRange = useMemo(() => {
    return {
      start: leaveResult.mother.start,
      end: leaveResult.gap.end || leaveResult.father.end,
    };
  }, [leaveResult]);

  return (
    <div className="pb-24">
      <div className="space-y-4">
        {/* Permisjonshorisont — persistent tidslinje */}
        <PlanStatusBar
          leaveResult={leaveResult}
          customPeriods={periods}
          daycareEnabled={daycareEnabled}
          daycareDate={daycareEnabled ? daycareStartDate ?? null : null}
          birthDate={birthDate ?? dueDate}
          onFillGap={handleFillGap}
        />
        <BirthNote
          dueDate={dueDate}
          birthDate={birthDate}
          coverage={coverage}
          daycareEnabled={daycareEnabled}
          onEditBirthDate={() => setShowSettings(true)}
        />
        <LeaveTimeline
          periods={periods}
          dueDate={dueDate}
          birthDate={birthDate}
          rights={rights}
          gap={leaveResult.gap}
          daycareDate={daycareEnabled ? daycareStartDate ?? null : null}
          activeMonth={activeMonth}
          onMonthChange={setActiveMonthWithDirection}
          onPeriodSelect={handlePeriodSelect}
        />

        {/* A/B-test: mini-måneder strip (aktiveres via PostHog feature flag "calendar-mini-months") */}
        {showMiniMonths && (
          <MiniMonthStrip
            activeMonth={activeMonth}
            segments={leaveResult.segments}
            customPeriods={periods}
            dueDate={dueDate}
            daycareStart={daycareEnabled ? daycareStartDate ?? undefined : undefined}
            onMonthSelect={setActiveMonthWithDirection}
          />
        )}

        {/* Navigasjon: månedsnavnet står sammen med pilene, og oversikten har tekst */}
        <div className="flex items-center gap-1">
          <h3 aria-live="polite" className="flex-1 text-xl font-bold capitalize">
            {format(activeMonth, 'MMMM yyyy', { locale: nb })}
          </h3>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigateMonthWithDirection(-1)}
            aria-label="Forrige måned"
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigateMonthWithDirection(1)}
            aria-label="Neste måned"
          >
            <ChevronRight className="w-5 h-5" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              trackEvent('year_overview_opened');
              setShowMonthOverview(true);
            }}
            className="ml-1 flex items-center gap-1.5"
          >
            <Grid3X3 className="w-4 h-4" aria-hidden="true" />
            Oversikt
          </Button>
        </div>

        {/* Fargeforklaring. Rutene er pynt; teksten sier hva fargen betyr. */}
        <ul aria-label="Fargeforklaring" className="grid grid-cols-4 gap-x-2 gap-y-1.5 justify-items-start sm:flex sm:flex-wrap sm:justify-center sm:gap-x-4 text-xs text-muted-foreground list-none">
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-3 rounded-sm bg-mother-base" />
            <span>Mor</span>
          </li>
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-3 rounded-sm bg-father-base" />
            <span>Far</span>
          </li>
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-3 rounded-sm bg-mother-light" />
            <span>Ferie</span>
          </li>
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-3 rounded-sm bg-unpaid opacity-80" />
            <span>Ulønnet</span>
          </li>
          {daycareEnabled && (
            <li className="flex items-center gap-1.5">
              <span aria-hidden="true" className="size-3 rounded-sm bg-gap-hatch" />
              <span>Gap</span>
            </li>
          )}
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-3 rounded-full ring-2 ring-inset ring-duedate" />
            <span>Termin</span>
          </li>
          {daycareEnabled && (
            <li className="flex items-center gap-1.5">
              <span aria-hidden="true" className="size-3 rounded-full ring-2 ring-inset ring-daycare" />
              <span>Barnehage</span>
            </li>
          )}
        </ul>

        {/* Calendar */}
        <div
          ref={containerRef}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="touch-pan-y overflow-hidden"
        >
          <div
            key={activeMonth.toISOString()}
            className={
              monthDirection === 'forward'
                ? 'animate-month-slide-right'
                : monthDirection === 'backward'
                  ? 'animate-month-slide-left'
                  : undefined
            }
          >
            <MonthView
              month={activeMonth}
              dueDate={dueDate}
              daycareStart={daycareEnabled ? daycareStartDate ?? undefined : undefined}
              segments={leaveResult.segments}
              customPeriods={periods}
              lockedDates={lockedDates}
              gap={daycareEnabled && daycareStartDate ? leaveResult.gap : undefined}
              onDateSelect={handleDateSelect}
            />
          </div>
        </div>

        <MonthAgenda
          month={activeMonth}
          periods={periods}
          uncoveredRanges={gapCoverage?.uncoveredRanges ?? []}
          dueDate={dueDate}
          birthDate={birthDate}
          daycareStart={daycareEnabled ? daycareStartDate ?? undefined : undefined}
          onEditPeriod={handlePeriodSelect}
        />

        <PlanChecklist
          periods={periods}
          rights={rights}
          dueDate={dueDate}
          birthDate={birthDate}
          daycareStart={daycareEnabled ? daycareStartDate ?? null : null}
        />

        {/* Aktivitetskrav-informasjon: kun synlig ved far-only */}
        {rights === 'father-only' && (
          <div className="rounded-lg border bg-muted/50 p-3 text-sm space-y-1">
            <p className="font-medium">Om aktivitetskravet</p>
            <p className="text-muted-foreground">
              10 av ukene dine kan tas ut fritt. For de resterende ukene
              må mor enten jobbe, studere på heltid eller oppfylle
              annet godkjent aktivitetskrav fra NAV.
            </p>
            <p className="text-muted-foreground text-xs">
              Kalkulatoren tar ikke hensyn til reduksjon ved mors deltidsarbeid.
            </p>
          </div>
        )}

        {/* Year overview modal */}
        {showMonthOverview && (
          <YearOverview
            startDate={dateRange.start}
            endDate={dateRange.end}
            dueDate={dueDate}
            daycareStart={daycareEnabled ? daycareStartDate ?? undefined : undefined}
            activeMonth={activeMonth}
            segments={leaveResult.segments}
            customPeriods={periods}
            onMonthSelect={setActiveMonthWithDirection}
            onClose={() => setShowMonthOverview(false)}
          />
        )}
      </div>

      {/* Day detail panel */}
      {showDayDetail && selectedDate && (
        <DayDetailPanel
          date={selectedDate}
          customPeriods={periods}
          leaveResult={leaveResult}
          dueDate={dueDate}
          daycareStart={daycareEnabled ? daycareStartDate : null}
          onEditPeriod={handleEditFromDetail}
          onClose={clearSelectedDate}
        />
      )}

      {feedback && (
        <PlanFeedback
          message={feedback.message}
          onUndo={feedback.canUndo ? handleUndo : undefined}
          onDismiss={dismissFeedback}
        />
      )}

      {/* FAB for adding new periods — hidden during overlays */}
      {!showDayDetail && !showMonthOverview && <AddPeriodFab onClick={() => openPeriodModal()} />}

      {/* Period edit modal */}
      <PeriodModal
        open={showPeriodModal}
        period={editingPeriod}
        draft={periodDraft}
        rights={rights}
        leaveResult={leaveResult}
        customPeriods={periods}
        dueDate={dueDate}
        daycareStart={daycareEnabled ? daycareStartDate : null}
        onClose={closePeriodModal}
        onSave={handlePeriodSave}
        onUpdate={handlePeriodUpdate}
        onDelete={handlePeriodDelete}
      />
    </div>
  );
}
