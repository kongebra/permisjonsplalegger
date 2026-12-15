import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { seedPlan } from './fixtures';

/**
 * axe-core 4.x cannot parse CSS Color Level 4 (oklch/lab) values,
 * producing false-positive color-contrast violations.
 * See: https://github.com/dequelabs/axe-core/issues/4007
 * Contrast is verified manually using WebAIM Contrast Checker.
 */
const AXE_DISABLED_RULES = ['color-contrast'];

test.describe('Tilgjengelighet: Kalender (/planlegger/kalender)', () => {
  test.beforeEach(async ({ page }) => {
    await seedPlan(page);
    await page.goto('/planlegger/kalender');
    // Wait for the calendar to render
    await page.waitForSelector('text=Permisjonsplanlegger', { timeout: 15000 });
  });

  test('Kalender-fanen har ingen axe-brudd', async ({ page }) => {
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .disableRules(AXE_DISABLED_RULES)
      .analyze();

    expect(results.violations).toEqual([]);
  });

  test('Økonomi-fanen har ingen axe-brudd', async ({ page }) => {
    // Switch to economy tab
    const economyTab = page.getByRole('tab', { name: /økonomi/i });
    await economyTab.click();
    await expect(economyTab).toHaveAttribute('aria-selected', 'true');

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .disableRules(AXE_DISABLED_RULES)
      .analyze();

    expect(results.violations).toEqual([]);
  });

  test('Sidetittel er beskrivende', async ({ page }) => {
    await expect(page).toHaveTitle(/Permisjonskalender|Permisjonsøkonomi/);
  });

  test('Hovedinnhold er i <main> landemerke', async ({ page }) => {
    const main = page.locator('main#main');
    await expect(main).toBeVisible();
  });

  test('Header er et <header> landemerke', async ({ page }) => {
    const header = page.locator('header');
    await expect(header).toBeVisible();
  });

  test('Ikonknapper har aria-label', async ({ page }) => {
    // Settings button
    const settingsBtn = page.getByRole('button', { name: /innstillinger/i });
    await expect(settingsBtn).toBeVisible();

    // Month navigation buttons
    const prevMonth = page.getByRole('button', { name: /forrige måned/i });
    const nextMonth = page.getByRole('button', { name: /neste måned/i });
    await expect(prevMonth).toBeVisible();
    await expect(nextMonth).toBeVisible();
  });

  test('Fanenavigasjon er tilgjengelig med tastatur', async ({ page }) => {
    const kalenderTab = page.getByRole('tab', { name: /kalender/i });
    const økonomiTab = page.getByRole('tab', { name: /økonomi/i });

    await expect(kalenderTab).toBeVisible();
    await expect(økonomiTab).toBeVisible();

    // Switch tab with click and verify content changes
    await økonomiTab.click();
    await expect(page.getByText('Kvoteoversikt')).toBeVisible();

    await kalenderTab.click();
    // Fargeforklaringen er synlig igjen når kalenderfanen er valgt
    const legend = page.getByRole('list', { name: 'Fargeforklaring' });
    await expect(legend.getByText('Mor', { exact: true })).toBeVisible();
  });

  test('Legender bruker <ul>/<li> semantisk', async ({ page }) => {
    const legend = page.getByRole('list', { name: 'Fargeforklaring' });
    await expect(legend).toBeVisible();

    const items = legend.locator('li');
    expect(await items.count()).toBeGreaterThanOrEqual(4);
  });

  test('Fargeprøver er pynt ved siden av synlig tekst', async ({ page }) => {
    const items = page.getByRole('list', { name: 'Fargeforklaring' }).getByRole('listitem');
    // Poll: fargeprøvene rendres etter første paint, og count() venter ikke selv
    await expect.poll(() => items.count()).toBeGreaterThanOrEqual(4);
    for (const item of await items.all()) {
      // Ruten skjules for skjermleser, og teksten bærer betydningen
      await expect(item.locator('[aria-hidden="true"]')).toHaveCount(1);
      await expect(item).not.toHaveText('');
    }
  });

  test('Månedsnavigasjon fungerer med tastatur', async ({ page }) => {
    const prevMonth = page.getByRole('button', { name: /forrige måned/i });

    // Focus and activate with keyboard
    await prevMonth.focus();
    await page.keyboard.press('Enter');

    // Should still have navigation visible (didn't break)
    await expect(prevMonth).toBeVisible();
  });
});

