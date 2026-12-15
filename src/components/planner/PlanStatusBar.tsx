'use client';

import { useMemo } from 'react';
import { format } from 'date-fns';
import { nb } from 'date-fns/locale';
import { AlertCircle, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { countWorkdaysInRange } from '@/lib/calculator/dates';
import { GlossaryTerm } from '@/components/ui/glossary-term';
import type { LeaveResult, CustomPeriod } from '@/lib/types';
import { formatDays, formatWorkdays } from '@/lib/format';

interface PlanStatusBarProps {
  leaveResult: LeaveResult;
  customPeriods: CustomPeriod[];
  daycareEnabled: boolean;
  daycareDate: Date | null;
}

export function PlanStatusBar({
  leaveResult,
  customPeriods,
  daycareEnabled,
  daycareDate,
}: PlanStatusBarProps) {
  const gapInfo = useMemo(() => {
    if (!daycareEnabled || !daycareDate) return null;

    const gapDays = leaveResult.gap.workDays;
    const gapStart = leaveResult.gap.start;
    const gapEnd = leaveResult.gap.end;

    const gapPeriods = customPeriods.filter(
      (p) =>
        (p.type === 'ferie' || p.type === 'ulonnet' || p.type === 'annet') &&
        p.startDate < gapEnd &&
        p.endDate > gapStart
    );

    const coveredDays = gapPeriods.reduce((sum, p) => {
      const overlapStart = p.startDate > gapStart ? p.startDate : gapStart;
      const overlapEnd = p.endDate < gapEnd ? p.endDate : gapEnd;
      return sum + countWorkdaysInRange(overlapStart, overlapEnd);
    }, 0);

    const remainingDays = Math.max(0, gapDays - coveredDays);

    return {
      totalDays: gapDays,
      coveredDays,
      remainingDays,
      isCovered: remainingDays === 0,
    };
  }, [daycareEnabled, daycareDate, leaveResult.gap, customPeriods]);

  // Ikke vis noe hvis barnehage ikke er aktivert
  if (!daycareEnabled || !daycareDate) return null;

  return (
    <div className="space-y-1.5">
      {/* Gap-status — vises kun hvis det faktisk finnes et gap (workDays > 0) */}
      {gapInfo && gapInfo.totalDays > 0 && (
        <div
          role="status"
          className={cn(
            'p-2.5 rounded-lg text-sm space-y-2',
            gapInfo.isCovered
              ? 'bg-success-bg text-success-fg'
              : 'bg-warning-bg text-warning-fg'
          )}
        >
          <div className="flex items-center gap-2">
            {gapInfo.isCovered ? (
              <>
                <CheckCircle className="w-4 h-4 shrink-0" />
                <span>
                  <GlossaryTerm term="gap">Gap</GlossaryTerm> dekket med ferie/permisjon
                </span>
              </>
            ) : (
              <>
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>
                  <strong className="font-semibold">{formatWorkdays(gapInfo.remainingDays)}</strong>
                  {' '}udekket <GlossaryTerm term="gap">gap</GlossaryTerm>
                  {gapInfo.coveredDays > 0 && ` (${formatDays(gapInfo.coveredDays)} dekket)`}
                </span>
              </>
            )}
          </div>
          {/* Stripe som viser hvor mye av gapet som er dekket. Teksten over sier det samme. */}
          {!gapInfo.isCovered && gapInfo.coveredDays > 0 && (
            <div aria-hidden="true" className="bg-gap-hatch h-1.5 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-success-fg transition-[width] duration-300 ease-out"
                style={{ width: `${(gapInfo.coveredDays / gapInfo.totalDays) * 100}%` }}
              />
            </div>
          )}
        </div>
      )}

      {/* Kompakt sammendragsrad */}
      <div className="flex items-center gap-3 text-xs text-muted-foreground px-1">
        <span className="font-medium text-mother">
          Mor {leaveResult.mother.weeks}uk
        </span>
        <span>│</span>
        <span className="font-medium text-father">
          Far {leaveResult.father.weeks}uk
        </span>
        <span>│</span>
        <span>Bhg {format(daycareDate, 'd. MMM', { locale: nb })}</span>
      </div>
    </div>
  );
}
