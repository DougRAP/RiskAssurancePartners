// Spec 3, 4.2, 5.9 and 6: pawproof.html, pawproof-thanks.html and the ad colors.
import { test, expect, only, ui, expectOpen, LEAD_FIELDS } from './helpers';

test.describe('static HTML of pawproof.html', () => {
  only('desktop'); // no browser involved, one run is enough

  test('the Netlify form and every contract field are in the source', async ({ request }) => {
    const res = await request.get('/pawproof.html');
    expect(res.ok()).toBe(true);
    const html = await res.text();

    const formTag = html.match(/<form\b[^>]*>/g)?.find((tag) => /name="pawproof-lead"/.test(tag)) ?? '';
    expect(formTag, 'form name="pawproof-lead"').not.toBe('');
    for (const attr of ['id="pp-form"', 'method="POST"', 'data-netlify="true"', 'netlify-honeypot="bot-field"', 'action="/pawproof-thanks.html"']) {
      expect(formTag, attr).toContain(attr);
    }
    for (const name of LEAD_FIELDS) expect(html, `field ${name}`).toContain(`name="${name}"`);
    expect(html).toMatch(/<input\b[^>]*name="form-name"[^>]*value="pawproof-lead"|<input\b[^>]*value="pawproof-lead"[^>]*name="form-name"/);
    expect(html).toMatch(/<input\b[^>]*name="source"[^>]*value="pawproof-page"|<input\b[^>]*value="pawproof-page"[^>]*name="source"/);
  });
});

test.describe('pawproof.html without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('shows the ad and the form', async ({ page }) => {
    await page.goto('/pawproof.html');
    const u = ui(page);
    await expect(u.ad).toBeVisible();
    await expect(u.ad).toContainText('Does it cover');
    await expect(u.form).toBeVisible();
    await expect(u.field('first_name')).toBeVisible();
    await expect(page).toHaveURL(/\/pawproof\.html$/);
  });

  test('ad labels use the contrast colors', async ({ page }) => {
    await page.goto('/pawproof.html');
    const ad = ui(page).ad;
    await expect(ad.getByText(/^\s*with the plan you sell now\s*$/i)).toHaveCSS('color', 'rgb(110, 102, 93)');
    await expect(ad.getByText(/^\s*picture this\s*$/i)).toHaveCSS('color', 'rgb(184, 56, 10)');
  });
});

test('pawproof.html with JavaScript lands on Home with the drawer open on the ad', async ({ page, baseURL }) => {
  await page.goto('/pawproof.html');
  await expect(page).toHaveURL(baseURL + '/index.html');
  const u = ui(page);
  await expectOpen(u.drawer);
  await expect(u.ad).toBeVisible();
  await expect(u.formView).toBeHidden();
});

test('pawproof-thanks.html loads and links back to Home', async ({ page }) => {
  const res = await page.goto('/pawproof-thanks.html');
  expect(res?.status()).toBe(200);
  await expect(page.locator('a[href$="index.html"]').first()).toBeVisible();
});
