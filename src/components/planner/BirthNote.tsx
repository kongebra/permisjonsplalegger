'use client';

import { useMemo } from 'react';
import { format, isSameDay, startOfDay } from 'date-fns';
import { nb } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { getDefaultDaycareStart } from '@/lib/calculator';
import { getBirthTiming } from '@/lib/calculator/birth-timing';
import { getDaycareBirthRisks, type DaycareBirthRisk } from '@/lib/calculator/daycare-birth-risk';
import { describeBirthTiming } from '@/lib/planner/birth-text';
import type { Coverage } from '@/lib/types';

interface BirthNoteProps {
  dueDate: Date;
  birthDate: Date | null;
  coverage: Coverage;
  daycareEnabled: boolean;
  /** Åpner innstillingene, der fødselsdatoen legges inn */
  onEditBirthDate: () => void;
}

function riskText(risk: DaycareBirthRisk): string {
  const month = (d: Date) => format(d, 'MMMM yyyy', { locale: nb });
  const when =
    risk.direction === 'late'
      ? `fra og med ${format(risk.boundary, 'd. MMMM', { locale: nb })}`
      : `${format(risk.boundary, 'd. MMMM', { locale: nb })} eller tidligere`;
  return `Kommer barnet ${when}, får det rett til barnehageplass fra ${month(risk.daycareStart)} i stedet for ${month(risk.plannedDaycareStart)}.`;
}

/**
 * Hva fødselsdatoen betyr for planen. Før fødsel: planen regner fra termin, og vi varsler
 * når et månedsskifte nær termin kan flytte barnehageretten. Etter fødsel: hva som ble endret.
 */
export function BirthNote({ dueDate, birthDate, coverage, daycareEnabled, onEditBirthDate }: BirthNoteProps) {
  const timing = useMemo(() => getBirthTiming(dueDate, coverage, birthDate), [dueDate, coverage, birthDate]);
  const risks = useMemo(
    () => (daycareEnabled && !birthDate ? getDaycareBirthRisks(dueDate) : []),
    [daycareEnabled, birthDate, dueDate],
  );

  const explanation = describeBirthTiming(timing);
  if (explanation && birthDate) {
    // Barnehageretten følger fødselsmåneden: si fra når den ble en annen enn termin ga
    const fromDueDate = getDefaultDaycareStart(dueDate);
    const fromBirth = getDefaultDaycareStart(birthDate);
    const daycareMoved = daycareEnabled && !isSameDay(fromDueDate, fromBirth);
    return (
      <div className="px-1 text-xs text-muted-foreground space-y-1">
        <p>
          <span className="font-medium text-foreground">Fødsel:</span> {explanation}
        </p>
        {daycareMoved && (
          <p>
            <span className="font-medium text-foreground">Barnehage:</span> Fordi barnet ble født i{' '}
            {format(birthDate, 'MMMM', { locale: nb })}, får det rett til barnehageplass fra{' '}
            {format(fromBirth, 'MMMM yyyy', { locale: nb })} i stedet for {format(fromDueDate, 'MMMM yyyy', { locale: nb })}.
          </p>
        )}
      </div>
    );
  }

  const dueDatePassed = startOfDay(new Date()) > dueDate;

  return (
    <div className="px-1 text-xs text-muted-foreground space-y-1">
      <p>
        <span className="font-medium text-foreground">Termin:</span>{' '}
        {dueDatePassed
          ? 'Terminen har passert. Er barnet født? Legg inn fødselsdatoen, så blir planen riktig.'
          : 'Planen regner fra termin. Kommer barnet før termin, slutter permisjonen like mye tidligere, og gapet blir større.'}{' '}
        <Button variant="link" size="sm" className="h-auto p-0 text-xs underline" onClick={onEditBirthDate}>
          {dueDatePassed ? 'Legg inn fødselsdato' : 'Barnet er født?'}
        </Button>
      </p>
      {risks.map((risk) => (
        <p key={risk.direction}>
          <span className="font-medium text-foreground">Barnehage:</span> {riskText(risk)}
        </p>
      ))}
    </div>
  );
}
