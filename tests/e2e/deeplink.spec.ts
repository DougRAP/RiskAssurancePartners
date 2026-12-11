// Spec 5.8: the email deep link opens the drawer on Home, then cleans the URL.
import { test, expect, ui, expectOpen, expectClosed } from './helpers';

const UTM = { utm_source: 'emailoctopus', utm_medium: 'email', utm_campaign: 'pawproof', utm_content: 'hero' };
const query = (pawproof: string) => '?' + new URLSearchParams({ pawproof, ...UTM }).toString();

for (const path of ['/index.html', '/']) {
  test.describe(`deep link on ${path}`, () => {
    test('tell-me-more opens the form, fills the hidden fields, cleans the URL', async ({ page, baseURL }) => {
      await page.goto(path + query('tell-me-more'));
      const u = ui(page);
      await expectOpen(u.drawer);
      await expect(u.formView).toBeVisible();
      await expect(u.ad).toBeHidden();
      await expect(u.field('first_name')).toBeFocused();
      await expect(page).toHaveURL(baseURL + path);

      for (const [name, value] of Object.entries(UTM)) await expect(u.field(name)).toHaveValue(value);
      await expect(u.field('source')).toHaveValue('pawproof-email');
      await expect(u.field('page_url')).toHaveValue(/pawproof=tell-me-more/);
    });

    test('a reload after the deep link does not reopen the drawer', async ({ page }) => {
      await page.goto(path + query('tell-me-more'));
      await expectOpen(ui(page).drawer);
      await expect(page).not.toHaveURL(/pawproof=/);
      await page.reload();
      await expect(page).not.toHaveURL(/pawproof=/);
      await expect(ui(page).tab).toHaveAttribute('role', 'button'); // pawproof.js has run
      await page.waitForTimeout(500);
      await expectClosed(ui(page).drawer);
    });

    test('open shows the ad view', async ({ page, baseURL }) => {
      await page.goto(path + '?pawproof=open');
      const u = ui(page);
      await expectOpen(u.drawer);
      await expect(u.ad).toBeVisible();
      await expect(u.formView).toBeHidden();
      await expect(u.title).toBeFocused();
      await expect(page).toHaveURL(baseURL + path);
    });
  });
}

test('without a pawproof query the drawer stays closed', async ({ page }) => {
  await page.goto('/index.html?utm_source=emailoctopus');
  await expect(ui(page).tab).toHaveAttribute('role', 'button'); // pawproof.js has run
  await page.waitForTimeout(500);
  await expect(ui(page).tab).toBeVisible();
  await expectClosed(ui(page).drawer);
});
