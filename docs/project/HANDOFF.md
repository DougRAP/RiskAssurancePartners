# Session Handoff (v6)

**Written:** 2026-11-29, end of the audit and Programs-hero session (2026-11-28 to 11-29).
**Next session's focus (owner, 2026-11-30): (1) clean up minor issues on the Home page, then (2) work on the Customers page.** See "Next session" directly below. The Programs page is parked, not finished; its open items are listed further down.
**Read first:** this file, then `docs/project/DECISIONS.md` entries 058–065, then `docs/project/PROGRAM_SELECTION_BACKGROUND.md`. Older docs (MASTER_SPEC, LOCKED_WIREFRAME, IMPLEMENTATION_PLAN, AGENT_RULES phase gates) describe the August prototype and are superseded; where they conflict, the owner and the newer decisions win.

**Background file:** `PROGRAM_SELECTION_BACKGROUND.md` is the owner's background on how dealers wrongly choose programs. It is context only and must not be published as site copy. It is local only by owner ruling (git-ignored, never commit or push it); if it is missing on this machine, ask the owner.

## PawProof (added 2026-12-11)

Built from the owner call of 2026-12-11; contract in `docs/design/PAWPROOF_SPEC.md`, ruling in DECISIONS 067.

- **Site:** a "New: PawProof coverage" ribbon on the left edge of Home and Programs opens a drawer with the owner's ad (`prototype-ui/pawproof.html`, loaded into the drawer on first open). "Tell me more" switches the drawer to the Netlify form `pawproof-lead`. Styles in `assets/pawproof.css`, behavior in `assets/pawproof.js`; `site.js` provides the shared `RAP.postNetlify` and `RAP.phoneOk` helpers.
- **Email:** `docs/campaigns/pawproof-dealer-email.html` is the version to paste into EmailOctopus (Templates, Code your own). Its buttons open `https://raptns.com/?pawproof=tell-me-more&utm_...`. Do not send it before the site form is live and tested.
- **Live since 2026-12-11:** Netlify detected `pawproof-lead`; the email notification goes to salesteam@raptns.com for any form (the inbox must confirm Netlify's verification email once). A TEST submission ("TEST Claude") was sent on 2026-12-11 and can be deleted in Netlify.
- **Two copies of the ad:** a copy change means editing both files above.
- **2027-02-09:** change the ribbon label to "PawProof coverage" (one string in `index.html` and `programs.html`, plus the `aria-label`).
- **Tests:** `cd tests && npm install && npx playwright test` (uses the installed Edge; see `tests/README.md`).

## Next session (written 2026-11-30): Home cleanup, then the Customers page

**State at handoff:** everything is committed and published. Last commit `8f3ea4e` on `ground-up`, also pushed to `main`. The only untracked files are owner-supplied images that nobody has been asked to use yet (four PNGs and `wine-to-gold-hero.webp` in `prototype-ui/assets/`, plus `wireframes/hero.jpg`); leave them alone until the owner says what they are for.

**How the owner works (this held for the whole Programs session, expect the same):**
- The owner has not said which Home issues they mean. Do not guess and do not start editing. Report ready and wait; they dictate one small change per message, starting at the top of the page and working down.
- Apply dictated copy word for word. Fix only obvious typos and say which ones. Publish straight away (commit, push `ground-up`, push `ground-up:main`, `git branch -f main HEAD`) and confirm in a line or two.
- Flag side effects (a line that now wraps, a heading that no longer matches a link elsewhere). When asked for "thoughts", recommend with reasons and wait for the call.
- Ask questions in plain words with the exact sentences in front of the owner. Twice last session a question was too abstract and had to be re-asked. Avoid design jargon: "eyebrow" (the small label above a heading) needed explaining.
- Do not remove or rewrite content the owner did not name.

**1. Home page (`prototype-ui/index.html`)**

Sections in order: hero → trust banner → Programs (`#programs`) → Reinsurance (`#reinsurance`) → Five Challenges (`#challenges`) → income calculator → service and training → How it works (`#how`) → dealer questions (`#questions`) → contact form (`#contact`).

Things the previous agent noticed and did not change, to raise only if the owner's cleanup reaches them:
- The Programs and Reinsurance sections had their small labels removed and headings rewritten last session ("Offering Multi-Year Plans & Monthly Subscriptions", "Build Family Wealth With Reinsurance"). Every other Home section still has its small label, and the other headings use sentence case with a full stop, so the page now mixes two heading styles.
- On Programs the owner removed every small label and tightened the space between sections (`main--tight`). When asked, the owner said Home's spacing is fine. Do not carry the Programs spacing over unasked.
- A browser refresh on any page returns to the top of Home (`site.js`, owner ruling). This was not tested in a real browser.
- On phones the Home header shows only the logo and menu icon. The owner was asked whether "Talk to RAP" should show there and has not answered.

**2. Customers page (`prototype-ui/customers.html`)**

This page has had almost no owner attention. It is still the early draft: hero ("Need service on your protection plan?") → three claim steps → three tips → six questions → "Ready to file?" band. Last session's only changes were the shared header menu, the footer, and the answer to "Who backs my plan?".

Known before starting:
- Two answers are placeholders awaiting owner copy: "How long does a claim take?" and "How do I check the status of my claim?".
- The page has no photo, every section sits on white, and it uses small labels and default spacing throughout, so it looks plainer than Home and Programs. Whether to bring it in line is the owner's call.
- The header keeps "Call Us" and "File a Claim" buttons here, on purpose. The claim link is https://www.5starservice.net/.
- The footer link reads "Customer Service" while the header menu reads "Customers". Owner not yet asked.
- This page is for people who already own a plan. Keep dealer sales copy off it, keep the consumer kiosk link off the site, and never use "FurnitureRx" as a product name. Do not invent coverage, claim timings or claim rules; ask.
- One of the untracked images is named "A Quick Claim Among Family.png" and may be meant for this page. Ask before using it.

## Update, end of second 2026-11-29 session (still current for the Programs page; it supersedes the Programs table and plan below where they differ)

Full list of rulings: `DECISIONS.md` entry 065.

**Programs page as built, top to bottom:** hero ("What can RAP do for your stores?", navy box with four check-mark rows) → slim trust banner → Protection Programs (white) → Reinsurance Options (tint) → Care Kits (white) → Dealer Services (tint) → Portals, Data & Training (white) → closing band. No eyebrows. Tighter spacing via `main--tight` (Programs only). Anchors: `#plans`, `#reinsurance`, `#services` (Care Kits), `#dealer-services`, `#systems`.

**Site-wide changes this session:** header menu is Home, Programs, Customers, Dealer Login on all three pages; footers match; underwriting sentence unified and carrier names removed; refresh returns to the top of Home; two Home section headings changed and their eyebrows removed.

**Still open on Programs**
1. Thirteen coverage boxes are still placeholders. Need the owner's coverage lists (Basic and Premium for six products; OEM Premium only).
2. Reinsurance Options: the owner said "section 2 is fine". The cards still carry "Underwriting option" labels and a "Standard" card; "RAP is the only provider offering this" (table) is still unverified.
3. Closing band still offers "Estimate your income". Owner not yet asked.
4. Pop-up contact form (plan item 6 below) not built. For now every "Ask us" / "Talk to RAP" link goes to the form on Home, which the owner confirmed is fine.
5. Hero row 4 heading says "Training" but its one-line description does not mention it.
6. "Dropship" (card heading) versus "drop-ship" (body text): owner asked, no answer.
7. Phone header on Home and Programs now shows only the logo and menu icon; owner asked whether to show "Talk to RAP" there, no answer.
8. Widths between about 900 and 1200 and the 600 view of the newest sections were not screenshot-checked. The refresh behaviour was not tested in a real browser.

**Working pattern that held all session:** the owner dictates one small change per message; apply verbatim, fix only obvious typos and name them, publish, flag side effects in a line or two. When the owner asks for "thoughts", recommend with reasons and wait.

## Programs page: state and plan

**Agreed process:** page purpose and content, then layout (the owner may ask for a greyscale wireframe in `wireframes/` first), then code. On a design question, recommend with reasons and wait for the owner's call. The owner overruled the agent twice this session (headline wording, scrolling coverage boxes); give a straight recommendation, then build what is ruled.

**Do not remove existing content unasked.** The agent dropped two placeholder boxes while adding tabs and had to restore them. If a change makes something look redundant, leave it and ask.

**The two problems the page must solve (owner):**
1. Retailers do not know how to choose a program, and the full explanation is too much to publish.
2. Their first questions are framed by past experience with other programs. The page must meet those questions.
Balance: enough detail to interest a B2B reader, not so much that they click away or that trade secrets are given away. Readers are B2B buyers on a desktop or laptop.

### Built and published

| Part | State |
|---|---|
| Hero | Done. Standard height, copy left, navy four-row page map right (`.pmap` in `site.css`). Headline "Protection programs, reinsurance and dealer services." Owner: "approve, but we may change it so stay flexible." Wireframe: `wireframes/programs-hero-wireframe.html`. |
| Section 1 heading | "Choose your plans & coverage." (owner wording). Eyebrow still says "Step 1". |
| Comparison table | Aligned with Decision 063. Layout unchanged. |
| What's covered | Seven clickable buttons (Furniture, Adjustable beds, Mattress, Rugs, Outdoor, Lamps, OEM). Each shows two 280px scroll boxes, Basic and Premium, except OEM, which is one Premium box. **All thirteen boxes are placeholders.** Footnote "Easier to view on desktop." shows at 1120px and below only (agent's choice; owner has not ruled). Line below: "Don't see what you want? Ask us and we can add it and customize coverage." Tab script is in `site.js`. |
| Care Kits | Old three text cards, untouched. To be rebuilt (step 2 below). |
| Step 2, underwriting | Old two-card layout (Reinsurance, Standard), untouched. |
| Closing band | Old. Carries `id="systems"` as a temporary landing point for hero row 4. |

