import type { TimelineModel } from '@/lib/calculator/timeline';
import { cn } from '@/lib/utils';

interface TimelinePhaseListProps {
  model: TimelineModel;
  /** Skjul visuelt, men behold for skjermleser. Standard: skjult. */
  visuallyHidden?: boolean;
  className?: string;
}

/**
 * Hele planen som tekst, i kronologisk rekkefølge: tekstalternativet til tidslinjen
 * (WCAG 1.1.1). Kontrakten krever en liste med navnet «Faser i planen»; bruk denne,
 * skjult eller synlig.
 */
export function TimelinePhaseList({ model, visuallyHidden = true, className }: TimelinePhaseListProps) {
  return (
    <ol aria-label="Faser i planen" className={cn(visuallyHidden && 'sr-only', className)}>
      {model.phases.map((phase) => (
        <li key={`${phase.kind}-${phase.start.getTime()}`}>
          {phase.title}: {phase.dateText}
          {phase.detail ? `, ${phase.detail.toLowerCase()}` : ''}
        </li>
      ))}
    </ol>
  );
}
