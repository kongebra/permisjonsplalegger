'use client';

import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface AddPeriodFabProps {
  onClick: () => void;
}

/**
 * Knapp nederst for å legge til en periode. Teksten står synlig, siden et
 * bart «+» ikke sier hva som legges til.
 */
export function AddPeriodFab({ onClick }: AddPeriodFabProps) {
  return (
    <div className="fixed bottom-6 z-40 w-full max-w-3xl left-1/2 -translate-x-1/2 px-4 pointer-events-none flex justify-end pb-[env(safe-area-inset-bottom)]">
      <Button
        size="lg"
        onClick={onClick}
        className="h-12 rounded-full pl-4 pr-5 text-base shadow-[0_10px_28px_-10px_oklch(0_0_0/0.45)] pointer-events-auto"
      >
        <Plus aria-hidden="true" className="size-5" />
        Legg til periode
      </Button>
    </div>
  );
}