Hero row targets: 1 `#plans`, 2 `#reinsurance` (the card), 3 `#services` (the Care Kits subhead), 4 `#systems` (the closing band, a stand-in). Re-point them as sections are built.

### Plan for the next session, in page order

Work one section at a time. For each: agree content, agree layout, build, check at 1280 and 600, publish.

1. **Protection Programs (section 1).**
   - Get the coverage lists from the owner for all seven buttons, Basic and Premium. Do not invent coverage. **OEM is Premium only** (owner, 2026-11-29); its panel is already a single full-width box.
   - OEM = coverage for certain OEM damages and failures.
   - White label / private label: **done, do not reopen** (owner, 2026-11-29). It is the text link under the section 1 lead, "Ask about private label programs.", to the contact form.
   - The eyebrows "Step 1" and "Step 2" belong to the old "two choices" framing. Propose replacements that match the hero rows.
2. **Care Kits (part of hero row 3).**
   - Layout reference: `wireframes/reference-care-kits-layout.png`, from another of the owner's sites. Three cards: box photo on top, a short heading, a description. **No cart:** leave out price, quantity, "Add to cart" and "Checkout".
   - Photos (3000×3000 JPG, product box on a plain ground): `C:/Newco/AI/Subscription/Subscription Dealer/Kiosk Production version 9-22-26/kit_assets/` → `fabric.jpg`, `leather.jpg`, `wood.jpg`. Convert to WebP at two widths into `prototype-ui/assets/img/`.
   - Owner's message: a complete line of care kits for all types of furniture; merchandise them in store or use the drop-ship program.
   - Owner answers (2026-11-29): keep the "5 Star Service" branding on the boxes; reuse the card text from the reference, shortening it only if the layout needs it. The card headings and descriptions can be read off the reference image.
   - Still to ask: the current page's "$20 per kit" commission and trading-area claims are unverified. No cart means the $49.99 price does not appear.
