'use client';

import { useMemo } from 'react';
import { differenceInBusinessDays } from 'date-fns';
import { Check, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { EconomyComparison } from '@/components/results/EconomyComparison';
import { useEconomyComparison, useWizard, usePeriods } from '@/store/hooks';
import { usePlannerStore } from '@/store';
import { LEAVE_CONFIG, WORK_DAYS_PER_WEEK } from '@/lib/constants';
import { GlossaryTerm } from '@/components/ui/glossary-term';
import type { CustomPeriod } from '@/lib/types';
import { cn } from '@/lib/utils';
import { MonthlyIncomeOverview } from './MonthlyIncomeOverview';
import { CumulativeLiquidityChart } from './CumulativeLiquidityChart';
import { formatCurrency, formatLeaveWeeks } from '@/lib/format';
import { calculateCashBenefit } from '@/lib/calculator/cash-benefit';

/** Permisjonsuker slik NAV teller: hverdager delt på fem */
function leaveWeeks(period: CustomPeriod) {
  return differenceInBusinessDays(period.endDate, period.startDate) / WORK_DAYS_PER_WEEK;
}

function QuotaOverview() {
  const { coverage, rights } = useWizard();
  const { periods } = usePeriods();
  const config = LEAVE_CONFIG[coverage];

  const quotas = useMemo(() => {
    const result: { label: string; used: number; total: number; color: string; sharedMother?: number; sharedFather?: number }[] = [];
    const permisjonPeriods = periods.filter((p) => p.type === 'permisjon');

    let motherQuotaWeeks = 0;
    let fatherQuotaWeeks = 0;
    let sharedWeeksMother = 0;
    let sharedWeeksFather = 0;

    for (const p of permisjonPeriods) {
      const weeks = leaveWeeks(p);

      if (
        p.segmentType === 'quota' ||
        p.segmentType === 'activity-required' ||
        p.segmentType === 'preBirth' ||
        p.segmentType === 'mandatory'
      ) {
        if (p.parent === 'mother') motherQuotaWeeks += weeks;
        else fatherQuotaWeeks += weeks;
      } else if (p.segmentType === 'shared' || p.segmentType === 'overlap' || !p.segmentType) {
        if (p.parent === 'mother') sharedWeeksMother += weeks;
        else sharedWeeksFather += weeks;
      }
    }

    if (rights === 'mother-only') {
      // Mor har hele permisjonen alene (49 / 61 uker og 1 dag), ikke bare mødrekvoten
      result.push({
        label: 'Mors permisjon',
        used: Math.min(motherQuotaWeeks + sharedWeeksMother, config.total),
        total: config.total,
        color: 'bg-mother-strong',
      });
    } else if (rights === 'both') {
      result.push({
        label: 'Mors kvote',
        used: Math.min(motherQuotaWeeks, config.mother),
        total: config.mother,
        color: 'bg-mother-strong',
      });
    }

    if (rights === 'father-only') {
      result.push({
        label: 'Fars kvote',
        used: Math.min(fatherQuotaWeeks, config.fatherOnly.total),
        total: config.fatherOnly.total,
        color: 'bg-father-strong',
      });
    } else if (rights === 'both') {
      result.push({
        label: 'Fars kvote',
        used: Math.min(fatherQuotaWeeks, config.father),
        total: config.father,
        color: 'bg-father-strong',
      });
    }

    if (rights === 'both') {
      result.push({
        label: 'Fellesperiode',
        used: Math.min(sharedWeeksMother + sharedWeeksFather, config.shared),
        total: config.shared,
        color: 'bg-shared',
        sharedMother: sharedWeeksMother,
        sharedFather: sharedWeeksFather,
      });
    }

    return result;
  }, [rights, periods, config]);

  return (
    <div className="bg-muted/50 rounded-lg p-3 space-y-2">
      <h3 className="text-sm font-medium text-muted-foreground">Kvoteoversikt</h3>
      {quotas.map((quota) => (
        <div key={quota.label} className="space-y-1">
          <div className="flex justify-between gap-3 text-xs">
            <span className="shrink-0 text-muted-foreground">
              {quota.label === 'Mors kvote' && <>Mors <GlossaryTerm term="kvote">kvote</GlossaryTerm></>}
              {quota.label === 'Mors permisjon' && 'Mors permisjon'}
              {quota.label === 'Fars kvote' && <>Fars <GlossaryTerm term="kvote">kvote</GlossaryTerm></>}
              {quota.label === 'Fellesperiode' && <GlossaryTerm term="fellesperiode">Fellesperiode</GlossaryTerm>}
            </span>
            <span className="text-right font-medium">
              {quota.sharedMother !== undefined
                ? `Mor ${formatLeaveWeeks(quota.sharedMother)} + Far ${formatLeaveWeeks(quota.sharedFather ?? 0)} / ${formatLeaveWeeks(quota.total)}`
                : `${formatLeaveWeeks(quota.used)} / ${formatLeaveWeeks(quota.total)}`}
            </span>
          </div>
          {quota.sharedMother !== undefined ? (
            <div className="h-2 bg-muted rounded-full overflow-hidden flex">
              <div
                className="h-full bg-mother-strong transition-all"
                style={{ width: `${Math.min(100, (quota.sharedMother / quota.total) * 100)}%` }}
              />
              <div
                className="h-full bg-father-strong transition-all"
                style={{ width: `${Math.min(100 - (quota.sharedMother / quota.total) * 100, (quota.sharedFather! / quota.total) * 100)}%` }}
              />
            </div>
          ) : (
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className={cn('h-full rounded-full transition-all', quota.color)}
                style={{ width: `${Math.min(100, (quota.used / quota.total) * 100)}%` }}
              />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export function PlannerEconomy() {
  const economyResult = useEconomyComparison();
  const { rights, dueDate, birthDate, daycareEnabled, daycareStartDate } = useWizard();
  // Kontantstøtte er lik for 80 % og 100 %, så den er ikke med i sammenligningen, men nevnes under
  const cashBenefit = useMemo(
    () =>
      daycareEnabled && daycareStartDate
        ? calculateCashBenefit(birthDate ?? dueDate, daycareStartDate)
        : null,
    [daycareEnabled, daycareStartDate, birthDate, dueDate],
  );
  const setShowSettings = usePlannerStore((s) => s.setShowSettings);

  return (
    <div className="space-y-4">
      {/* Svaret på «80 eller 100 %?» først, detaljene etterpå */}
      {!economyResult ? (
        <section
          aria-labelledby="okonomi-tom"
          className="rounded-xl border bg-card p-5 sm:p-6 space-y-4"
        >
          <div className="space-y-1.5">
            <h3 id="okonomi-tom" className="text-lg font-bold">Økonomisk sammenligning</h3>
            <p className="text-sm text-muted-foreground">
              Legg inn lønn for å se hva planen betyr for familiens økonomi:
            </p>
          </div>
          <ul className="space-y-2 text-sm">
            {[
              'Inntekt for familien måned for måned',
              'Om 80 % eller 100 % dekningsgrad lønner seg for deres plan',
              'Hva et udekket gap koster i tapt lønn',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Check aria-hidden="true" className="w-4 h-4 mt-0.5 shrink-0 text-primary" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
            <Button onClick={() => setShowSettings(true)} className="min-h-11 sm:min-h-9">
              <Wallet className="w-4 h-4" />
              Legg til lønn
            </Button>
            <p className="text-xs text-muted-foreground">Lønnen lagres bare på denne enheten.</p>
          </div>
        </section>
      ) : (
        <>
          <EconomyComparison result={economyResult} rights={rights} />
          {cashBenefit && cashBenefit.total > 0 && (
            <p className="text-xs text-muted-foreground">
              I tillegg kan dere få {formatCurrency(cashBenefit.total)} i kontantstøtte før barnehagestart.
              Den er lik med 80 % og 100 %, og er derfor ikke regnet med i sammenligningen.
            </p>
          )}
        </>
      )}

      <MonthlyIncomeOverview />

      <CumulativeLiquidityChart />

      <QuotaOverview />
    </div>
  );
}
