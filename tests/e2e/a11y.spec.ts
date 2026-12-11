// Spec 8: axe scans of the new PawProof surfaces. Fails only on serious or critical issues.
// Drawer scans are scoped to #pp-drawer: Home already has a pre-existing serious
// color-contrast issue (the calculator's .note text, 4.35:1) that is not PawProof's to fix.
import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect, openDrawer, openForm } from './helpers';

// axe is CPU heavy: run these one at a time with a longer timeout so a busy
// machine does not turn a slow scan into a false failure.
test.describe.configure({ mode: 'serial', timeout: 45_000 });

async function seriousViolations(page: Page, include?: string) {
  let axe = new AxeBuilder({ page });
  if (include) axe = axe.include(include);
  const { violations } = await axe.analyze();
  return violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => `${v.impact} ${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
}

test('drawer, ad view', async ({ page }) => {
  await openDrawer(page);
  await page.waitForTimeout(350); // let the slide-in finish so colors are final
  expect(await seriousViolations(page, '#pp-drawer')).toEqual([]);
});

test('drawer, form view', async ({ page }) => {
  await openForm(page);
  await page.waitForTimeout(350);
  expect(await seriousViolations(page, '#pp-drawer')).toEqual([]);
});

// axe needs scripting, so "without JavaScript" is reproduced by serving the page with its
// <script> tags removed (javaScriptEnabled:false makes axe fail with "Frame cannot run scripts").
test('pawproof.html as served without its scripts', async ({ page }) => {
  await page.route('**/pawproof.html', async (route) => {
    const res = await route.fetch();
    const body = (await res.text()).replace(/<script\b[\s\S]*?<\/script>/gi, '');
    await route.fulfill({ response: res, body });
  });
  const res = await page.goto('/pawproof.html');
  expect(res?.status()).toBe(200);
  await expect(page).toHaveURL(/\/pawproof\.html$/);
  expect(await seriousViolations(page)).toEqual([]);
});