3. **Dealer Services (rest of hero row 3). New section.**
   - Dealers outsource parts of their customer service to RAP, managed customer by customer through the dealer portal. "Pick only what you need."
   - Six modules, with the portal's own one-liners:
     - Inbound Service Desk: triage and route inbound consumer calls and emails to the right department.
     - Outbound Service Desk: outbound calls to consumers or vendors for the dealer's tasks and programs.
     - Technician Coordination: in-home repair, post-delivery follow-up, warehouse pre-delivery touch-up.
     - OEM Warranty Desk: manage OEM warranty claims start to finish, including inspections.
     - Parts Order Desk: end-to-end parts ordering, vendor contact and credit follow-up.
     - Reputation & Escalation: BBB, Google and Trustpilot complaints; root issue and coordinated response.
   - **Do not publish the price** (owner ruling). The portal page is `https://portal.furniturerx.net/#/services/new` and needs a login; a prospect cannot open it, so send prospects to "Talk to RAP".
4. **Reinsurance (hero row 2).**
   - Reinsurance is wealth building by participating in a reinsurance program. A rated underwriting is a separate point about who backs the plans. Keep them apart; "underwriting" is not a useful heading word for dealers.
   - The current "Choose your underwriting" section merges the two and needs rethinking with the owner. "RAP is the only provider offering this" is unverified.
