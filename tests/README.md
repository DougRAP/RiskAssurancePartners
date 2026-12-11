# RAPSite acceptance tests (Playwright)

Acceptance suite for the static site in `../prototype-ui`, written against the contract in
`../docs/design/PAWPROOF_SPEC.md`. It has its own `package.json`; Netlify never builds it.

## Run

```sh
cd tests
npm install
npx playwright test
```

No Playwright browser download is needed: the suite drives the installed Microsoft Edge
(`channel: 'msedge'`). To use Google Chrome instead, set `PW_CHANNEL=chrome`.

Useful variants:

```sh
npx playwright test regression          # one spec file
npx playwright test --project=desktop   # one viewport
npx playwright show-report              # HTML report of the last run
```

`serve.mjs` is started automatically (or reused if already running). It serves
`../prototype-ui` on http://127.0.0.1:8124 and answers `POST /` with `200 ok`, standing in
for Netlify Forms. Google Fonts requests are stubbed in every test, so the suite runs offline.

## Projects

| Project | Viewport | Notes |
|---|---|---|
| `desktop` | 1280 x 800 | laptop first, as the owner asked |
| `phone` | 390 x 844 | touch enabled |

Tests that only make sense on one viewport skip on the other. File checks (`email.spec`,
the static half of `page.spec`) run on `desktop` only.

## Spec files (`e2e/`)

| File | Covers |
|---|---|
| `regression.spec.ts` | What exists today: contact form (submit, 5 digit phone, failed send), calculator, Programs coverage tabs, header nav on all three pages, no console errors, no ribbon on Customers. Must always be green. |
| `ribbon.spec.ts` | Spec 4.1 and 5.1: ribbon on Home and Programs, text and aria-label, link without JavaScript, button attributes with JavaScript, left edge position, 44px and 24px widths, never covering page text at 1024 and 768, below the header and under its z-index, vertical text, phone pill, hidden in print. |
| `drawer.spec.ts` | Spec 5.2 to 5.4: opens on click, Enter and Space; ad content without email-only parts; focus on `#pp-title`; `html.pp-lock`; closes with X, Escape and backdrop with focus back on the ribbon; width limits on desktop and phone. |
| `form.spec.ts` | Spec 4.2 and 5.5 to 5.7: view switch both ways, form copy, validation (names, phone or email, phone digits), POST body fields, success and error messages. |
| `deeplink.spec.ts` | Spec 5.8: `?pawproof=tell-me-more` and `?pawproof=open` on `/index.html` and `/`, hidden UTM fields, `source`, `page_url`, URL cleaned, no reopen after reload. |
| `page.spec.ts` | Spec 3, 4.2, 5.9 and 6: `pawproof.html` source (Netlify form and every field), works without JavaScript, redirects to Home with JavaScript, `pawproof-thanks.html`, the two contrast colors. |
| `a11y.spec.ts` | Spec 8: axe scan with no serious or critical violations for the drawer (ad and form views, scoped to `#pp-drawer`) and for `pawproof.html` served without scripts. |
| `email.spec.ts` | Spec 7: `docs/campaigns/pawproof-dealer-email.html` merge tags, no old address, deep links, mailto fallback, Outlook hardening, contrast colors, owner copy. |
| `robustness.spec.ts` | Review fixes: no redirect loop when the drawer content cannot be fetched, ribbon stays a link without `<dialog>`, `pawproof.html` with any query opens the drawer, deep link only on Home, `source` attribution, focus on First name and on the thanks message, 12px chip. |
| `phone.spec.ts` | Owner request: the PawProof phone takes digits only, exactly 10, formats as `(000) 000-0000` while typing (letters ignored, backspace, paste with `+1`), rejects fewer than 10 digits, sends the formatted number. |

Shared helpers (opening the drawer, filling the lead form, capturing POST bodies, forcing a
failed send) live in `e2e/helpers.ts`.

## Notes

- The drawer scans are scoped to `#pp-drawer` because Home has a pre-existing serious
  color-contrast issue outside PawProof (the calculator's `.note` text, 4.35:1).
- axe cannot run with `javaScriptEnabled: false`, so the no-JavaScript scan of
  `pawproof.html` serves the page with its `<script>` tags removed instead.
