# Alpas

Customer research tools: see [the SQLite database guide](database/README.md) for anonymous survey storage, demographic reports, and browser-demo imports. These tools run locally and do not change the app's browser-only storage.

Find your kind of fun, wherever you are. Alpas helps travelers and locals discover activities, compare estimated prices, follow official venue links, and keep ideas together in a saved plan.

## Recorded demo

[Watch the 21-second Alpas walkthrough](docs/demos/alpas-demo.mp4): browse Bakersfield activities, filter nearby theme parks by driving time, save a trip to My plans, and open the organizer event form. The recording uses the prototype’s sample listings and estimated travel times.

## Run locally

Requires Node.js 20.19+ or 22.12+ (tested with Node 24).

```sh
npm ci
npm run dev
```

Vite listens on port 5173 by default. The app uses vanilla JavaScript, CSS, and local SVG illustrations; no API keys or external image services are required.

## What works

- Curated sample activities for Chicago, New York, Austin, and Bakersfield
- Keyword search plus category, activity-type, budget, time-of-day, and season filters
- Nearby trips from Bakersfield, Chicago, New York, and Austin, filtered by driving time and activity type
- Save trip ideas alongside local experiences in My plans
- Bakersfield restaurants, inexpensive outings, concert calendar links, and seasonal event ideas
- Organizer event form with dates, venue, category, price, description, and an HTTPS website
- Organizer submissions enter a Pending queue; Team Review approves or rejects them before they appear in Explore
- Duplicate/stale-date warnings, named review decisions, and persistent cancellation history (browser-only prototype)
- Two editable sample promotion scenarios with live annual revenue, costs, profit/loss, and partner break-even calculations
- Price sorting, activity details, and official venue website links
- Saved plans across cities, persisted in browser local storage
- Estimated per-person plan total and responsive layouts
- Keyboard-accessible modal dialogs and announced result counts

## Nearby trips and activity types

Choose **Nearby trips** in the header or **Find a nearby trip** below the city listings. Select a starting city, then combine a driving-time range with an activity type: Outdoors, Theme parks, Nightlife, Date night, Arts & culture, or Sightseeing. The starting city is selected manually; the app does not request your device location. These are curated route ideas, not a general routing engine.

The ranges are **under 60 minutes**, **60–180 minutes inclusive**, and **over 180 minutes**. Driving times are rough one-way estimates from the central starting city to the named destination. They exclude stops and are not calculated from live traffic or a maps API. The starting city stays attached to a saved trip, so changing origins does not change an existing plan. Destination details include seasonal notes, the official website, and an external Google Maps route link to check the actual drive.

Trip costs refer to the described activity, not the entire getaway. Free walking ideas can still involve transport, parking, meals, or lodging costs. Vehicle-based national park fees are left unknown (`price: null`) rather than incorrectly divided into a per-person price. My plans flags unknown prices and explains excluded travel costs. Verify current fees, reservations, seasonal access, and road conditions on the linked official sites.

Edit `src/trips.js` to maintain curated destinations, origins, drive estimates, and type tags. Local experiences also have an **Activity type** selector, which combines with existing filters. Tags may overlap: a waterfront walk can be both Outdoors and Date night. Existing activity categories provide default type tags; entries can set `types` explicitly. If a city has no matching theme parks, the empty state offers Nearby trips.

## Audience insights demo

Choose **Audience insights** in the footer for an optional survey and response dashboard. Broad age ranges, life stage, and local/visitor status are stored under `alpas-audience-responses` in this browser only. No answers are sent to a server; names, dates of birth, emails, and precise locations are not requested. Each question offers Prefer not to say; closing the dialog skips the survey. At least one answer is needed to add a response. The dashboard shows counts and percentages for each category, including undisclosed answers in the denominator, with no automatic tracking.

Each submission counts as a response, including repeat submissions. Results measure this browser's voluntary demo responses, not unique users or app-wide popularity. There is no seeded audience data. Use **Delete demo responses** to remove the survey data without deleting plans or organizer events. Up to 1,000 responses are supported; storage failures keep answers available for retry. Shared analytics would require a backend and a separate implementation.

## Listing data limits

This prototype uses **sample listings** with estimates in USD unless a published price source is shown. Links lead to official websites for current dates, prices, availability, and booking. Saves and demo receipts are local to one browser. Live payments, accounts, and cloud synchronization require a backend.