5. **Portals, Data & Training (hero row 4). New section, last before the closing band.**
   - Owner: live portals for fast service, API endpoints for data integrations, extensive online reporting and training. This carries the "tech-forward" goal.
   - When built, move `id="systems"` from the closing band to this section.
6. **Pop-up contact form (owner asked for this, 2026-11-29).** Today every "Talk to RAP" button and the private-label link jump to the contact form at the bottom of Home (`index.html#contact`). The owner wants a link to open the standard form as a pop-up instead. This touches all three pages and `site.js`; the form is a Netlify form named `contact`, so a second copy needs the same name and fields. Agree scope with the owner first: which links open the pop-up (at least "Ask about private label programs."), and whether the Home section stays.
7. **Closing band.** Still offers "Estimate your income", which was removed from the hero. Ask whether it stays.
8. **Whole-page check.** Section backgrounds alternate white / tint (the page is all white today); headings left-aligned and one line at desktop; hero rows point at the right sections.

Not yet answered by the owner: the agent's page-purpose statement from 2026-11-28 (the owner moved straight to the hero); how to use the background file (the agent's proposal is at the end of that file).

## Scope rule from the owner

**Website only.** The owner is answering a dealer RFP separately and has said twice not to bring it into this work. Do not reference it, plan around it, or justify choices with it.

## What the site is for

Risk Assurance Partners (RAP) sells furniture protection programs through retail dealers, who resell to their customers. In the owner's words the site must do three things at once:

1. Speak to **dealers** and make them want to sell RAP programs.
2. Be the place **customers** file a claim or get information.
3. Convince dealers RAP is **tech-forward and customer-friendly**.

Owner's priority order for the message: (1) protection programs that protect furniture from damage; (2) reinsurance that lets dealers build wealth; (3) Multi-Year and the new Subscription program. Appeal to dealer pain points. "Service is important but is not the deciding factor."

Facts in use, all owner-supplied: Google rating 4.4; $19.99/month subscription paying the dealer $8 per payment with nothing to remit; underwriting "A.M. Best A rated and higher" (two carriers, A+ and A-); more than 15 years in business (do not print 2012); millions served; claims handled in-house; "RAP Diamond" is the real plan name.

FurnitureRx (kiosk.furniturerx.net) is the owner's direct-to-consumer brand. Keep consumer kiosk **links** off the RAP site.

## Branches and publishing

| Branch | State | Deployed at |
|---|---|---|
| `ground-up` | Working branch. | https://ground-up--riskassurancepartners.netlify.app/ |
| `main` | Kept identical to `ground-up`. | https://riskassurancepartners.netlify.app/ |

**Standing owner ruling (2026-11-24): push and merge as you go.** After every change: commit on `ground-up`, `git push origin ground-up`, then `git push origin ground-up:main` and `git branch -f main HEAD`. The owner reviews on the main URL within a minute or two of each change. End commit messages with the `Co-Authored-By` line the session provides.

The whole Netlify site is password-protected and sends a no-index header. An agent cannot view the deployed pages (every URL returns 401). Verify locally instead.

**Update 2026-12-11:** the site is now live at https://raptns.com with the Netlify password removed. The no-index header (`netlify.toml`) and the robots meta tag are still on, so search engines are told not to index it; removing them is the owner's call.

## The build

Static HTML, no framework, no build step. Netlify publishes `prototype-ui/`.

