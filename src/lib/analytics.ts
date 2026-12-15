import posthog from 'posthog-js';

type EventProperties = Record<string, unknown>;

/**
 * Sender en analysehendelse til PostHog.
 * Uten PostHog-nøkkel (lokal utvikling og e2e) startes ikke PostHog, og da gjør
 * funksjonen ingenting. Ellers logger PostHog en konsollfeil for hver hendelse.
 */
export function trackEvent(event: string, properties?: EventProperties): void {
  if (!posthog.__loaded) return;
  posthog.capture(event, properties);
}

/** Sender en feil til PostHog, bare når PostHog er startet. */
export function trackException(error: unknown): void {
  if (!posthog.__loaded) return;
  posthog.captureException(error);
}
