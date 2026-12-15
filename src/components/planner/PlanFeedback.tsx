'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface PlanFeedbackProps {
  message: string;
  onUndo?: () => void;
  onDismiss: () => void;
}

// Lenge nok til å lese og rekke «Angre» (WCAG 2.2.1), og pauses ved hover og fokus
const VISIBLE_MS = 8000;

/**
 * Kort melding nederst etter en endring i planen, med hva som skjedde med gapet
 * og en «Angre»-knapp. Meldingen leses opp av skjermleser via role="status".
 */
export function PlanFeedback({ message, onUndo, onDismiss }: PlanFeedbackProps) {
  const [paused, setPaused] = useState(false);

  // onDismiss må være stabil (useCallback), ellers starter tidtakeren på nytt hver render
  useEffect(() => {
    if (paused) return;
    const timer = setTimeout(onDismiss, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [paused, message, onDismiss]);

  // Ligger i body, utenfor kalenderen: det er et overlegg, ikke en del av innholdet
  return createPortal(
    <div className="fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 pointer-events-none">
      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        className="pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-xl bg-hero px-4 py-3 text-sm text-hero-foreground shadow-[0_12px_32px_-12px_oklch(0_0_0/0.5)] animate-fade-in"
      >
        <p role="status" className="flex-1">
          {message}
        </p>
        {onUndo && (
          <button
            type="button"
            onClick={onUndo}
            aria-label="Angre endringen"
            className="min-h-9 shrink-0 rounded-md px-2 font-semibold text-hero-daycare underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-hero-daycare"
          >
            Angre
          </button>
        )}
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Lukk melding"
          className="grid size-9 shrink-0 place-items-center rounded-md hover:bg-hero-foreground/10 focus-visible:outline-2 focus-visible:outline-hero-daycare"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      </div>
    </div>,
    document.body,
  );
}
