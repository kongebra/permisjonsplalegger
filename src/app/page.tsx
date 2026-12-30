import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Clock, Shield } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { ExamplePlanLine } from '@/components/brand/ExamplePlanLine';
import { buildExamplePlan } from '@/lib/calculator/example-plan';
import { LEAVE_CONFIG } from '@/lib/constants';
import { formatLeaveWeeks } from '@/lib/format';

export const metadata: Metadata = {
  title: 'Permisjonsplanleggeren — få kabalen til å gå opp',
  description:
    'Gratis verktøy som hjelper deg planlegge foreldrepermisjonen. Se om permisjonen rekker til barnehagestart, forstå familiens økonomi måned for måned, og finn ut om 80% eller 100% passer best.',
};

const benefits = [
  {
    heading: 'Rekker permisjonen til barnehagestart?',
    body: 'Se gapet mellom permisjonsslutt og barnehagestart — og planlegg ferie eller ulønnet for å tette det.',
  },
  {
    heading: 'Hva har familien i inntekt under permisjon?',
    body: 'Se månedlig inntekt for mor og far under hele permisjonsperioden — ikke bare et totaltall.',
  },
  {
    heading: 'Burde vi velge 80% eller 100%?',
    body: `80% gir ${formatLeaveWeeks(LEAVE_CONFIG[80].total - LEAVE_CONFIG[100].total)} lengre permisjon, 100% gir høyere månedlig utbetaling. Vi viser hva som faktisk lønner seg for dere.`,
  },
];

export default function Home() {
  // Eksempelet bruker neste års termin, slik at det aldri ligger i fortiden
  const examplePlan = buildExamplePlan(new Date().getFullYear() + 1);

  return (
    <>
      <SiteHeader tone="hero" />
      <main id="main">
        {/* Hero */}
        <section className="bg-hero text-hero-foreground">
          <div className="container mx-auto max-w-5xl px-4 pt-10 pb-14 md:pt-20 md:pb-20">
            <h1 className="max-w-3xl text-5xl font-extrabold leading-[0.95] tracking-[-0.03em] md:text-7xl">
              Få kabalen til å gå opp
            </h1>
            <p className="mt-5 max-w-xl text-lg text-hero-muted md:text-xl">
              Planlegg foreldrepermisjonen — permisjon, barnehage og økonomi samlet på ett sted.
            </p>
            <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-5">
              <Link
                href="/planlegger"
                className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-hero-foreground px-7 py-3 text-base font-semibold text-hero shadow-[0_10px_30px_-12px_oklch(0_0_0/0.6)] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-hero-daycare"
              >
                Start planleggingen — gratis
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </Link>
              <p className="text-sm text-hero-muted">
                Ingen innlogging. Ingen konto. Tar ca 5 minutter.
              </p>
            </div>

            <ExamplePlanLine plan={examplePlan} className="mt-14 md:mt-20" />
          </div>
        </section>

        {/* Fordeler */}
        <section aria-labelledby="sporsmal" className="container mx-auto max-w-5xl px-4 py-16 md:py-24">
          <h2 id="sporsmal" className="max-w-xl text-3xl font-bold md:text-4xl">
            Svar på det dere lurer på
          </h2>
          <div className="mt-10 border-t">
            {benefits.map((b) => (
              <div key={b.heading} className="grid gap-2 border-b py-7 md:grid-cols-12 md:gap-8 md:py-9">
                <h3 className="text-xl font-bold md:col-span-5 md:text-2xl">{b.heading}</h3>
                <p className="text-base text-muted-foreground md:col-span-7 md:text-lg">{b.body}</p>
              </div>
            ))}
          </div>

          {/* Avslutning: ny knapp, så ingen må scrolle opp igjen */}
          <div className="mt-14 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="space-y-1.5">
              <h2 className="text-2xl font-bold md:text-3xl">Klar til å legge planen?</h2>
              <p className="text-muted-foreground">Ingen innlogging. Ingen konto. Tar ca 5 minutter.</p>
            </div>
            <Link
              href="/planlegger"
              className="group inline-flex min-h-12 items-center gap-2 self-start rounded-full bg-primary px-7 py-3 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary md:self-auto"
            >
              Start planleggingen — gratis
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>
          </div>

          {/* Tillit-signaler */}
          <div className="mt-12 flex flex-col gap-4 border-t pt-8 text-sm text-muted-foreground sm:flex-row sm:gap-10">
            <div className="flex items-center gap-2">
              <Shield aria-hidden="true" className="size-4 shrink-0 text-primary" />
              <span>Ingen data sendes til server — alt lagres lokalt</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock aria-hidden="true" className="size-4 shrink-0 text-primary" />
              <span>Ikke tilknyttet NAV — beregningene er veiledende</span>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
