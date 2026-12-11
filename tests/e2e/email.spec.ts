// Spec 7: the EmailOctopus campaign file. Plain file checks, no browser.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { test, expect, only } from './helpers';

const EMAIL = fileURLToPath(new URL('../../docs/campaigns/pawproof-dealer-email.html', import.meta.url));
const read = () => readFileSync(EMAIL, 'utf8');
const deepLink = (content: string) =>
  `https://raptns.com/?pawproof=tell-me-more&utm_source=emailoctopus&utm_medium=email&utm_campaign=pawproof&utm_content=${content}`;

/** True when the HTML holds the URL with & written raw or as &amp;. */
const hasUrl = (html: string, url: string) => html.includes(url) || html.includes(url.replaceAll('&', '&amp;'));

only('desktop'); // one run is enough

test('EmailOctopus merge tags are kept exactly', () => {
  const html = read();
  for (const tag of ['{{WebVersionURL}}', '{{SenderInfo}}', '{{UnsubscribeURL}}']) expect(html, tag).toContain(tag);
});

test('no ddebonville address anywhere', () => {
  expect(read()).not.toContain('ddebonville');
});

test('hero and closing buttons use the deep link', () => {
  const html = read();
  for (const content of ['hero', 'closing']) expect(hasUrl(html, deepLink(content)), deepLink(content)).toBe(true);
});

test('"Prefer email?" mailto link to sales', () => {
  const html = read();
  expect(html).toContain('Prefer email?');
  expect(html).toContain('mailto:sales@raptns.com');
});

test('Outlook and client hardening is present', () => {
  const html = read();
  for (const s of ['v:roundrect', 'mso-line-height-rule:exactly', 'PixelsPerInch', 'format-detection', 'supported-color-schemes']) {
    expect(html, s).toContain(s);
  }
});

test('contrast label colors match the site', () => {
  const html = read().toUpperCase();
  expect(html).toContain('#6E665D');
  expect(html).toContain('#B8380A');
});

test("the owner's key copy is unchanged", () => {
  const html = read();
  for (const line of [
    'Does it cover',
    'chewing and clawing',
    'A Saturday in February, on your sales floor.',
    'Nothing to change today.',
    'We match the price you pay your current provider and lock it for 12 months.',
  ]) expect(html, line).toContain(line);
});