- `prototype-ui/index.html`: dealer home. **Redesigned this session; current.**
- `prototype-ui/programs.html`: programs page. **Redesign in progress**: hero and coverage tabs done, the rest is the old body. See "Programs page: state and plan".
- `prototype-ui/customers.html`: customer service / file a claim. **Not yet redesigned**; same sync only.
- `prototype-ui/assets/site.css`: the one shared stylesheet.
- `prototype-ui/assets/site.js`: mobile menu, comparison calculator, contact form, shared form helpers.
- `prototype-ui/pawproof.html`, `pawproof-thanks.html`, `assets/pawproof.css`, `assets/pawproof.js`: the PawProof ribbon, drawer and lead form (see "PawProof" above).
- `tests/`: Playwright acceptance suite (own `package.json`; not published).
- `prototype-ui/assets/img/`: published images, WebP only, two widths each. The logo is the owner's `rap-logo-blue-arrow.png` from `C:/Newco/Logo/` (2026-11-28): `logo-*.webp` in the header, and `logo-light-*.webp` in the navy footer, an agent-made copy with the wordmark and tagline turned white.
- `wireframes/home-wireframe.html`: the greyscale wireframe the home page was built from. Reference only; not published.
- `deferred-pages/`: Newswire, Market Intelligence, Research, gated calculator, Admin. Parked.
- `netlify.toml`: publish folder, no-index header, `/home.html` → `/` redirect.

**The utility bar, header and footer are duplicated in the three HTML files.** Edit the HTML directly and keep the three in sync. The customers page deliberately differs: its header buttons are "Call Us" and "File a Claim".

Links that matter: claims `https://www.5starservice.net/`; dealer login `https://portal.furniturerx.net/#/dashboard`; phone 1.800.732.5856; sales@raptns.com.

## Home page as built (top to bottom)

| # | Section | Background | Notes |
|---|---|---|---|
| 0 | Utility bar, header | navy / white | "File a claim" link and phone; nav: Programs, Reinsurance, How It Works, For Customers, Dealer Login |
| 1 | Hero | white | Copy left; photo right with "Turn common damage to gold with RAP." and five bullets on the photo |
| 2 | Trust band | navy | 4.4 Google Stars, A Rated Underwriting, Millions Served, File Claims 24/7, US Based Service |
| 3 | Programs (`#programs`) | white | Heading with "Programs & Coverage →" button on the same row; two photo cards (Multi-Year, Monthly Subscription). Cards have no links. |
| 4 | Reinsurance (`#reinsurance`) | tint | Photo with caption left, copy right |
| 5 | Five challenges (`#challenges`) | white | Five-row ledger: challenge left, RAP answer right. Decision 060. |
| 6 | Comparison calculator (`#calc`) | tint | "Combine a 4-year program with subscription." Two sliders. |
| 7 | Service & training | white | "When claims go badly, you get the blame." Rating chart (competitors anonymised, Decision 061) beside a five-bullet "RAP service difference" panel |
| 8 | How it works (`#how`) | tint | "Onboard and sell in three easy steps." Three generated photos |
| 9 | Dealer questions (`#questions`) | white | Seven FAQs, all collapsed on load; contact side card |
| 10 | Contact (`#contact`) | navy | Netlify form `contact` |
| 11 | Footer | navy | |

Almost every line of copy on the home page was dictated or edited by the owner, word by word. **Do not rewrite home-page copy unasked.** When the owner dictates a change, apply it verbatim; fix only obvious typos and say which ones you fixed.

### Calculator model (owner-supplied)

Follows one month's sales over four years. Constants are in `site.js`.

- Multi-Year: $300 retail, dealer keeps $225, remits $75 per plan.
- 70% of customers decline, so declined customers = plans ÷ 0.30 − plans.
- Second slider: % of those who buy a subscription (0–100, default 20).
- Subscription: $8 × 48 payments per subscriber, nothing remitted.
- First slider: 25–5,000 plans, step 25, default 100.

## Design rules (changed this session)

The owner said on 2026-11-23: **"there are no rules, we are free to design what we want."** That lifted the old no-fills rule. What now holds:

- **Section backgrounds alternate white / tint** down the page (see the table). If you add, remove or split a section, re-check that no two neighbours match.
- **All section headings are left-aligned**, and the owner wants them on **one line** at desktop width where the copy allows. Headings use `text-wrap:balance` so any that do wrap break evenly.
- Colours, fonts and spacing still come from the `:root` tokens in `site.css`. Ask before inventing a new value. The owner's global instructions specifically forbid an invented warm tan/green background.
- Type: Playfair Display headings, Inter body, IBM Plex Mono small labels.
- Photography: warm editorial lifestyle, navy walls, cream upholstery, brass accents. The owner generates images with an AI tool from prompts the agent writes; a photo has to **show the action its caption describes** (the owner rejected a generic "two people at a laptop" for a step about choosing coverage).
- You are the UI design agent, not the copy agent. Lead with layout; do not pad design discussions with copy rewrites.
- Mobile counts as part of "done": 44px tap targets, 12px type floor.