Edit the curated data in `src/catalog.js`. Each activity has a stable ID, city, title, venue, category, estimated price (or `null` when unknown), time of day, duration, illustration, description, and official URL. Optional `season` and `timing` fields describe typical seasonal availability. Kern County Fair and Village Fest are fall ideas; CALM HolidayLights and the Christmas Parade are winter ideas. These timeframes do not confirm upcoming dates. Haggin Oaks is labeled as a recurring market, not a once-a-year event. Unknown prices are excluded from budget filters, sorted after known prices, and flagged separately in plan totals. Before production, connect a licensed event provider through a server, use actual dates and availability, and distinguish admission from food/drink minimums and fees. Keep provider credentials on the server.

## Organizer submissions

Choose **Add an event** in the header. The existing form collects event details, dates, price, description, and an HTTPS organizer website. **Submit for review** saves the event as **Pending**, hidden from Explore and My plans until approved. New submissions do not publish automatically.

Open **Team Review** in the footer to see pending submissions first, followed by reviewed events. Reviewers must enter their name and a reason for every approval, rejection, or cancellation. Pending events can be approved or rejected; approved events can be cancelled. Rejected and cancelled decisions are final in this small prototype; submit a new event for a corrected listing.

Possible duplicates match title, city, and venue after case/whitespace normalization, with inclusive overlapping start/end dates. Rejected records are excluded from duplicate checks. Undated curated attractions are not treated as dated duplicates. Stale warnings apply when the end date is before today's date in the browser's local calendar; ongoing events and events ending today are not stale. These checks run when the queue opens and again when approval is attempted. Warnings require an explicit resolution checkbox and a resolution reason for each issue before approval. A legitimate separate occurrence or intentionally retained historical listing can be approved with a documented explanation; otherwise reject it. Resolving a warning records the reviewer's explanation, rather than changing event dates automatically.

Approved events appear in the normal Explore results and can be filtered or saved as before. **Mark Cancelled** keeps an event visible with a **Cancelled · no longer available** warning in Explore, details, and saved plans. Its booking link is unavailable and its price is excluded from saved-plan totals. Verification history records reviewer name, timestamp, action, reason, and approval-warning resolutions; it is visible in Team Review and event details and survives reload.

### Professor's acceptance walkthrough

1. Submit a uniquely titled event with a future start/end date using **Add an event → Submit for review**. Select its city and search for its title: it must not appear yet.
2. Open **Team Review** in the footer. Confirm **Pending**. Enter a reviewer name and reason, resolve any warnings explicitly, then choose **Approve**.
3. Close the dialog. Find the event in Explore, open its details, and save it to **My plans**.
4. Reopen **Team Review**, find the approved event, enter the cancellation verifier's name and reason, then choose **Mark Cancelled**.
5. Close the dialog. Confirm the cancellation label in Explore and My plans. Open details to see who verified the cancellation, when, and why.
6. Reload. Confirm the cancelled listing and both review decisions remain in details and Team Review's **Verification history**.

For warning checks, submit two events with matching title/city/venue and overlapping dates, or submit a past event. Approval must fail until every displayed warning is explicitly resolved with a reason. Rejection does not require resolving a warning.

### Prototype storage and limits

All organizer records and verification history remain under `alpas-organizer-events` in this browser, separate from `alpas-plans` and audience surveys. Existing submissions created before the queue was added become Pending without invented approval history. They remain stored, including saved-plan references, but are hidden until reviewed. Reloads preserve valid review history. Storage failures leave the form available for retry and do not apply the decision.

This is a class demonstration of a publication workflow, not shared public publishing. Reviewer names are self-reported; anyone using the browser can review, and browser storage can be edited or cleared. There is no authentication, protected audit log, cross-device database, automatic cancellation feed, or live multi-tab synchronization. Refresh other tabs to see saved decisions; simultaneous writes are not transactional. Static sample attractions remain a separate curated collection, not verified organizer events. Public multi-user operation would require a shared backend and authenticated reviewer permissions.

Submitted text is rendered as text; website URLs must use HTTPS without embedded credentials. Organizer dates are real input dates, whereas curated seasonal listings retain their existing typical-season labels. The organizer form, listing filters, Nearby trips, My plans, and Audience insights remain in the same app.

## Advertiser package calculator

Open **Promotion calculator** in the footer's **Organizer & business** group, beside Team Review. The calculator uses the existing Alpas dialog and includes **Sample scenario A** and **Sample scenario B** for independent comparison. All starting values are **SAMPLE ASSUMPTIONS**, not established Alpas prices. All amounts are USD; promotion prices are separate from visitor admission prices, saved-plan totals, event listings, and verification history.

Edit price per promoted event, events promoted per partner per year, paying partners, fixed annual costs, or variable cost per promoted event. Results update immediately, without a Calculate button. Each scenario assumes all paying partners buy its stated annual promotion volume:

