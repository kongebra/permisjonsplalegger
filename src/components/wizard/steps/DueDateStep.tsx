"use client";

import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { nb } from "date-fns/locale";
import { BirthDateField } from "@/components/planner/BirthDateField";
import { getDueDateRange } from "@/lib/planner/due-date-range";

interface DueDateStepProps {
  value: Date;
  onChange: (date: Date) => void;
  birthDate: Date | null;
  onBirthDateChange: (date: Date | null) => void;
}

export function DueDateStep({ value, onChange, birthDate, onBirthDateChange }: DueDateStepProps) {
  const dueDateRange = getDueDateRange(value);

  return (
    <div className="space-y-4">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-2">Når er termin?</h2>
        <p className="text-muted-foreground">
          Vi beregner permisjonen basert på termindato
        </p>
      </div>

      <Calendar
        mode="single"
        selected={value}
        onSelect={(date) => date && onChange(date)}
        locale={nb}
        captionLayout="dropdown"
        // Åpne på valgt måned, ikke dagens måned
        defaultMonth={value}
        startMonth={dueDateRange.startMonth}
        endMonth={dueDateRange.endMonth}
        className="rounded-md border w-full"
      />

      {value && (
        <div className="text-center p-4 bg-muted rounded-lg">
          <p className="text-sm text-muted-foreground">Valgt dato</p>
          <p className="text-xl font-semibold">
            {format(value, "d. MMMM yyyy", { locale: nb })}
          </p>
        </div>
      )}

      <BirthDateField dueDate={value} birthDate={birthDate} onChange={onBirthDateChange} />
    </div>
  );
}