test.describe('Tilgjengelighet: Årsoversikt', () => {
  test.beforeEach(async ({ page }) => {
    await seedPlan(page);
    await page.goto('/planlegger/kalender');
    await page.waitForSelector('text=Permisjonsplanlegger', { timeout: 15000 });
  });

  test('Årsoversikt har ingen axe-brudd', async ({ page }) => {
    // Open year overview
    const oversiktBtn = page.getByRole('button', { name: /oversikt/i });
    await oversiktBtn.click();

    await page.waitForSelector('text=Årsoversikt', { timeout: 5000 });

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .disableRules(AXE_DISABLED_RULES)
      .analyze();

    expect(results.violations).toEqual([]);
  });

  test('Lukk-knapp har aria-label og er tastaturvennlig', async ({ page }) => {
    const oversiktBtn = page.getByRole('button', { name: /oversikt/i });
    await oversiktBtn.click();

    await page.waitForSelector('text=Årsoversikt', { timeout: 5000 });

    const closeBtn = page.getByRole('button', { name: /lukk/i });
    await expect(closeBtn).toBeVisible();

    // Close with keyboard
    await closeBtn.focus();
    await page.keyboard.press('Enter');

    // Year overview should be gone
    await expect(page.getByText('Årsoversikt')).not.toBeVisible();
  });

  test('Fargeprøver i årsoversikten er pynt ved siden av synlig tekst', async ({ page }) => {
    const oversiktBtn = page.getByRole('button', { name: /oversikt/i });
    await oversiktBtn.click();

    await page.waitForSelector('text=Årsoversikt', { timeout: 5000 });

    const items = page
      .getByRole('list', { name: 'Fargeforklaring for årsoversikten' })
      .getByRole('listitem');
    expect(await items.count()).toBeGreaterThanOrEqual(2);
    for (const item of await items.all()) {
      await expect(item.locator('[aria-hidden="true"]')).toHaveCount(1);
      await expect(item).not.toHaveText('');
    }
  });
});

test.describe('Tilgjengelighet: Periode-modal', () => {
  test.beforeEach(async ({ page }) => {
    await seedPlan(page);
    await page.goto('/planlegger/kalender');
    await page.waitForSelector('text=Permisjonsplanlegger', { timeout: 15000 });
  });

  test('Ny periode-modal har ingen axe-brudd', async ({ page }) => {
    // Open FAB to add new period
    const fab = page.getByRole('button', { name: /legg til|ny periode|\+/i });
    await fab.click();

    await page.waitForSelector('text=Ny periode', { timeout: 5000 });
    // Dialogen toner inn, og kontrasten måles feil midt i animasjonen
    await page.evaluate(() =>
      Promise.all(document.getAnimations().map((animation) => animation.finished)),
    );

    // Dialogen tester også kontrast, siden valgene har egen valgt-tilstand
    const results = await new AxeBuilder({ page })
      .include('[role="dialog"]')
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();

    expect(results.violations).toEqual([]);
  });

  test('Type og Forelder er radiogrupper med riktig navn', async ({ page }) => {
    const fab = page.getByRole('button', { name: /legg til|ny periode|\+/i });
    await fab.click();

    await page.waitForSelector('text=Ny periode', { timeout: 5000 });

    const modal = page.getByRole('dialog', { name: 'Ny periode' });
    await expect(modal.getByRole('radiogroup', { name: 'Type' }).getByRole('radio')).toHaveCount(3);
    await expect(modal.getByRole('radiogroup', { name: 'Forelder' }).getByRole('radio')).toHaveCount(2);
    // Valgene er ikke lenger knapper med aria-pressed
    await expect(modal.locator('[aria-pressed]')).toHaveCount(0);
  });

  test('Modal kan lukkes med Escape', async ({ page }) => {
    const fab = page.getByRole('button', { name: /legg til|ny periode|\+/i });
    await fab.click();

    await page.waitForSelector('text=Ny periode', { timeout: 5000 });

    await page.keyboard.press('Escape');

    await expect(page.getByText('Ny periode')).not.toBeVisible({ timeout: 3000 });
  });
});
