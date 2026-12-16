import { addMonths, isValid, startOfMonth } from 'date-fns';
import { KONTANTSTOTTE } from '../constants';

export interface CashBenefitMonth {
  /** Første dag i måneden */
  month: Date;
  amount: number;
}

export interface CashBenefit {
  months: CashBenefitMonth[];
  total: number;
}

/**
 * Kontantstøtte barnet kan få før barnehagestart (docs/nav/kontantstotte.md).
 * Fra og med måneden barnet fyller 13 måneder til og med måneden det fyller 19 måneder, høyst 7 måneder.
 * Bare måneder før måneden barnehagen starter teller, og full sats forutsettes (ingen deltidsplass).
 * Uten barnehagestart regnes alle månedene i perioden med.
 */
export function calculateCashBenefit(birthDate: Date, daycareStart: Date | null): CashBenefit {
  if (!isValid(birthDate) || (daycareStart !== null && !isValid(daycareStart))) {
    return { months: [], total: 0 };
  }
  const birthMonth = startOfMonth(birthDate);
  const first = addMonths(birthMonth, KONTANTSTOTTE.fromAgeMonths);
  const last = addMonths(birthMonth, KONTANTSTOTTE.toAgeMonths);
  const daycareMonth = daycareStart ? startOfMonth(daycareStart) : null;

  const months: CashBenefitMonth[] = [];
  for (let m = first; m <= last && months.length < KONTANTSTOTTE.maxMonths; m = addMonths(m, 1)) {
    if (daycareMonth && m >= daycareMonth) break;
    months.push({ month: m, amount: KONTANTSTOTTE.monthlyAmount });
  }
  return { months, total: months.reduce((sum, m) => sum + m.amount, 0) };
}