## Working with images

Owner originals live in `C:\Newco\Website\photos\`. For each new image: read it first, crop to the frame's shape, save WebP at two widths into `prototype-ui/assets/img/`, reference with `srcset`, write alt text, and move any original the owner dropped into the publish folder back to the photos folder (ask first). PDFs can be opened with `pymupdf` (installed).

Untracked files currently sitting in `prototype-ui/assets/` (not published, originals also in the photos folder): four PNGs and `wine-to-gold-hero.webp`. One of them, **"A Quick Claim Among Family.png", appeared after the last change and has not been used or discussed**; ask the owner what it is for. `wireframes/hero.jpg` is an unused leftover.

## Checking your work

Start a local server and screenshot with headless Chrome (the servers do not survive a restart):

```
cd prototype-ui && python -m http.server 8123 --bind 127.0.0.1      # run in background
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --hide-scrollbars \
  --window-size=1280,9000 --screenshot="<scratchpad>/f.png" "http://127.0.0.1:8123/index.html"
```

Automated checks: `cd tests && npx playwright test` runs the acceptance suite against a local server (installed Edge, no browser download).

Crop the region you changed with PIL and look at it. Check 1280 wide for desktop and about 600 for mobile; widths below about 500px are unreliable and the owner's phone is the authority. Shell heredocs containing apostrophes fail in this environment: write a short Python script to the scratchpad and run it, or use `python -c` with care. `gh` is not installed. LF → CRLF warnings on commit are expected.

## What is left

**Open on the home page**

1. The label "The RAP service difference" (service panel) and the eyebrow "Run the numbers" (calculator) are agent wording the owner has not confirmed.
2. The reinsurance photo caption ("Generational wealth / Built one protection plan at a time, and passed on to the next generation.") is agent wording.
3. (Closed, Decision 063: the rating chart and its note stay as they are.)
4. FAQ "How and when am I paid?" covers Subscription only.
5. Terms: Subscription is 30 days, Multi-Year is 1 to 10 years (Decision 063). Applied 2026-11-28.
6. Section position: the five challenges sit after Reinsurance. Moving them under the trust band was discussed and left.
7. Real-phone review of the redesigned home page has not been reported back.

**Other pages (not started)**

8. Programs page: in progress, see "Programs page: state and plan". Customers page still has the pre-redesign body; its figures and wording were aligned with Home on 2026-11-28 (Decision 063).
9. Customers page: the first FAQ still loads open (Home's are all collapsed); the owner was asked and has not answered.
10. Placeholders remain on Programs (thirteen coverage boxes) and Customers (how long a claim takes; how to check claim status).
11. Logo: the footer uses an agent-made white-text copy (an official reversed logo was requested); on phones the logo is 26px tall and its tagline is unreadable. Owner has not ruled on either.
12. Audit of 2026-11-28 found no broken links. Still open from it: the mobile header drops "Talk to RAP"; the mobile menu is probably not keyboard-operable (untested); the Customers page shows the dealer nav; no favicon, 404 page, social tags or sitemap.

**Before the site can go live**

- DNS access for riskassurancepartners.com.
- Owner's go-ahead to remove the Netlify password and the no-index header (`netlify.toml` and the `<meta name="robots">` tag in each page).
- Privacy and Terms pages do not exist.
- The contact form has never been tested on a live deploy.

## Owner working preferences

- Replies: extremely concise.
- For coding tasks, name the matching skill in one line before starting.
- The owner works top-down through a section, dictating one small change per message ("change this … to this …"). Make the change, publish it, confirm in a line or two, and flag anything it breaks (wrapping, misalignment, a conflict with other copy). Do not batch or wait.
- The owner reviews on the live main URL and sends screenshots. A yellow arrow in a screenshot is the owner's own mouse pointer.
- Log each material ruling as a numbered entry in `docs/project/DECISIONS.md`.
- The owner wants a warning before the session's context is compacted. An agent cannot measure its own context. A `PreCompact` hook in the owner's global settings is meant to show a notice when auto-compact starts; the owner reports it did not show on 2026-11-29. Suggest `/context` when a session has run long, and keep this file current so a new session can start cleanly.
