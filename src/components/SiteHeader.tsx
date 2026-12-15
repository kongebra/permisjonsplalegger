import Link from 'next/link';
import { BrandMark } from '@/components/brand/BrandMark';
import { cn } from '@/lib/utils';

interface SiteHeaderProps {
  showCta?: boolean;
  /** "hero" brukes når headeren ligger oppå forsidens mørke flate */
  tone?: 'default' | 'hero';
}

export function SiteHeader({ showCta = false, tone = 'default' }: SiteHeaderProps) {
  const onHero = tone === 'hero';

  return (
    <header
      className={cn(
        'py-3',
        onHero ? 'bg-hero text-hero-foreground' : 'border-b',
      )}
    >
      <div
        className={cn(
          'container mx-auto flex items-center justify-between px-4',
          onHero ? 'max-w-5xl' : 'max-w-2xl',
        )}
      >
        <Link
          href="/"
          className={cn(
            'inline-flex items-center gap-2 font-display text-base font-bold tracking-tight transition-colors',
            onHero ? 'hover:text-hero-muted' : 'hover:text-primary',
          )}
        >
          <BrandMark />
          Permisjonsplanleggeren
        </Link>
        {showCta && (
          <Link
            href="/planlegger"
            className="text-sm text-primary underline-offset-4 hover:underline"
          >
            Til planleggeren →
          </Link>
        )}
      </div>
    </header>
  );
}
