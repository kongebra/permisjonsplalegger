import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { completeWizard, type Rights } from './helpers';

/**
 * Kravene til tidslinjen over kalenderen (K1-K8). Se docs/tidslinje.md.
 *
 * Planen: termin 15. juni 2026, 100 %, barnehagestart 1. august 2027.
 * Første permisjonsmåned er mai 2026 (tre uker før termin), og gapet ligger i juli 2027.
 */

// axe-core 4.x leser ikke oklch-farger og gir falske kontrastbrudd (se a11y-kalender.spec.ts)
const AXE_DISABLED_RULES = ['color-contrast'];

async function openTimeline(page: Page, rights: Rights = 'both') {
  await completeWizard(page, { rights });
  await page.goto('/planlegger/kalender');
  const timeline = page.getByRole('region', { name: 'Permisjonstidslinje' });
  await expect(timeline).toBeVisible({ timeout: 15_000 });
  return timeline;
}

function monthHeading(page: Page, name: string) {
  return page.getByRole('tabpanel', { name: 'Kalender' }).getByRole('heading', { name, exact: true });
}

test.describe('Tidslinjen over kalenderen', () => {
  test('K1 har riktig struktur: region, faser i rekkefølge og milepæler', async ({ page }) => {
    const timeline = await openTimeline(page);

    // Nøyaktig én tidslinje, med kontraktattributtene
    await expect(page.locator('[data-timeline]')).toHaveCount(1);
    await expect(timeline).toHaveAttribute('data-timeline', '');

    const phases = timeline.getByRole('list', { name: 'Faser i planen' }).getByRole('listitem');
    const texts = await phases.allTextContents();
    expect(texts[0]).toMatch(/^Mor i permisjon: /);
    expect(texts.some((t) => t.startsWith('Far i permisjon: '))).toBe(true);
    expect(texts.some((t) => /^Gap uten dekning: .*uten dekning/.test(t))).toBe(true);
    expect(texts.at(-1)).toMatch(/^Barnehagestart: 1\. august 2027/);

    for (const name of [/^Start /, /^Slutt /, /^Bhg /]) {
      await expect(timeline.getByRole('button', { name })).toBeVisible();
    }
  });

  test('K2 milepælene og månedene navigerer kalenderen', async ({ page }) => {
    const timeline = await openTimeline(page);

    await timeline.getByRole('button', { name: /^Bhg / }).click();
    await expect(monthHeading(page, 'august 2027')).toBeVisible();
    await expect(timeline).toHaveAttribute('data-active-month', '2027-08');

    await timeline.getByRole('button', { name: /^Start / }).click();
    await expect(monthHeading(page, 'mai 2026')).toBeVisible();

    // Én pekerflate per måned i planen, og hver av dem bytter måned
    const months = timeline.locator('[data-timeline-month]');
    await expect(months).toHaveCount(16);
    await timeline.locator('[data-timeline-month="2027-03"]').click();
    await expect(monthHeading(page, 'mars 2027')).toBeVisible();
    await expect(timeline.locator('[data-timeline-month="2027-03"]')).toHaveAttribute('data-active', 'true');
    await expect(timeline.locator('[data-active="true"]')).toHaveCount(1);

    // Pekerflatene er minst 24 px høye og overlapper ikke hverandre
    const boxes = await months.evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        return { left: r.left, right: r.right, top: r.top, height: r.height };
      }),
    );
    for (const box of boxes) expect(box.height).toBeGreaterThanOrEqual(24);
    for (let i = 1; i < boxes.length; i++) {
      const sameRow = Math.abs(boxes[i].top - boxes[i - 1].top) < 1;
      if (sameRow) expect(boxes[i].left).toBeGreaterThanOrEqual(boxes[i - 1].right - 0.5);
    }
  });

  test('K3 tastatur: ett stopp for måneder, piler, Home og End', async ({ page }) => {
    const timeline = await openTimeline(page);
    await timeline.getByRole('button', { name: /^Bhg / }).click();
    await expect(monthHeading(page, 'august 2027')).toBeVisible();

    const nav = timeline.locator('[data-timeline-nav]');
    await expect(nav.first()).toBeVisible();
    await nav.first().focus();
    await page.keyboard.press('ArrowLeft');
    await expect(monthHeading(page, 'juli 2027')).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(monthHeading(page, 'august 2027')).toBeVisible();
    await page.keyboard.press('Home');
    await expect(monthHeading(page, 'mai 2026')).toBeVisible();
    await page.keyboard.press('End');
    await expect(monthHeading(page, 'august 2027')).toBeVisible();

    // Ikke flere enn seks tab-stopp i hele tidslinjen
    const tabStops = await timeline.evaluate((root) => {
      const focusable = root.querySelectorAll<HTMLElement>(
        'a[href], button, input, select, textarea, [tabindex]',
      );
      return [...focusable].filter((el) => {
        if (el.hasAttribute('disabled')) return false;
        if (el.getAttribute('tabindex') === '-1') return false;
        const style = getComputedStyle(el);
        return style.visibility !== 'hidden' && style.display !== 'none' && el.getClientRects().length > 0;
      }).length;
    });
    expect(tabStops).toBeLessThanOrEqual(6);
  });

  test('K4 gapet følger planen når det fylles og angres', async ({ page }) => {
    const timeline = await openTimeline(page);
    const phases = timeline.getByRole('list', { name: 'Faser i planen' });

    const before = Number(await timeline.getAttribute('data-uncovered-workdays'));
    expect(before).toBeGreaterThan(0);

    await page.getByRole('button', { name: 'Fyll gapet med ferie' }).click();
    const modal = page.getByRole('dialog', { name: 'Ny periode' });
    await modal.getByRole('button', { name: 'Legg til' }).click();
    await expect(modal).toBeHidden();

    await expect(timeline).toHaveAttribute('data-uncovered-workdays', '0');
    await expect(phases).not.toContainText('uten dekning');
    await expect(phases).toContainText('Far har ferie');
    await expect(phases).toContainText('dekker gapet');

    await page.getByRole('button', { name: 'Angre endringen' }).click();
    await expect(timeline).toHaveAttribute('data-uncovered-workdays', String(before));
  });

  test('K5 ingen axe-brudd på mobil og desktop', async ({ page }) => {
    const timeline = await openTimeline(page);
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(timeline).toBeVisible();
      const results = await new AxeBuilder({ page })
        .include('[data-timeline]')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .disableRules(AXE_DISABLED_RULES)
        .analyze();
      expect(results.violations, `bredde ${width}`).toEqual([]);
    }
  });

  test('K6 får plass på 320 px uten vannrett scrolling', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    const timeline = await openTimeline(page);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    const box = await timeline.boundingBox();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(320);
  });

  test('K7 redusert bevegelse: ingen animasjoner i gang', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const timeline = await openTimeline(page);
    await timeline.getByRole('button', { name: /^Bhg / }).click();
    const running = await timeline.evaluate(
      (root) =>
        root
          .getAnimations({ subtree: true })
          .filter((a) => a.playState === 'running' && Number(a.effect?.getTiming().duration ?? 0) > 1).length,
    );
    expect(running).toBe(0);
  });

  for (const rights of ['mother-only', 'father-only'] as const) {
    test(`K8 fungerer når ${rights === 'mother-only' ? 'bare mor' : 'bare far'} har rett`, async ({ page }) => {
      const timeline = await openTimeline(page, rights);
      const texts = await timeline
        .getByRole('list', { name: 'Faser i planen' })
        .getByRole('listitem')
        .allTextContents();
      const other = rights === 'mother-only' ? /^Far / : /^Mor /;
      expect(texts.some((t) => other.test(t))).toBe(false);
      expect(texts.at(-1)).toMatch(/^Barnehagestart: /);
      await expect(timeline.getByRole('button', { name: /^Bhg / })).toBeVisible();
      const results = await new AxeBuilder({ page })
        .include('[data-timeline]')
        .withTags(['wcag2a', 'wcag2aa'])
        .disableRules(AXE_DISABLED_RULES)
        .analyze();
      expect(results.violations).toEqual([]);
    });
  }
});
