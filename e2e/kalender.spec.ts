import { test, expect } from '@playwright/test';
import { completeWizard } from './helpers';

/**
 * Kalenderen: fyll gapet, angre, listen over måneden og piltaster i rutenettet.
 * Termin 15. juni 2026 og barnehagestart 1. august 2027, så gapet ligger i juli 2027.
 */
test.describe('Kalender', () => {
  test('«Fyll gapet med ferie» dekker gapet, og «Angre» tar det bort igjen', async ({ page }) => {
    await completeWizard(page, { rights: 'both' });
    const calendar = page.getByRole('tabpanel', { name: 'Kalender' });
    const status = calendar.getByRole('status');
    await expect(status).toContainText(/udekket\s+gap/);
    await expect(status).toContainText(/Mangler dekning/);

    await calendar.getByRole('button', { name: 'Fyll gapet med ferie' }).click();
    const modal = page.getByRole('dialog', { name: 'Ny periode' });
    await expect(modal.getByRole('radio', { name: 'Ferie' })).toBeChecked();
    await expect(modal.getByRole('radio', { name: 'Velg datoer selv' })).toBeChecked();
    await modal.getByRole('button', { name: 'Legg til' }).click();
    await expect(modal).toBeHidden();

    await expect(status).toContainText(/er dekket/);
    const feedback = page.getByRole('status').filter({ hasText: 'Perioden er lagt til' });
    await expect(feedback).toContainText('Gapet er nå dekket.');

    await page.getByRole('button', { name: 'Angre endringen' }).click();
    await expect(status).toContainText(/udekket\s+gap/);
    await expect(page.getByRole('status').filter({ hasText: 'Endringen er angret.' })).toBeVisible();
  });

  test('Endringer lagres automatisk, også når siden lastes på nytt med en gang', async ({ page }) => {
    await completeWizard(page, { rights: 'both' });
    const calendar = page.getByRole('tabpanel', { name: 'Kalender' });
    await expect(page.getByRole('button', { name: 'Lagre' })).toHaveCount(0);

    await calendar.getByRole('button', { name: 'Fyll gapet med ferie' }).click();
    const modal = page.getByRole('dialog', { name: 'Ny periode' });
    await modal.getByRole('button', { name: 'Legg til' }).click();
    await expect(calendar.getByRole('status')).toContainText(/er dekket/);

    // Ingen venting: lagringen som står i kø, skal skje når siden skjules
    await page.reload();
    await expect(page.getByRole('tabpanel', { name: 'Kalender' }).getByRole('status')).toContainText(/er dekket/);
  });

  test('Kalenderen viser kontantstøtte for måneden før barnehagestart', async ({ page }) => {
    // Termin 15. juni 2026: barnet fyller 13 måneder i juli 2027, og barnehagen starter 1. august
    await completeWizard(page, { rights: 'both' });
    const calendar = page.getByRole('tabpanel', { name: 'Kalender' });
    await expect(calendar.locator('p').filter({ hasText: 'Kontantstøtte:' })).toContainText(/7\s500\skr for juli 2027/);
    await expect(calendar.getByRole('link', { name: /Les om kontantstøtte hos Nav/ })).toHaveAttribute(
      'href',
      'https://www.nav.no/kontantstotte',
    );
  });

  test('Barnet kom to uker før termin: permisjonen slutter tidligere og gapet blir større', async ({ page }) => {
    await completeWizard(page, { rights: 'both' });
    const calendar = page.getByRole('tabpanel', { name: 'Kalender' });
    await expect(calendar.getByText(/Planen regner fra termin/)).toBeVisible();
    await expect(calendar.getByRole('status')).toContainText(/3\. mai/);

    await page.getByRole('button', { name: /innstillinger/i }).click();
    await page.getByRole('button', { name: /fødselsdato/i }).click();
    await page.getByRole('switch', { name: 'Barnet er født' }).click();
    await page.getByRole('grid', { name: 'juni 2026' }).getByRole('button', { name: /\b1\. juni 2026/ }).click();
    await page.getByRole('button', { name: 'Oppdater plan' }).click();
    await page.getByRole('dialog', { name: 'Oppdatere plan?' }).getByRole('button', { name: 'Oppdater' }).click();

    await expect(calendar.getByText(/Barnet kom 2 uker før termin/)).toContainText(
      '2 uker av permisjonen før fødsel faller bort, og permisjonen slutter 2 uker tidligere.',
    );
    // Far er ferdig 2 uker tidligere, så det udekkede gapet starter 19. april i stedet for 3. mai
    await expect(calendar.getByRole('status')).toContainText(/19\. apr/);
  });

  test('Huskelista viser søknadsfrister ut fra planen', async ({ page }) => {
    await completeWizard(page, { rights: 'both' });
    const checklist = page.getByRole('region', { name: 'Huskeliste' });
    const items = checklist.getByRole('listitem');
    const item = (title: string) => items.filter({ has: page.getByText(title, { exact: true }) });
    // Mors første permisjonsdag er 25. mai 2026: søk 6–4 uker før
    await expect(item('Mor søker om foreldrepenger')).toContainText('13.–27. april 2026');
    await expect(item('Mor sier fra til arbeidsgiveren')).toContainText('Senest 27. april 2026');
    // Fra to uker før termin 15. juni til og med seks uker etter
    await expect(item('Far eller medmor kan være hjemme rundt fødselen')).toContainText('1. juni – 26. juli 2026');
    await expect(item('Foreldrepengene må være tatt ut')).toContainText('15. juni 2029');
    await expect(items.last()).toContainText('Søk om barnehageplass');
  });

  test('De låste ukene etter fødselen nevner unntaket ved sykdom', async ({ page }) => {
    await completeWizard(page, { rights: 'both' });
    const calendar = page.getByRole('tabpanel', { name: 'Kalender' });
    await calendar.getByRole('button', { name: 'Neste måned' }).click();
    const agenda = calendar.getByRole('region', { name: 'Perioder denne måneden' });
    await expect(agenda.getByRole('listitem').filter({ hasText: 'Unntak: Er mor syk' })).toContainText('Låst');
  });

  test('Gjentatte klikk på samme dag endrer verken perioder eller kvote', async ({ page }) => {
    await completeWizard(page, { rights: 'both' });
    const calendar = page.getByRole('tabpanel', { name: 'Kalender' });
    const summary = calendar.getByRole('listitem').filter({ hasText: /^Mor 26 uker$/ });
    const agenda = calendar.getByRole('region', { name: 'Perioder denne måneden' });
    await expect(summary).toBeVisible();
    const before = await agenda.innerText();

    // 28. mai 2026 ligger i mors permisjon før fødsel
    const day = calendar.getByRole('gridcell', { name: /torsdag 28\. mai 2026/ });
    await expect(day).toHaveAccessibleName(/mors permisjon/);
    const panel = page.getByRole('region', { name: /Detaljer for torsdag 28\. mai 2026/ });
    for (let i = 0; i < 6; i++) await day.click();
    for (let i = 0; i < 3; i++) await day.dblclick();
    await expect(panel).toContainText('Mor');
    await panel.getByRole('button', { name: 'Lukk' }).click();

    await expect(summary).toBeVisible();
    expect(await agenda.innerText()).toBe(before);
    await expect(page.getByRole('button', { name: 'Angre', exact: true })).toHaveCount(0);
  });

  test('Dager og dialoger har norske navn uten interne koder', async ({ page }) => {
    await completeWizard(page, { rights: 'both' });
    const calendar = page.getByRole('tabpanel', { name: 'Kalender' });
    const names = await calendar
      .getByRole('gridcell')
      .evaluateAll((cells) => cells.map((c) => c.getAttribute('aria-label') ?? c.querySelector('[aria-label]')?.getAttribute('aria-label') ?? ''));
    expect(names.some((n) => n.includes('mors permisjon'))).toBe(true);
    expect(names.join(' ')).not.toMatch(/preBirth|mandatory|quota|shared|activity|ulonnet/);

    await calendar.getByRole('button', { name: 'Legg til periode' }).click();
    const modal = page.getByRole('dialog', { name: 'Ny periode' });
    await expect(modal.getByRole('button', { name: 'Close' })).toHaveCount(0);
    await modal.getByRole('button', { name: 'Lukk' }).click();
    await expect(modal).toBeHidden();
  });

  test('Listen over måneden viser gapet, og ferien som fyller det kan åpnes derfra', async ({ page }) => {
    await completeWizard(page, { rights: 'both' });
    const calendar = page.getByRole('tabpanel', { name: 'Kalender' });
    await calendar.getByRole('button', { name: /^Bhg / }).click();
    await calendar.getByRole('button', { name: 'Forrige måned' }).click();
    await expect(calendar.getByRole('heading', { name: 'juli 2027' })).toBeVisible();

    const agenda = calendar.getByRole('region', { name: 'Perioder denne måneden' });
    await expect(agenda).toContainText('Gap uten dekning');

    await calendar.getByRole('button', { name: 'Fyll gapet med ferie' }).click();
    const modal = page.getByRole('dialog', { name: 'Ny periode' });
    await modal.getByRole('button', { name: 'Legg til' }).click();
    await expect(modal).toBeHidden();

    // Ferien står i listen som en knapp med navn som sier hva som endres
    await expect(agenda).not.toContainText('Gap uten dekning');
    await agenda.getByRole('button', { name: /^Endre ferie for far,/ }).click();
    await expect(page.getByRole('dialog', { name: 'Rediger periode' })).toBeVisible();
  });

  test('Rutenettet er ett tab-stopp, og piltastene flytter mellom dagene', async ({ page }) => {
    await completeWizard(page, { rights: 'both' });
    const calendar = page.getByRole('tabpanel', { name: 'Kalender' });
    await calendar.getByRole('button', { name: /^Bhg / }).click();
    await calendar.getByRole('button', { name: 'Forrige måned' }).click();
    await expect(calendar.getByRole('heading', { name: 'juli 2027' })).toBeVisible();

    await expect(calendar.locator('[role="gridcell"][tabindex="0"]')).toHaveCount(1);

    await calendar.getByRole('gridcell', { name: /^onsdag 14\. juli 2027/ }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(calendar.getByRole('gridcell', { name: /^torsdag 15\. juli 2027/ })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(calendar.getByRole('gridcell', { name: /^torsdag 22\. juli 2027/ })).toBeFocused();
    await page.keyboard.press('Home');
    await expect(calendar.getByRole('gridcell', { name: /^mandag 19\. juli 2027/ })).toBeFocused();
    await expect(calendar.locator('[role="gridcell"][tabindex="0"]')).toHaveCount(1);
  });
});
