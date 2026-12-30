import { test, expect } from '@playwright/test';
import { seedPlan } from './fixtures';

/**
 * NAV gir 61 uker og 1 dag ved 80 %. Planen er lagret slik appen gjorde det før
 * dagen kom med: termin 15. juni 2026, alle fellesuker til mor, far fra 15. mars 2027.
 */
const leave = (id: string, parent: string, segmentType: string, start: string, end: string) => ({
  id, type: 'permisjon', parent, segmentType, isFromWizard: true, isLocked: false,
  startDate: new Date(`${start}T00:00:00`).toISOString(),
  endDate: new Date(`${end}T00:00:00`).toISOString(),
});

test('80 %: en eldre lagret plan får NAVs ekstra dag', async ({ page }) => {
  await seedPlan(page, {
    wizard: {
      dueDate: new Date('2026-06-15T00:00:00').toISOString(),
      coverage: '80' as never,
      sharedWeeksToMother: 20,
    },
    periods: [
      leave('a', 'mother', 'preBirth', '2026-05-25', '2026-06-15'),
      leave('b', 'mother', 'mandatory', '2026-06-15', '2026-07-27'),
      leave('c', 'mother', 'quota', '2026-07-27', '2026-10-26'),
      leave('d', 'mother', 'shared', '2026-10-26', '2027-03-15'),
      leave('e', 'father', 'quota', '2027-03-15', '2027-07-26'),
    ] as never,
  });
  await page.goto('/planlegger/kalender');

  const calendar = page.getByRole('tabpanel', { name: 'Kalender' });
  await expect(calendar).toContainText(/Mor 42 uker 1 dag[\s\S]*Far 19 uker/);

  await page.getByRole('tab', { name: 'Økonomi' }).click();
  const economy = page.getByRole('tabpanel', { name: 'Økonomi' });
  await expect(economy.getByText('Mor 20 uker 1 dag + Far 0 uker / 20 uker 1 dag')).toBeVisible();

  // Periodene lagres på nytt med riktig dato
  const ends = () => page.evaluate(() => {
    const plan = JSON.parse(localStorage.getItem('permisjonsplan-v1') ?? '{}');
    return plan.dayPrecise && plan.periods.slice(3).map((p: { endDate: string }) => new Date(p.endDate).toDateString());
  });
  await expect.poll(ends).toEqual(['Tue Mar 16 2027', 'Tue Jul 27 2027']);
});
