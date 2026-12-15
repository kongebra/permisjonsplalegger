import type { ReactNode } from 'react';
import Link from 'next/link';
import { BrandMark } from '@/components/brand/BrandMark';

interface AppBarProps {
  /** Knapper til høyre, for eksempel lagre og innstillinger */
  children?: ReactNode;
}

// Knapper i den mørke topplinjen trenger lys tekst og lys fokusring
export const appBarButtonClass =
  'text-hero-foreground hover:bg-hero-foreground/10 hover:text-hero-foreground dark:hover:bg-hero-foreground/10 focus-visible:ring-hero-daycare/70';

/**
 * Topplinjen i appen (veiviser og kalender), i samme kveldsgrønne som forsiden.
 * Navnet lenker til forsiden; planen er lagret lokalt, så ingenting går tapt.
 */
export function AppBar({ children }: AppBarProps) {
  return (
    <header className="sticky top-0 z-40 bg-hero text-hero-foreground">
      <div className="max-w-3xl mx-auto px-4 py-3 min-h-14 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-sm font-display text-lg font-bold tracking-tight transition-colors hover:text-hero-muted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-hero-daycare"
        >
          <BrandMark />
          Permisjonsplanlegger
        </Link>
        {children && <div className="flex items-center gap-2">{children}</div>}
      </div>
    </header>
  );
}
