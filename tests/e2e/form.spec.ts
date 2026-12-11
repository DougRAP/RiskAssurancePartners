// Spec 4.2 and 5.5 to 5.7: the lead form inside the drawer.
import {
  test, expect, ui, openDrawer, openForm, fillLead, trackPosts, failPosts, expectNoPost, MSG,
} from './helpers';

const NAMES = { first_name: 'Jane', last_name: 'Dealer' };

test.describe('view switch', () => {
  test('"Tell me more" shows the form and focuses first name', async ({ page }) => {
    const u = await openForm(page);
    await expect(u.ad).toBeHidden();
    await expect(u.field('first_name')).toBeFocused();
  });

  test('the closing "Tell me more" also opens the form', async ({ page }) => {
    const u = await openDrawer(page);
    const buttons = u.ad.locator('a.pp-btn[data-pp-view="form"]');
    await expect(buttons).toHaveCount(2);
    await buttons.last().click();
    await expect(u.formView).toBeVisible();
    await expect(u.ad).toBeHidden();
  });

  test('"Back to the ad" returns to the ad and focuses its title', async ({ page }) => {
    const u = await openForm(page);
    await u.formView.locator('[data-pp-view="ad"]').click();
    await expect(u.ad).toBeVisible();
    await expect(u.formView).toBeHidden();
    await expect(u.title).toBeFocused();
  });
});

test('form copy: button, hint and privacy line', async ({ page }) => {
  const u = await openForm(page);
  await expect(u.submit).toBeVisible();
  await expect(u.formView.getByText(MSG.hint, { exact: true })).toBeVisible();
  await expect(u.formView.getByText(MSG.privacy, { exact: true })).toBeVisible();
});

test.describe('validation', () => {
  test('empty names send nothing', async ({ page }) => {
    const posts = trackPosts(page);
    const u = await openForm(page);
    await fillLead(page, { email: 'jane@example.com' });
    await u.submit.click();
    await expectNoPost(page, posts);
  });

  test('no phone and no email sends nothing and says why', async ({ page }) => {
    const posts = trackPosts(page);
    const u = await openForm(page);
    await fillLead(page, NAMES);
    await u.submit.click();
    await expectNoPost(page, posts);
    expect(await u.field('email').evaluate((el: HTMLInputElement) => el.validationMessage)).toBe(MSG.reach);
  });

  test('a 5 digit phone sends nothing', async ({ page }) => {
    const posts = trackPosts(page);
    const u = await openForm(page);
    await fillLead(page, { ...NAMES, phone: '12345' });
    await u.submit.click();
    await expectNoPost(page, posts);
  });

  for (const contact of [{ phone: '800 555 1234' }, { email: 'jane@example.com' }]) {
    test(`${Object.keys(contact)[0]} alone is enough`, async ({ page }) => {
      const posts = trackPosts(page);
      const u = await openForm(page);
      await fillLead(page, { ...NAMES, ...contact });
      await u.submit.click();
      await expect.poll(() => posts.length).toBe(1);
    });
  }
});

test('the POST carries the contract fields', async ({ page }) => {
  const posts = trackPosts(page);
  const u = await openForm(page);
  await fillLead(page, { ...NAMES, email: 'jane@example.com', store: 'Dealer Furniture' });
  await u.submit.click();
  await expect.poll(() => posts.length).toBe(1);
  const body = posts[0];
  expect(body.get('form-name')).toBe('pawproof-lead');
  expect(body.get('first_name')).toBe('Jane');
  expect(body.get('last_name')).toBe('Dealer');
  expect(body.get('email')).toBe('jane@example.com');
  expect(body.get('source')).toBe('pawproof-ribbon');
  for (const key of ['bot-field', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'page_url']) {
    expect(body.has(key), `POST body has ${key}`).toBe(true);
  }
});

test('success thanks the dealer by first name and hides the form', async ({ page }) => {
  const u = await openForm(page);
  await fillLead(page, { ...NAMES, phone: '8005551234' });
  await u.submit.click();
  await expect(u.done).toHaveText(MSG.thanks('Jane'));
  await expect(u.done).toBeVisible();
  await expect(u.form).toBeHidden();
});

test('a failed send keeps the values and offers phone and email', async ({ page }) => {
  await failPosts(page);
  const u = await openForm(page);
  await fillLead(page, { ...NAMES, phone: '8005551234' });
  await u.submit.click();
  await expect(u.done).toHaveText(MSG.leadError);
  await expect(u.submit).toBeEnabled();
  await expect(u.field('first_name')).toHaveValue('Jane');
  await expect(u.field('phone')).toHaveValue('(800) 555-1234');
  await expect(u.form).toBeVisible();
});
