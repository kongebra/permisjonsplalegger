import type { CSSProperties } from 'react';
import { format } from 'date-fns';
import { nb } from 'date-fns/locale';
import type { ExamplePlan, ExamplePlanPart } from '@/lib/calculator/example-plan';
import { cn } from '@/lib/utils';

interface ExamplePlanLineProps {
  plan: ExamplePlan;
  className?: string;
}

function place(part: ExamplePlanPart, delayMs: number): CSSProperties {
  return {
    left: `${part.offset * 100}%`,
    width: `${part.width * 100}%`,
    animationDelay: `${delayMs}ms`,
  };
}

/**
 * Forsidens permisjonslinje: en ekte eksempelplan tegnet som én linje,
 * slik at gapet før barnehagestart blir synlig med en gang.
 */
export function ExamplePlanLine({ plan, className }: ExamplePlanLineProps) {
  const coverageLabel = `${plan.coverage} %`;

  return (
    <figure className={cn('w-full', className)}>
      <div className="relative pt-9">
        {/* Barnehagestart: markør helt til høyre */}
        <div
          className="animate-plan-marker absolute right-0 top-0 bottom-0 flex flex-col items-end"
          style={{ animationDelay: '900ms' }}
        >
          <span className="text-sm font-semibold text-hero-daycare whitespace-nowrap">
            Barnehagestart {format(plan.daycareStart, 'd. MMM yyyy', { locale: nb })}
          </span>
          <span aria-hidden="true" className="mt-1 w-0.5 flex-1 rounded-full bg-hero-daycare" />
        </div>

        <ul className="relative h-14 md:h-16 text-sm md:text-base font-semibold text-foreground">
          <li
            className="animate-plan-grow absolute inset-y-0 flex items-center rounded-l-full bg-mother-base pl-4 md:pl-5"
            style={place(plan.mother, 100)}
          >
            <span className="truncate">Mor · {plan.mother.weeks} uker</span>
          </li>
          <li
            className="animate-plan-grow absolute inset-y-0 flex items-center bg-father-base pl-3 md:pl-4"
            style={place(plan.father, 350)}
          >
            <span className="truncate">Far · {plan.father.weeks} uker</span>
          </li>
          <li
            className="animate-plan-grow bg-gap-hatch absolute inset-y-0 flex items-center pl-3 md:pl-4"
            style={place(plan.gap, 600)}
          >
            <span className="truncate">Gap · {plan.gap.weeks} uker</span>
          </li>
        </ul>
      </div>

      {/* Datoene som betyr noe: når permisjonen starter, når far tar over og når gapet starter */}
      <ol className="relative mt-2 h-11 text-xs leading-tight">
        {[
          { part: plan.mother, label: 'Permisjonen starter' },
          { part: plan.father, label: 'Far tar over' },
          { part: plan.gap, label: 'Gapet starter' },
        ].map(({ part, label }) => (
          <li
            key={label}
            className="absolute top-0 h-full border-l border-hero-line pl-1.5 pt-1"
            style={{ left: `${part.offset * 100}%` }}
          >
            <span className="block font-semibold text-hero-foreground whitespace-nowrap">
              {format(part.start, 'd. MMM yyyy', { locale: nb })}
            </span>
            <span className="block text-hero-muted whitespace-nowrap">{label}</span>
          </li>
        ))}
      </ol>

      <figcaption className="mt-5 max-w-2xl text-sm text-hero-muted">
        Eksempel: termin {format(plan.dueDate, 'd. MMMM', { locale: nb })}, {coverageLabel} dekning
        og fellesperioden delt likt. Gapet før barnehagestart må dekkes med ferie eller ulønnet
        permisjon, og det er dette planleggeren hjelper dere med.
      </figcaption>
    </figure>
  );
}
