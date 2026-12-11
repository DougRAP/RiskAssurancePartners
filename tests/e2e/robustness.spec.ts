// Review fixes (2026-12-11): failure paths, scope of the deep link, focus and type floor.
import { test, expect, ui, expectOpen, expectClosed, openForm, fillLead } from './helpers';

test.describe('fetch failure falls back to the static page once', () => {
  test('no redirect loop when the drawer content cannot be fetched', async ({ page }) => {
    await page.route('**/pawproof.html', (route) =>
      route.request().resourceType() === 'fetch' ? route.abort() : route.continue());
    const navigations: string[] = [];
    page.on('framenavigated', (f) => { if (f === page.mainFrame()) navigations.push(f.url()); });
    await page.goto('/index.html');
    await ui(page).tab.click();
    await expect(page).toHaveURL(/\/pawproof\.html#static$/);
    await page.waitForTimeout(1500);
    await expect(page).toHaveURL(/\/pawproof\.html#static$/);
    expect(navigations.filter((u) => /index\.html/.test(u)).length).toBe(1);
    await expect(page.locator('#pp-form')).toBeVisible();
  });

  test('without <dialog> support the ribbon opens the static page and stays there', async ({ page }) => {
    await page.addInitScript(() => { delete (window as any).HTMLDialogElement; });
    await page.goto('/index.html');
    await ui(page).tab.click();
    await expect(page).toHaveURL(/\/pawproof\.html$/);
    await page.waitForTimeout(1000);
    await expect(page).toHaveURL(/\/pawproof\.html$/);
    await expect(page.locator('#pp-ad')).toBeVisible();
  });
});

test.describe('deep link scope', () => {
  test('pawproof.html with an unrelated query still opens the drawer on Home', async ({ page }) => {
    await page.goto('/pawproof.html?utm_source=linkedin');
    await expect(page).toHaveURL(/\/index\.html$/);
    await expectOpen(ui(page).drawer);
    await expect(ui(page).ad).toBeVisible();
  });

  test('the deep link only acts on Home', async ({ page }) => {
    await page.goto('/programs.html?pawproof=open');
    await expect(ui(page).tab).toHaveAttribute('role', 'button');
    await page.waitForTimeout(500);
    await expectClosed(ui(page).drawer);
  });

  test('?pawproof=open is attributed to the ribbon, tell-me-more to the email', async ({ page }) => {
    await page.goto('/index.html?pawproof=open&utm_source=emailoctopus');
    await expectOpen(ui(page).drawer);
    await expect(ui(page).field('source')).toHaveValue('pawproof-ribbon');
  });
});

test.describe('form focus', () => {
  test('an empty submit points at First name first', async ({ page }) => {
    const u = await openForm(page);
    await u.submit.click();
    await expect(u.field('first_name')).toBeFocused();
  });

  test('after a successful send, focus moves to the thanks message', async ({ page }) => {
    const u = await openForm(page);
    await fillLead(page, { first_name: 'Jane', last_name: 'Smith', email: 'jane@store.com' });
    await u.submit.click();
    await expect(u.done).toBeVisible();
    await expect(u.done).toBeFocused();
  });
});

test('the New chip respects the 12px type floor', async ({ page }) => {
  await page.goto('/index.html');
  const size = await page.locator('.pp-tab__new').evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  expect(size).toBeGreaterThanOrEqual(12);
});
