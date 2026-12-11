# PawProof: ribbon, drawer, lead form and campaign email

**Status:** approved for build, 2026-12-11 (Adrian, on the owner's behalf; the owner left the wording to us).
**Source:** owner call of 2026-12-11 (recording `DougSiteAddingAd.m4a`), the owner's ad `pawproof-dealer-email (1).html`, and the analysis published at https://claude.ai/artifact/Q7w26PW22enZjbzjcp2br5.
**Scope rule:** build exactly what this file says. Do not restyle anything else on the site. Do not rewrite the owner's ad copy.

## 1. What the owner asked for (call timestamps)

1. Send the ad as an EmailOctopus campaign to dealers (00:34, 01:25, 06:46).
2. Put the same ad on raptns.com (00:00, 01:40, 08:46).
3. A narrow ribbon on the left edge that does not disturb the layout (02:50, 03:01, 03:55, 04:34).
4. Clicking it slides a panel out from the left, over the page (02:36 to 03:19, 04:17).
5. The panel shows the whole ad as it is, with its own scroll and an X to close (02:14, 03:21, 04:56, 05:12).
6. "Tell me more" opens a form that goes to sales, not an email window (05:12, 05:46, 06:29).
7. Form: first and last name required, phone or email (one is enough), store and website optional, an open text box (06:04 to 06:25).
8. Same "Tell me more" behavior in the email and on the site (relayed by Adrian).
9. Laptop first (09:17 to 09:33); phones must not break.

## 2. Decisions (2026-12-11)

| Topic | Decision |
|---|---|
| Ribbon text | `New: PawProof coverage`. "New" is a yellow chip; the colon is visually hidden. Reads bottom to top (option A). "PawProof" is never uppercased. |
| Ribbon pages | Home and Programs. Not Customers. |
| Opening | Click only. Opens by itself only from the email deep link. No peek, no looping animation. |
| Ad on the site | Owner copy unchanged. Two label colors fixed for contrast. Email-only parts removed. |
| Leads | Netlify form `pawproof-lead`. Notification goes to salesteam@raptns.com (set in the Netlify UI after deploy). |
| One form, two doors | Site: the drawer switches to the form. Email: the button opens `https://raptns.com/?pawproof=tell-me-more&utm_...`, which opens the drawer on the form. |
| Ribbon label lifecycle | On 2027-02-09 the label becomes `PawProof coverage` (drop "New:"). |

## 3. Files

| File | Role |
|---|---|
| `prototype-ui/pawproof.html` | The one site copy of the ad (`#pp-ad`) and the lead form (`#pp-form-view`), inside `#pp-content`. Static, so Netlify detects the form. Works as a standalone page without JavaScript. With JavaScript it redirects to Home with the drawer open. |
| `prototype-ui/pawproof-thanks.html` | Thank-you page for the no-JavaScript form post (`action`). |
| `prototype-ui/assets/pawproof.css` | All PawProof styles: ribbon, drawer, ad (`.pp`), form view (`.ppf`). Nothing in `site.css` changes. |
| `prototype-ui/assets/pawproof.js` | Ribbon, drawer, view switch, form validation and submit, deep link. Exits when `<dialog>` is unsupported, leaving the ribbon as a link. |
| `prototype-ui/assets/site.js` | Gains two shared helpers: `RAP.postNetlify(form)` (used by both forms) and `RAP.phoneOk(value)` (contact form). Contact form behavior stays identical. |
| `prototype-ui/index.html`, `programs.html` | Add the ribbon and the empty `<dialog>`, plus the two asset tags. Nothing else changes. |
| `docs/campaigns/pawproof-dealer-email.html` | Final email for EmailOctopus. The owner's original in `misc/` is not touched. |
| `tests/` | Playwright suite (own `package.json`; Netlify does not build it). |

The ad exists in two copies: `prototype-ui/pawproof.html` (site) and `docs/campaigns/pawproof-dealer-email.html` (email). Each file carries a comment naming the other. A copy change means updating both.

## 4. Markup contract

### 4.1 Ribbon and drawer (index.html and programs.html, right after `</header>`)

```html
<a class="pp-tab" id="pp-tab" href="pawproof.html" aria-label="New: PawProof coverage. Opens dealer ad panel">
  <span class="pp-tab__mark" aria-hidden="true">///</span>
  <span class="pp-tab__txt"><span class="pp-tab__new">New<span class="sr">:</span></span> PawProof coverage</span>
</a>
<dialog class="pp-drawer" id="pp-drawer" aria-label="PawProof">
  <div class="pp-drawer__bar">
    <p class="pp-drawer__h">Risk Assurance Partners</p>
    <button class="pp-drawer__x" type="button" data-pp-close aria-label="Close PawProof">&times;</button>
  </div>
  <div class="pp-drawer__body" id="pp-body"></div>
</dialog>
```

Assets: `<link rel="stylesheet" href="assets/pawproof.css">` after `site.css`; `<script src="assets/pawproof.js"></script>` after `site.js`.

Without JavaScript the ribbon is a plain link to `pawproof.html`. With JavaScript it becomes a button: `role="button"`, `aria-haspopup="dialog"`, `aria-controls="pp-drawer"`, `aria-expanded` kept in sync, Space and Enter open it.

### 4.2 `pawproof.html` content

```text
#pp-content
  section.pp#pp-ad            ad, heading h2#pp-title (tabindex=-1) is the hero question
    a.pp-btn[data-pp-view="form"][href="#pp-form-view"]   "Tell me more →"  (two: hero and closing)
  section.ppf#pp-form-view    form view
    a[data-pp-view="ad"][href="#pp-ad"]   "Back to the ad"
    .ppf__band                            dark band "/// TELL ME MORE ABOUT PAWPROOF" (as in the published mock)
    h2#pp-form-title (tabindex=-1)        "Tell me more about PawProof"
    form#pp-form name="pawproof-lead" method="POST" action="/pawproof-thanks.html"
         data-netlify="true" netlify-honeypot="bot-field"
    p#pp-form-done (hidden, tabindex=-1, aria-live="polite")
```

On the standalone page only, a slim dark bar above `#pp-content` links "Risk Assurance Partners" back to `index.html`, so a visitor without JavaScript can return to the site. It is not moved into the drawer.

Form fields (all inside `#pp-form`):

| name | type | rule | label |
|---|---|---|---|
| `form-name` | hidden | value `pawproof-lead` | |
| `bot-field` | text in `<p hidden>` | honeypot | Leave this empty |
| `first_name` | text, autocomplete given-name | required | First name |
| `last_name` | text, autocomplete family-name | required | Last name |
| `email` | email, autocomplete email, pattern `[^@\s]+@[^@\s]+\.[A-Za-z]{2,}` | phone or email | Email |
| `phone` | tel, autocomplete tel, inputmode numeric, placeholder `(000) 000-0000` | phone or email; digits only, exactly 10, formatted as `(000) 000-0000` while typing; a pasted leading `+1` is dropped | Phone |
| `store` | text, autocomplete organization | optional | Store name (optional) |
| `website` | text, autocomplete url | optional, accepts `mystore.com` | Website (optional) |
| `message` | textarea | optional | Anything you want us to know? |
| `source` | hidden | `pawproof-ribbon` or `pawproof-email`; static default `pawproof-page` | |
| `utm_source`, `utm_medium`, `utm_campaign`, `utm_content` | hidden | from the deep link | |
| `page_url` | hidden | page path and query at arrival | |

Visible hint under the pair: `Phone or email: one is enough.` Submit button: `Send to sales`. The New chip and all ribbon text stay at 12px or more (type floor). Privacy line under the button: `We use this only to reply about PawProof.`

## 5. Behavior contract

1. **Ribbon:** fixed to the left edge, vertically centered, 44px wide (24px from 681px to 1120px, where the site gutter is 28px, so it never covers text), z-index 10 (header is 20). At 680px and below it becomes a horizontal pill at the bottom left. Hidden in print.
2. **Open:** clicking the ribbon fetches `pawproof.html` once, moves `#pp-content` into `#pp-body`, shows the ad view, opens the dialog with `showModal()`, sets `aria-expanded="true"`, moves focus to `#pp-title`, and sets `source=pawproof-ribbon`. If the fetch fails, the browser goes to `pawproof.html#static`; the `#static` marker stops that page from redirecting back, so there is no loop.
3. **Drawer:** width `min(680px, 100vw - 48px)`, full height, full width at 680px and below. Slides in from the left (280ms open, 200ms close); opacity only under `prefers-reduced-motion`. Backdrop `rgba(12,23,42,.55)`. The page behind does not scroll while open (`html.pp-lock`, with scrollbar width compensation).
4. **Close:** X, Esc, or a click on the backdrop. Focus returns to the ribbon; `aria-expanded="false"`; the page scroll is restored.
5. **Views:** a `[data-pp-view]` control switches between `ad` and `form` inside the same dialog (no second modal). Switching to `form` focuses `first_name`; switching to `ad` focuses `#pp-title`. The drawer scrolls to the top on each switch.
6. **Validation:** native `required` for names; email pattern; phone exactly 10 digits when filled (`Enter a 10 digit phone number.`); if both email and phone are empty, the email field reports `Please add a phone number or an email so we can reach you.` and nothing is sent.
7. **Submit:** names are checked first, then the phone or email rule. `RAP.postNetlify(form)` (POST to `/`, urlencoded). While sending, the button is disabled. Success: the form hides, `#pp-form-done` reads `Thanks, {first name}. Our sales team will be in touch shortly.` and receives focus. Error: the typed values stay, the button re-enables, and `#pp-form-done` reads `This didn't send. Please call 1.800.732.5856 or email sales@raptns.com.`
8. **Deep link (Home only; ignored on other pages):** `?pawproof=tell-me-more` opens the drawer on the form with `source=pawproof-email`; `?pawproof=open` opens it on the ad with `source=pawproof-ribbon`. Any `utm_*` values go into the hidden fields and `page_url` keeps the arrival path and query. Then the URL is cleaned with `history.replaceState` to the bare path, so a refresh does not reopen it.
9. **`pawproof.html` with JavaScript and `<dialog>` support** redirects to `index.html` plus its own query, adding `pawproof=open` when the query has no `pawproof` parameter. It does not redirect when the URL ends in `#static` or the browser lacks `<dialog>`; then it behaves like the no-JavaScript page. Without JavaScript it shows the ad and the form, and the form posts to `pawproof-thanks.html`.
10. **Contact form:** unchanged behavior and messages.

## 6. Ad port rules (`.pp`)

- Keep the owner's colors and fonts: ink `#17130F`, orange `#FF4F12`, yellow `#FFC531`, cream `#FFF3E0`, white `#FFFFFF`; Georgia for the question and story, Arial Black for display, Arial for body.
- Contrast fixes: "WITH THE PLAN YOU SELL NOW" `#6E665D`; "PICTURE THIS" `#B8380A`.
- Remove: "View in browser", `{{SenderInfo}}`, Unsubscribe, the hidden preheader, the top bar. Keep "Risk Assurance Partners, LLC".
- Semantic structure: h2 for the hero question, h3 for section heads, `<ol>` for points 01 to 04.
- Content column 600px max, centered, 40px side padding; the email's phone rules apply at 620px and below.

## 7. Campaign email (`docs/campaigns/pawproof-dealer-email.html`)

Start from the owner's file and change only:

1. Both buttons link to `https://raptns.com/?pawproof=tell-me-more&utm_source=emailoctopus&utm_medium=email&utm_campaign=pawproof&utm_content=hero` (`closing` for the second), with a VML button for Outlook on Windows and the HTML link for every other client.
2. Under the closing button: `Prefer email? sales@raptns.com` as a small text mailto link.
3. Outlook: spacing moved from `<div>` padding into table cells or spacer rows; `mso-line-height-rule:exactly` where a line height is set; "YES." at 132px with a 132px line height (92px/92px on phones); VML and Office namespaces plus the 96 DPI block.
4. Head: `format-detection` meta, `supported-color-schemes` meta, `:root{color-scheme:light only}`, and the `x-apple-data-detectors` reset.
5. Preheader: same sentence, followed by invisible filler.
6. Contrast: the same two label colors as the site.
7. Keep `{{WebVersionURL}}`, `{{SenderInfo}}` and `{{UnsubscribeURL}}` exactly as written.
8. No `ddebonville@` address anywhere.

## 8. Acceptance (Playwright, `tests/`)

Every numbered behavior in sections 4, 5 and 7 has at least one test. The suite also checks that the contact form, the calculator, the coverage tabs, and the header still work, that Customers has no ribbon, that no page logs a console error, and that the new pages pass an axe accessibility scan with no serious or critical violations.
