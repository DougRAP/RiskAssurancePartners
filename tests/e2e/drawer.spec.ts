// Spec 5.2 to 5.4: opening, contents, closing and size of the PawProof drawer.
import type { Page } from '@playwright/test';
import { test, expect, only, ui, openDrawer, expectOpen, expectClosed, box } from './helpers';

const htmlLock = (page: Page) => page.locator('html');

test('ribbon click opens the drawer on the ad', async ({ page }) => {
  const u = await openDrawer(page);
  await expect(u.tab).toHaveAttribute('aria-expanded', 'true');
  await expect(u.drawer.locator('#pp-ad')).toHaveCount(1);
  await expect(u.ad).toContainText('Does it cover');
  await expect(u.ad).toContainText('YES.');
  await expect(u.title).toBeFocused();
});

test('the drawer holds no email-only parts', async ({ page }) => {
  const { drawer } = await openDrawer(page);
  for (const text of ['View in browser', '{{', 'Unsubscribe']) await expect(drawer).not.toContainText(text);
});

test('the page behind is locked while open', async ({ page }) => {
  await openDrawer(page);
  await expect(htmlLock(page)).toHaveClass(/(^|\s)pp-lock(\s|$)/);
  const overflow = await page.evaluate(() =>
    [document.documentElement, document.body].map((el) => getComputedStyle(el).overflowY));
  expect(overflow.some((v) => v === 'hidden' || v === 'clip')).toBe(true);
});

const CLOSERS: Record<string, (page: Page) => Promise<void>> = {
  'the X': (page) => ui(page).close.click(),
  'Escape': (page) => page.keyboard.press('Escape'),
};

for (const [how, close] of Object.entries(CLOSERS)) {
  test(`closes with ${how} and restores focus and scroll`, async ({ page }) => {
    await openDrawer(page);
    await close(page);
    await expectClosedState(page);
  });
}

test.describe('backdrop', () => {
  only('desktop'); // on phones the drawer covers the full width, so there is no backdrop to click

  test('a click on the backdrop closes it', async ({ page }) => {
    await openDrawer(page);
    const vp = page.viewportSize()!;
    await page.mouse.click(vp.width - 20, vp.height / 2);
    await expectClosedState(page);
  });
});

async function expectClosedState(page: Page) {
  const u = ui(page);
  await expectClosed(u.drawer);
  await expect(u.tab).toBeFocused();
  await expect(u.tab).toHaveAttribute('aria-expanded', 'false');
  await expect(htmlLock(page)).not.toHaveClass(/(^|\s)pp-lock(\s|$)/);
}

for (const key of ['Enter', 'Space']) {
  test(`${key} on the focused ribbon opens it`, async ({ page }) => {
    await page.goto('/index.html');
    const u = ui(page);
    await u.tab.focus();
    await page.keyboard.press(key);
    await expectOpen(u.drawer);
    await expect(u.ad).toBeVisible();
    await expect(page).toHaveURL(/\/index\.html$/); // stayed on Home, did not follow the link
  });
}

test.describe('size, desktop', () => {
  only('desktop');

  test('at most 680px wide at 1280', async ({ page }) => {
    const { drawer } = await openDrawer(page);
    await expect.poll(async () => (await box(drawer)).x).toBeCloseTo(0, 0); // slide-in finished
    expect((await box(drawer)).width).toBeLessThanOrEqual(680);
  });
});

test.describe('size, phone', () => {
  only('phone');

  test('spans the full viewport width', async ({ page }) => {
    const { drawer } = await openDrawer(page);
    const vw = page.viewportSize()!.width;
    await expect.poll(async () => (await box(drawer)).x).toBeCloseTo(0, 0);
    expect(Math.abs((await box(drawer)).width - vw)).toBeLessThanOrEqual(1);
  });
});
