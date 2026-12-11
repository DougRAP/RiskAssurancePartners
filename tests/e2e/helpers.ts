// Shared fixtures and helpers for the RAPSite acceptance suite.
import { test as base, expect, type Locator, type Page } from '@playwright/test';

export { expect };

/** Every page gets Google Fonts stubbed, so runs are offline-safe and fast.
 *  Tests that never ask for `page` (file checks) never start a browser. */
export const test = base.extend({
  page: async ({ page }, use) => {
    await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) =>
      route.fulfill({ status: 200, contentType: 'text/css', body: '' }));
    await use(page);
  },
});

/* ---------- Projects ---------- */

/** Call at file or describe scope to run those tests on one project only. */
export function only(project: 'desktop' | 'phone') {
  test.beforeEach(({}, info) => test.skip(info.project.name !== project, `${project} only`));
}

/* ---------- Contract strings ---------- */

export const RIBBON_LABEL = 'New: PawProof coverage. Opens dealer ad panel';
export const LEAD_FIELDS = [
  'form-name', 'bot-field', 'first_name', 'last_name', 'email', 'phone', 'store', 'website',
  'message', 'source', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'page_url',
];
export const MSG = {
  reach: 'Please add a phone number or an email so we can reach you.',
  thanks: (name: string) => `Thanks, ${name}. Our sales team will be in touch shortly.`,
  leadError: "This didn't send. Please call 1.800.732.5856 or email sales@raptns.com.",
  hint: 'Phone or email: one is enough.',
  privacy: 'We use this only to reply about PawProof.',
};

/* ---------- Locators ---------- */

export const ui = (page: Page) => ({
  tab: page.locator('#pp-tab'),
  drawer: page.locator('dialog#pp-drawer'),
  close: page.locator('#pp-drawer [data-pp-close]'),
  title: page.locator('#pp-title'),
  ad: page.locator('#pp-ad'),
  formView: page.locator('#pp-form-view'),
  form: page.locator('#pp-form'),
  done: page.locator('#pp-form-done'),
  field: (name: string) => page.locator(`#pp-form [name="${name}"]`),
  submit: page.locator('#pp-form').getByRole('button', { name: /^Send to sales\b/ }),
});

/* ---------- Drawer ---------- */

export const expectOpen = (drawer: Locator) => expect(drawer).toHaveAttribute('open', '');
export const expectClosed = (drawer: Locator) => expect(drawer).not.toHaveAttribute('open');

/** Go to a page, click the ribbon, and wait for the ad view. */
export async function openDrawer(page: Page, path = '/index.html') {
  const u = ui(page);
  await page.goto(path);
  await u.tab.click();
  await expectOpen(u.drawer);
  await expect(u.ad).toBeVisible();
  return u;
}

/** Open the drawer and switch to the form view via the first "Tell me more". */
export async function openForm(page: Page, path = '/index.html') {
  const u = await openDrawer(page, path);
  await u.ad.locator('[data-pp-view="form"]').first().click();
  await expect(u.formView).toBeVisible();
  return u;
}

/** Fill the PawProof lead form. Only the keys given are touched. */
export async function fillLead(page: Page, values: Record<string, string>) {
  const u = ui(page);
  for (const [name, value] of Object.entries(values)) await u.field(name).fill(value);
}

/* ---------- Network ---------- */

const isFormPost = (url: string, method: string) => method === 'POST' && new URL(url).pathname === '/';

/** Record every form POST to "/" as parsed URLSearchParams. */
export function trackPosts(page: Page) {
  const posts: URLSearchParams[] = [];
  page.on('request', (req) => {
    if (isFormPost(req.url(), req.method())) posts.push(new URLSearchParams(req.postData() || ''));
  });
  return posts;
}

/** Make every form POST to "/" answer 500, as if Netlify were down. */
export async function failPosts(page: Page) {
  await page.route((url) => url.pathname === '/', (route) =>
    route.request().method() === 'POST'
      ? route.fulfill({ status: 500, body: 'error' })
      : route.fallback());
}

/** Give a would-be submit a moment to fire, then assert nothing was sent. */
export async function expectNoPost(page: Page, posts: URLSearchParams[]) {
  await page.waitForTimeout(300);
  expect(posts).toHaveLength(0);
}

/** Collect console errors and uncaught page errors. */
export function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

/* ---------- Geometry and style ---------- */

export async function box(locator: Locator) {
  const b = await locator.boundingBox();
  if (!b) throw new Error('element has no bounding box (not rendered)');
  return b;
}

export const css = (locator: Locator, prop: string) =>
  locator.evaluate((el, p) => getComputedStyle(el).getPropertyValue(p), prop);
