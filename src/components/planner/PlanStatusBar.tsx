'use client';

import { useMemo } from 'react';
import { format } from 'date-fns';
import { nb } from 'date-fns/locale';
import { AlertCircle, CheckCircle, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { calculateGapCoverage, type UncoveredRange } from '@/lib/calculator/gap-coverage';
import { calculateCashBenefit } from '@/lib/calculator/cash-benefit';
import { GlossaryTerm } from '@/components/ui/glossary-term';
import { Button } from '@/components/ui/button';
import type { LeaveResult, CustomPeriod } from '@/lib/types';
import { formatCurrency, formatDateRange, formatDays, formatLeaveWeeks, formatMonthSpan, formatWorkdays } from '@/lib/format';
import { KONTANTSTOTTE } from '@/lib/constants';

interface PlanStatusBarProps {
  leaveResult: LeaveResult;
  customPeriods: CustomPeriod[];
  daycareEnabled: boolean;
  daycareDate: Date | null;
  /** Faktisk fødselsdato hvis barnet er født, ellers termindato */
  birthDate: Date;
  /** Åpner «Ny periode» med ferie i det første udekkede området av gapet */
  onFillGap?: (range: UncoveredRange) => void;
}

export function PlanStatusBar({
  leaveResult,
  customPeriods,
  daycareEnabled,
  daycareDate,
  birthDate,
  onFillGap,
}: PlanStatusBarProps) {
  const coverage = useMemo(() => {
    if (!daycareEnabled || !daycareDate) return null;
    return calculateGapCoverage(leaveResult.gap, customPeriods);
  }, [daycareEnabled, daycareDate, leaveResult.gap, customPeriods]);

  // Kontantstøtte for månedene før barnehagestart der barnet er 13–19 måneder
  const cashBenefit = useMemo(
    () => (daycareEnabled && daycareDate ? calculateCashBenefit(birthDate, daycareDate) : null),
    [daycareEnabled, daycareDate, birthDate],
  );
  const cashMonths = cashBenefit?.months ?? [];

  const firstUncovered = coverage?.uncoveredRanges[0];
  const showGap = coverage !== null && coverage.totalDays > 0;
  const hasMother = leaveResult.mother.weeks > 0;
  const hasFather = leaveResult.father.weeks > 0;

  return (
    <div className="space-y-2">
      {/* Gap-status, bare når det finnes et gap (hverdager > 0) */}
      {showGap && (
        <div
          className={cn(
            'p-3 rounded-lg text-sm space-y-2.5',
            coverage.isCovered ? 'bg-success-bg text-success-fg' : 'bg-warning-bg text-warning-fg',
          )}
        >
          <div className="flex items-start gap-2">
            {coverage.isCovered ? (
              <CheckCircle aria-hidden="true" className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle aria-hidden="true" className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <p role="status" className="min-w-0">
              {coverage.isCovered ? (
                <>
                  <GlossaryTerm term="gap">Gapet</GlossaryTerm> er dekket med ferie eller permisjon
                </>
              ) : (
                <>
                  <strong className="font-semibold">{formatWorkdays(coverage.remainingDays)}</strong>
                  {' '}udekket <GlossaryTerm term="gap">gap</GlossaryTerm>
                  {coverage.coveredDays > 0 && ` (${formatDays(coverage.coveredDays)} dekket)`}
                  {firstUncovered && ' '}
                  {firstUncovered && (
                    <span className="block text-xs mt-0.5">
                      {coverage.uncoveredRanges.length === 1
                        ? `Mangler dekning ${formatDateRange(firstUncovered.start, firstUncovered.end)}`
                        : `Første del uten dekning: ${formatDateRange(firstUncovered.start, firstUncovered.end)}`}
                    </span>
                  )}
                </>
              )}
            </p>
          </div>

          {/* Stripe som viser hvor mye av gapet som er dekket. Teksten over sier det samme. */}
          {!coverage.isCovered && coverage.coveredDays > 0 && (
            <div aria-hidden="true" className="bg-gap-hatch h-1.5 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-success-fg transition-[width] duration-300 ease-out"
                style={{ width: `${(coverage.coveredDays / coverage.totalDays) * 100}%` }}
              />
            </div>
          )}

          {!coverage.isCovered && firstUncovered && onFillGap && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => onFillGap(firstUncovered)}
              className="border-warning-fg/30 bg-background/70 text-warning-fg hover:bg-background hover:text-warning-fg"
            >
              <Plus aria-hidden="true" className="w-4 h-4" />
              Fyll gapet med ferie
            </Button>
          )}
        </div>
      )}

      {cashBenefit && cashMonths.length > 0 && (
        <p className="px-1 text-xs text-muted-foreground">
          <span className="font-medium text-foreground">Kontantstøtte:</span>{' '}
          {cashMonths.length === 1
            ? `Dere kan få ${formatCurrency(KONTANTSTOTTE.monthlyAmount)} for ${formatMonthSpan(cashMonths[0].month, cashMonths[0].month)}`
            : `Dere kan få ${formatCurrency(KONTANTSTOTTE.monthlyAmount)} i måneden for ${formatMonthSpan(cashMonths[0].month, cashMonths[cashMonths.length - 1].month)}, til sammen ${formatCurrency(cashBenefit.total)}`}
          , mens barnet er hjemme før barnehagestart. Det krever blant annet at begge foreldrene har vært medlem av folketrygden i minst 5 år.{' '}
          <a
            href="https://www.nav.no/kontantstotte"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-foreground"
          >
            Les om kontantstøtte hos Nav<span className="sr-only"> (åpnes i ny fane)</span>
          </a>
        </p>
      )}

      {/* Kort sammendrag av planen, også uten barnehage */}
      <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground px-1">
        {hasMother && (
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true" className="w-2.5 h-2.5 rounded-sm bg-mother-base" />
            <span>
              <span className="font-medium text-foreground">Mor</span> {formatLeaveWeeks(leaveResult.mother.weeks)}
            </span>
          </li>
        )}
        {hasFather && (
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true" className="w-2.5 h-2.5 rounded-sm bg-father-base" />
            <span>
              <span className="font-medium text-foreground">Far</span> {formatLeaveWeeks(leaveResult.father.weeks)}
            </span>
          </li>
        )}
        {daycareEnabled && daycareDate && (
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true" className="w-2.5 h-2.5 rounded-full ring-2 ring-inset ring-daycare" />
            <span>
              <span className="font-medium text-foreground">Barnehagestart</span>{' '}
              {format(daycareDate, 'd. MMM yyyy', { locale: nb })}
            </span>
          </li>
        )}
      </ul>
    </div>
  );
}
