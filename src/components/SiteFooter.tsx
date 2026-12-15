import Link from "next/link";
import { BrandMark } from "@/components/brand/BrandMark";

const linkClass = "text-hero-foreground underline-offset-4 hover:underline";

export function SiteFooter() {
  return (
    <footer className="bg-hero text-hero-muted text-sm">
      <div className="container mx-auto max-w-5xl px-4 py-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="inline-flex items-center gap-2 font-display font-bold text-hero-foreground">
            <BrandMark />
            Permisjonsplanleggeren
          </p>
          <p className="text-xs">Ikke tilknyttet NAV. Beregningene er veiledende.</p>
        </div>
        <nav aria-label="Bunntekst" className="flex flex-wrap gap-x-5 gap-y-2">
          <Link href="/om" className={linkClass} title="About us">
            Om oss
          </Link>
          <Link href="/personvern" className={linkClass} title="Privacy Policy">
            Personvern
          </Link>
          <Link href="/planlegger/kalender" className={linkClass}>
            Kalender
          </Link>
          <a
            href="https://github.com/kongebra/permisjonsplalegger"
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            GitHub
          </a>
        </nav>
      </div>
      <div className="border-t border-hero-line">
        <p className="container mx-auto max-w-5xl px-4 py-4 text-xs">
          &copy; {new Date().getFullYear()} Permisjonsplanleggeren
        </p>
      </div>
    </footer>
  );
}