- Annual revenue = partners × events per partner × promotion price.
- Annual costs = fixed annual costs + partners × events per partner × variable cost.
- Annual profit/loss = revenue − costs.
- Annual contribution per partner = events per partner × (promotion price − variable cost).
- Break-even partner count = fixed annual costs ÷ positive annual contribution per partner, rounded up.
- Additional partners needed = maximum of zero and break-even partners − current partners.

### Calculator acceptance demonstration

1. Open the calculator. Scenario A starts at $50 per promotion, 4 events per partner per year, 5 partners, $1,200 fixed costs, and $10 variable cost.
2. Confirm annual revenue **$1,000**, annual costs **$1,400**, profit/loss **−$400**, break-even **8 partners**, and **3 additional partners needed**.
3. Change paying partners to **10**. Immediately confirm revenue **$2,000**, costs **$1,600**, profit **$400**, and **0 additional partners needed**. The threshold remains 8: partner count changes progress toward the threshold, rather than changing the threshold itself. Scenario B stays unchanged.
4. Return partners to 5. Change promotion price to **$90**: the threshold becomes **4**. Restore $50, then change frequency to **2**: the threshold becomes **15**. Restore frequency to 4, then change fixed costs to **$2,400**: the threshold becomes **15**. Restore fixed costs to $1,200, then change variable cost to **$20**: the threshold becomes **10**.
5. Change partners to **0**: revenue is zero but fixed costs remain. Enter a blank, negative, or fractional partner count: a validation message replaces the scenario's results. Set promotion price equal to or below variable cost: the threshold and additional-partner count show **Not applicable**, with an explanation of the nonpositive contribution.

Inputs accept nonnegative USD amounts in cents and nonnegative whole-number counts. Calculations use integer cents, reject unsupported numeric ranges, and never display stale figures for invalid inputs. Zero event frequency also has no partner-based threshold. With positive contribution and zero fixed costs, the break-even count is zero. With zero or negative contribution, no growth-based threshold is shown, even if zero fixed costs means the business currently has no loss; this does not imply a profitable margin.

This is a planning prototype with no payments, accounts, billing, or backend. Edits remain when closing and reopening the calculator on the same page, but reset to sample assumptions on reload. It assumes identical purchasing behavior per partner and excludes taxes or other costs unless you include them in the cost inputs. It does not predict advertiser demand or change event ticket prices.

## Check and build

```sh
npm test
npm run test:e2e
npm run build
npm run preview
```

Unit tests cover combined filters, seasonal discovery, unknown prices, sorting, saved plans, malformed storage, organizer input validation and persistence, and promotion calculations and invalid-input handling. Playwright tests exercise discovery, seasonal and free options, official links, persistent plans, keyboard dialogs, pending submission, approval, cancellation and reload, warning resolutions, rejection, literal rendering of submitted markup, storage failures, independent promotion scenarios, live break-even updates, and separation from visitor prices on desktop and mobile.

Browser tests default to `/usr/bin/chromium` in the cloud environment. To use another installed Chromium binary:

```sh
CHROMIUM_PATH=/path/to/chromium npm run test:e2e
```

The production build is written to `dist/` and can be deployed to a static website host. No deployment is configured by this repository.

For annual-event research examples and official calendar links, see [California event references](docs/california-event-reference.md). These references are not verified upcoming events or a popularity ranking.

## Member 2: Preference-Based Event Finder

Explore includes a **Preference-Based Event Finder**. Use the existing city selector, **Activity type** interest selector, and **Filters → Budget per person** controls. The active-preferences summary follows manual changes, searches, categories, time, and season. Fictional demo profiles reset other filters and use the same normal filtering logic as manual discovery:

| Profile | Location | Interest | Budget |
| --- | --- | --- | --- |
| Free Outdoor Explorer | Chicago | Outdoors | Free |
| Music Fan | Austin | Nightlife | $20 or less |
| Art Enthusiast | New York | Arts & culture | $40 or less |

Each profile has different relevant sample results; the buttons do not supply hardcoded result lists. Matching approved organizer events remain eligible through the existing Team Review rules. Verification, cancellation behavior, saved plans, Nearby trips, Audience insights, and the Promotion calculator are preserved.

Choose **Give Event Finder feedback**, select **Helpful** or **Not helpful**, optionally enter a comment (up to 1,000 characters), and save. Feedback includes the preferences and result IDs shown when the dialog opened, plus a timestamp. It persists under `alpas-finder-feedback` in this browser only, separately from plans, organizer events, and audience responses. No feedback is transmitted. Avoid personal information. Clearing site data removes feedback; the demo supports up to 1,000 responses, and storage failures retain the form for retry.

