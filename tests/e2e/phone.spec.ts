// Owner request during the local test (2026-12-11): the PawProof phone field takes
// digits only, exactly 10, and formats itself as (000) 000-0000 while typing.
import { test, expect, openForm, fillLead } from './helpers';

const NAMES = { first_name: 'Jane', last_name: 'Smith' };
const PHONE_MSG = 'Enter a 10 digit phone number.';

test('formats as (000) 000-0000 while typing', async ({ page }) => {
  const u = await openForm(page);
  const phone = u.field('phone');
  await phone.pressSequentially('555');
  await expect(phone).toHaveValue('(555');
  await phone.pressSequentially('123');
  await expect(phone).toHaveValue('(555) 123');
  await phone.pressSequentially('4567');
  await expect(phone).toHaveValue('(555) 123-4567');
});

test('ignores letters and symbols', async ({ page }) => {
  const u = await openForm(page);
  await u.field('phone').pressSequentially('5a5-5.1x2 3+4567');
  await expect(u.field('phone')).toHaveValue('(555) 123-4567');
});

test('stops at 10 digits', async ({ page }) => {
  const u = await openForm(page);
  await u.field('phone').pressSequentially('555123456789');
  await expect(u.field('phone')).toHaveValue('(555) 123-4567');
});

test('backspace removes digits through the formatting', async ({ page }) => {
  const u = await openForm(page);
  const phone = u.field('phone');
  await phone.pressSequentially('5551234');
  await expect(phone).toHaveValue('(555) 123-4');
  for (let i = 0; i < 2; i++) await phone.press('Backspace');
  await expect(phone).toHaveValue('(555) 12');
  for (let i = 0; i < 3; i++) await phone.press('Backspace');
  await expect(phone).toHaveValue('(55');
});

test('a pasted number is formatted too', async ({ page }) => {
  const u = await openForm(page);
  await u.field('phone').fill('+1 (800) 555-1234');
  await expect(u.field('phone')).toHaveValue('(800) 555-1234');
  await u.field('phone').fill('800.555.1234');
  await expect(u.field('phone')).toHaveValue('(800) 555-1234');
});

test('fewer than 10 digits is rejected with a clear message', async ({ page }) => {
  const u = await openForm(page);
  let posted = false;
  page.on('request', (r) => { if (r.method() === 'POST') posted = true; });
  await fillLead(page, { ...NAMES, phone: '555123456' });
  await u.submit.click();
  await expect(u.field('phone')).toHaveJSProperty('validationMessage', PHONE_MSG);
  expect(posted).toBe(false);
});

test('a complete number is sent formatted', async ({ page }) => {
  const u = await openForm(page);
  await fillLead(page, NAMES);
  await u.field('phone').pressSequentially('8005551234');
  const req = page.waitForRequest((r) => r.method() === 'POST');
  await u.submit.click();
  const body = new URLSearchParams((await req).postData() || '');
  expect(body.get('phone')).toBe('(800) 555-1234');
});

test('the field hints the format and opens the number keypad', async ({ page }) => {
  const u = await openForm(page);
  await expect(u.field('phone')).toHaveAttribute('placeholder', '(000) 000-0000');
  await expect(u.field('phone')).toHaveAttribute('inputmode', 'numeric');
});
