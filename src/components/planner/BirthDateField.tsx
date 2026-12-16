'use client';

import { useId } from 'react';
import { addWeeks, min, startOfDay, startOfMonth, subWeeks } from 'date-fns';
import { nb } from 'date-fns/locale';
import { Calendar } from '@/components/ui/calendar';
import { InfoBox } from '@/components/ui/info-box';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { getBirthTiming } from '@/lib/calculator/birth-timing';
import { describeBirthTiming } from '@/lib/planner/birth-text';
import type { Coverage } from '@/lib/types';

interface BirthDateFieldProps {
  dueDate: Date;
  birthDate: Date | null;
  onChange: (date: Date | null) => void;
  /** Dekningsgraden påvirker ikke teksten, men brukes i beregningen når den er valgt */
  coverage?: Coverage;
}

/**
 * «Barnet er født» med fødselsdato. Kommer barnet før eller etter termin, endrer det
 * permisjonen, barnehagestarten og kontantstøtten (se birth-timing.ts).
 * Vises ikke før svangerskapsuke 22, for da kan barnet ikke være født ennå.
 */
/** Fødselsdatoene som kan velges: fra svangerskapsuke 22 (18 uker før termin) til i dag, høyst 6 uker etter termin */
function birthDateRange(dueDate: Date) {
  const today = startOfDay(new Date());
  return { today, earliest: subWeeks(dueDate, 18), latest: min([today, addWeeks(dueDate, 6)]) };
}

/** Om barnet kan være født ennå, gitt termin og dagens dato */
export function canBeBorn(dueDate: Date): boolean {
  const { earliest, latest } = birthDateRange(dueDate);
  return latest >= earliest;
}

export function BirthDateField({ dueDate, birthDate, onChange, coverage = 100 }: BirthDateFieldProps) {
  const id = useId();
  const { today, earliest, latest } = birthDateRange(dueDate);
  if (latest < earliest) return null;

  const dueDatePassed = today > dueDate;
  const isBorn = birthDate !== null;
  const explanation = describeBirthTiming(getBirthTiming(dueDate, coverage, birthDate));

  return (
    <div className="space-y-3">
      {dueDatePassed && !isBorn && (
        <InfoBox variant="tip">
          Terminen har passert. Er barnet født? Legg inn fødselsdatoen, så regner vi permisjonen og
          barnehagestarten fra den.
        </InfoBox>
      )}

      <div className="flex items-center justify-between gap-3 rounded-lg border p-3">
        <div>
          <Label htmlFor={id} className="text-sm font-medium">
            Barnet er født
          </Label>
          <p id={`${id}-hint`} className="text-xs text-muted-foreground">
            Kom barnet før eller etter termin, endrer det permisjonen og kanskje barnehagestarten.
          </p>
        </div>
        <Switch
          id={id}
          aria-describedby={`${id}-hint`}
          checked={isBorn}
          onCheckedChange={(checked) => onChange(checked ? (dueDatePassed ? dueDate : today) : null)}
        />
      </div>

      {isBorn && (
        <div className="space-y-2">
          <p id={`${id}-date`} className="text-sm font-medium">
            Fødselsdato
          </p>
          <Calendar
            mode="single"
            aria-labelledby={`${id}-date`}
            selected={birthDate}
            onSelect={(date) => date && onChange(date)}
            locale={nb}
            captionLayout="dropdown"
            // Åpne på valgt måned, ikke dagens måned
            defaultMonth={birthDate}
            startMonth={startOfMonth(earliest)}
            endMonth={startOfMonth(latest)}
            disabled={[{ before: earliest }, { after: latest }]}
            className="rounded-md border w-full"
          />
          {explanation && <p className="text-sm">{explanation}</p>}
        </div>
      )}
    </div>
  );
}