`tests/finder.test.js` checks profile relevance and distinct results using the shared filter, plus feedback persistence. `tests/finder.spec.js` exercises profiles, manual preference changes, feedback, and approved organizer results in both configured desktop and mobile projects.

## App and event reviews

Find **App reviews** in the footer and **Event reviews** in catalog activity details. Fictional examples are labeled, and approved customer quotes can be imported and exported through the [testimonial workflow](database/README.md#app-and-event-testimonials).

## Pricing evidence and demo checkout

Open the Bakersfield Museum of Art or CALM Zoo listing to see the published adult general admission price, source link, and date checked. Other listings show their price basis and a link to the venue. The sample catalog still describes general admission rather than availability or a price for a particular date or special event.

Choose the number of adult admissions and **Complete demo checkout**. Each completed simulation saves a browser-local receipt containing the listing, quantity, simulated total, time, and reference. **Demo receipts** in the footer shows the receipts from this browser, including after reload. Demo checkout never asks for card information and charges $0.00. The receipt count measures completed simulations and does not establish unique customers, actual sales, or revenue.

**FAQ** in the footer opens answers about discovery, pricing, saved plans, demo receipts, reviews, and organizer listings.

## Customer evidence tracker

Open **Customer evidence** in the footer's **Organizer & business** group. This small research notebook groups records into **Young adults**, **Travelers**, and **Business payers / advertisers**, using the existing Alpas dialog and forms. It adds no backend or accounts and does not change the audience survey, private SQLite database, testimonials, calculator, event moderation, or receipts.

Every record links its segment, source type/reference, source date, finding, pricing purpose/details, unanswered question, and decision/next step. Start with **Pending** when research has not been conducted: findings and pricing claims must remain empty. No real interviews or invented findings are seeded. Each segment honestly shows that real interview evidence is pending until the team supplies its own sourced records.

Pricing purposes are deliberately separate:

- **Activity/event spending budget** is what a visitor says they spend on outings; it is not a fee paid to Alpas.
- **Willingness to pay Alpas for discovery** is a separately stated visitor response.
- **Advertiser/promotional willingness to pay Alpas** belongs to business payers, separately from visitor budgets.
- **Published venue admission prices** and **published promotion rates** describe supplier asking prices, not customer willingness to pay.

The form limits pricing choices to the selected segment/source. Put supported amounts, currency, billing period, and source detail in **Pricing evidence / terms**, or leave it **Not assessed / pending**. Use one record per finding/pricing purpose and reference the same anonymous interview ID if appropriate. Counts describe records, not unique people; multiple records from one interview must not be reported as multiple customers.

**Team-reported real interview** and **Published price reference** records require a source, date, finding, and an explicit source-check attestation. This is a team assertion, not authentication or independent verification. Interview willingness-to-pay counts show stated responses, never validated purchases, sales, or forecast revenue. **Fictional / demo** records remain clearly labeled and never enter real-interview, budget-interview, or willingness-to-pay counts. Fictional testimonials, simulated receipts, calculator defaults, and audience responses are never imported or promoted into research evidence automatically.

**Existing venue-price references** reuses the two source links and check dates already committed for the Museum of Art and CALM Zoo. These references were not reverified by the tracker, are not interviews, and are not assigned to customer segments automatically. No completed genuine interview or validated willingness-to-pay evidence has been supplied in the repository; collecting it remains the team's responsibility.

Records persist under `alpas-customer-evidence` in the same browser only, with a 1,000-record limit. **Export evidence JSON** downloads those records with their segment/source/pricing labels for a private research handoff. There is no automatic team synchronization or import/edit workflow. Store exports privately; avoid names, contact information, or raw private transcripts in the app. Keep an anonymous ID and a reference to separately controlled notes instead. Damaged or unavailable storage disables additions/export rather than silently replacing records; failed writes retain the form. Preserve/export any important data before clearing this app's storage.

This evidence JSON is separate from the SQLite survey import format: **do not pass it to `db:survey` or `db:import`**. See [the research database guide](database/README.md) for those existing tools. The tracker does not publish research notes as testimonials.

`tests/evidence.test.js` checks source classification, segment and pricing separation, required links, pending states, persistence, and invalid storage. `tests/evidence.spec.js` exercises honest empty states, fictional records, export, persistence, source attestation, and storage failures on desktop and mobile. Test fixtures are synthetic and are not research findings or personal manual test results.
