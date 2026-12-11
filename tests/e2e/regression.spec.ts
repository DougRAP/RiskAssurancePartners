// Characterization of the site as it is today. Must stay green before and after PawProof.
import type { Page } from '@playwright/test';
import { test, expect, trackPosts, failPosts, expectNoPost, trackErrors } from './helpers';

const PAGES = ['/index.html', '/programs.html', '/customers.html'];

test.describe('contact form (Home)', () => {
  async function fillContact(page: Page, phone = '8005551234') {
    const form = page.locator('#contact-form');
    await form.locator('[name="name"]').fill('Jane Dealer');
    await form.locator('[name="company"]').fill('Dealer Furniture');
    await form.locator('[name="email"]').fill('jane@example.com');
    await form.locator('[name="phone"]').fill(phone);
    await form.locator('[name="message"]').fill('Tell me about subscriptions.');
    await form.getByRole('button', { name: /Send/ }).click();
  }

  test('valid submit posts form-name=contact and thanks the visitor', async ({ page }) => {
    const posts = trackPosts(page);
    await page.goto('/index.html');
    await fillContact(page);
    await expect(page.locator('#contact-done')).toContainText('Thank you');
    await expect(page.locator('#contact-form')).toBeHidden();
    expect(posts).toHaveLength(1);
    expect(posts[0].get('form-name')).toBe('contact');
    expect(posts[0].get('email')).toBe('jane@example.com');
  });

  test('a 5 digit phone sends nothing', async ({ page }) => {
    const posts = trackPosts(page);
    await page.goto('/index.html');
    await fillContact(page, '12345');
    await expectNoPost(page, posts);
    await expect(page.locator('#contact-done')).toBeHidden();
  });

  test('a failed send shows the fallback message', async ({ page }) => {
    await failPosts(page);
    await page.goto('/index.html');
    await fillContact(page);
    await expect(page.locator('#contact-done')).toContainText('did not send');
    await expect(page.locator('#contact-form button[type="submit"]')).toBeEnabled();
  });
});

test('calculator: moving the plans slider updates the Multi-Year total', async ({ page }) => {
  await page.goto('/index.html');
  const my = page.locator('#c-my');
  await expect(my).toHaveText('$22,500'); // 100 plans x $225
  await page.locator('#c-plans').focus();
  await page.keyboard.press('ArrowRight'); // step 25 -> 125 plans
  await expect(my).toHaveText('$28,125');
});

test('programs: clicking a coverage tab shows its panel', async ({ page }) => {
  await page.goto('/programs.html');
  const beds = page.locator('#cov-t-beds');
  await beds.click();
  await expect(beds).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#cov-p-beds')).toBeVisible();
  await expect(page.locator('#cov-p-furniture')).toBeHidden();
});

const NAV = [
  ['Home', 'index.html'],
  ['Programs', 'programs.html'],
  ['Customers', 'customers.html'],
  ['Training', 'https://raptns2trainingsite.com'],
  ['Dealer Login', 'https://portal.furniturerx.net/#/dashboard'],
];

for (const path of PAGES) {
  test(`header nav links on ${path}`, async ({ page }) => {
    await page.goto(path);
    const links = page.locator('header nav[aria-label="Primary"] a');
    await expect(links).toHaveText(NAV.map(([text]) => text));
    for (const [i, [, href]] of NAV.entries()) await expect(links.nth(i)).toHaveAttribute('href', href);
  });

  test(`no console errors on ${path}`, async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(path, { waitUntil: 'networkidle' });
    expect(errors).toEqual([]);
  });
}

test('customers page has no PawProof ribbon', async ({ page }) => {
  await page.goto('/customers.html');
  await expect(page.locator('#pp-tab')).toHaveCount(0);
});
