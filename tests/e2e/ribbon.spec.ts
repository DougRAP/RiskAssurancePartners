// Spec 4.1 and 5.1: the PawProof ribbon on Home and Programs.
import { test, expect, only, ui, box, css, RIBBON_LABEL } from './helpers';

const RIBBON_PAGES = ['/index.html', '/programs.html'];

for (const path of RIBBON_PAGES) {
  test.describe(`ribbon on ${path}`, () => {
    test('exists with the contract text and accessible name', async ({ page }) => {
      await page.goto(path);
      const { tab } = ui(page);
      await expect(tab).toHaveCount(1);
      await expect(tab).toContainText('New');
      await expect(tab).toContainText('PawProof coverage');
      await expect(tab).toHaveAttribute('aria-label', RIBBON_LABEL);
    });

    test('with JavaScript it is a dialog button', async ({ page }) => {
      await page.goto(path);
      const { tab } = ui(page);
      await expect(tab).toHaveAttribute('role', 'button');
      await expect(tab).toHaveAttribute('aria-haspopup', 'dialog');
      await expect(tab).toHaveAttribute('aria-controls', 'pp-drawer');
      await expect(tab).toHaveAttribute('aria-expanded', 'false');
    });

    test('is hidden in print', async ({ page }) => {
      await page.goto(path);
      const { tab } = ui(page);
      await expect(tab).toBeVisible(); // guard: toBeHidden alone passes when the ribbon is missing
      await page.emulateMedia({ media: 'print' });
      await expect(tab).toBeHidden();
    });
  });
}

test.describe('ribbon without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  for (const path of RIBBON_PAGES) {
    test(`is a plain link to pawproof.html on ${path}`, async ({ page }) => {
      await page.goto(path);
      const link = page.getByRole('link', { name: RIBBON_LABEL, exact: true });
      await expect(link).toHaveAttribute('href', 'pawproof.html');
      await expect(link).toHaveAttribute('id', 'pp-tab');
      await expect(link).not.toHaveAttribute('role', 'button');
    });
  }
});

test.describe('ribbon layout, desktop', () => {
  only('desktop');

  test('fixed at the left edge, 44px wide at 1280', async ({ page }) => {
    await page.goto('/index.html');
    const { tab } = ui(page);
    await expect(tab).toHaveCSS('position', 'fixed');
    const b = await box(tab);
    expect(b.x).toBe(0);
    expect(Math.abs(b.width - 44)).toBeLessThanOrEqual(1);
  });

  test('24px wide at 1024', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto('/index.html');
    const b = await box(ui(page).tab);
    expect(b.x).toBe(0);
    expect(Math.abs(b.width - 24)).toBeLessThanOrEqual(1);
  });

  for (const width of [1024, 768]) {
    test(`does not cover page text at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      for (const path of ['/index.html', '/programs.html']) {
        await page.goto(path);
        const tab = await box(ui(page).tab);
        const text = await box(page.locator('.sec--hero .wrap').first());
        const contentLeft = text.x + (await page.locator('.sec--hero .wrap').first()
          .evaluate((el) => parseFloat(getComputedStyle(el).paddingLeft)));
        expect(tab.x + tab.width, path).toBeLessThan(contentLeft);
      }
    });
  }

  test('stays still on scroll and under the header', async ({ page }) => {
    await page.goto('/index.html');
    const { tab } = ui(page);
    const header = page.locator('header.hdr');
    const h = await box(header);
    const before = await box(tab);
    expect(before.y).toBeGreaterThanOrEqual(h.y + h.height);

    const tabZ = Number(await css(tab, 'z-index'));
    const headerZ = Number(await css(header, 'z-index'));
    expect(tabZ).toBeLessThan(headerZ);

    await page.mouse.wheel(0, 1200);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
    expect((await box(tab)).y).toBeCloseTo(before.y, 0);
  });

  test('text runs vertically (writing-mode vertical-rl)', async ({ page }) => {
    await page.goto('/index.html');
    const { tab } = ui(page);
    const modes = [await css(tab, 'writing-mode'), await css(tab.locator('.pp-tab__txt'), 'writing-mode')];
    expect(modes).toContain('vertical-rl');
  });
});

test.describe('ribbon layout, phone', () => {
  only('phone');

  test('horizontal pill near the bottom left, inside the viewport', async ({ page }) => {
    await page.goto('/index.html');
    const vp = page.viewportSize()!;
    const b = await box(ui(page).tab);
    expect(b.width).toBeGreaterThan(b.height);
    expect(b.height).toBeGreaterThanOrEqual(44);
    expect(b.x).toBeGreaterThanOrEqual(0);
    expect(b.x).toBeLessThan(40);
    expect(b.y).toBeGreaterThanOrEqual(0);
    expect(b.x + b.width).toBeLessThanOrEqual(vp.width);
    expect(b.y + b.height).toBeLessThanOrEqual(vp.height);
    expect(b.y + b.height).toBeGreaterThan(vp.height - 120);
  });
});
