import { cn } from '@/lib/utils';

interface BrandMarkProps {
  className?: string;
}

/**
 * Merket til Permisjonsplanleggeren: en liten permisjonslinje med mor, far,
 * gapet og barnehagestart. Rent pynt, så den skjules for skjermlesere.
 */
export function BrandMark({ className }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 28 16"
      aria-hidden="true"
      focusable="false"
      className={cn('h-4 w-7 shrink-0', className)}
    >
      <rect x="0" y="5" width="11" height="6" rx="3" className="fill-mother-strong" />
      <rect x="10" y="5" width="9" height="6" rx="0" className="fill-father-strong" />
      <rect x="18" y="5" width="6" height="6" rx="3" className="fill-gap" />
      <rect x="25" y="1" width="2" height="14" rx="1" className="fill-daycare" />
    </svg>
  );
}
