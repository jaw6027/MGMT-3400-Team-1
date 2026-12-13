# Alpas
### Break free

## Sama-sama
### Together

**MGMT 3400 · Team 1 · Shared project dashboard**

[Feature board](#feature-board) · [Release checklist](#release-checklist) · [Test results](docs/test-report.md) · [Cultural collections](#cultural-collections) · [Project guide](README.md)

Everyone opening this page sees the same committed project status. Share this page's GitHub URL with your teammates; no download is needed to view it. This repository is public, so the dashboard is publicly viewable.

**Update the team board:** [Edit this dashboard on GitHub](https://github.com/jaw6027/MGMT-3400-Team-1/edit/main/prototypes/filipino-culture/DASHBOARD.md). Teammates with repository write access can commit updates; other signed-in users can propose changes for review. Refresh this page to see the latest saved version.

## Project snapshot

| Area | Current status |
| --- | --- |
| App concept | Local event discovery through a monthly calendar and combined filters |
| Cultural identity | Filipino community, shared meals, creativity, family, and service |
| Language | English translations directly below authored Tagalog terms |
| Interactive prototype | Built; browser layout and accessibility review pending |
| Automated verification | [Latest recorded run and expected/actual results](docs/test-report.md) |
| Event records | Fictional listings roll forward to a future Saturday; original November fixtures remain for baseline tests |
| Team progress | Shared here through GitHub; the local app's browser checkmarks are separate |
| Public launch | Not yet ready; real event verification and shared application storage remain planned |

## Feature board

P0 = prototype essentials · P1 = pilot work · P2 = future enhancement. Owners remain unassigned until a teammate volunteers. “Prototype ready” means implemented, with team acceptance still pending.

| ID | Feature | Priority | Status | Owner | Acceptance / next step |
| --- | --- | --- | --- | --- | --- |
| F01 | Calendar and location discovery | P0 | Prototype ready | Unassigned | Review date selections, four demo locations, and overnight events |
| F02 | Price, admission, time, interest, and mood filters | P0 | Prototype ready | Unassigned | Confirm expected results, free/unknown prices, and distinct 18+/21+ restrictions |
| F03 | Cultural collections and bilingual copy | P0 | Prototype ready | Unassigned | Review translations and cultural context with the group |
| F04 | Event details and sponsored labels | P0 | Prototype ready | Unassigned | Confirm details agree with cards and promotions obey filters |
| F05 | Shared team dashboard | P0 | Ready to view | Unassigned | Teammates open this link and see the same project status |
| F06 | Browser, mobile, and accessibility review | P0 | To do | Unassigned | Complete the manual release checklist below |
| F07 | Verified organizer submissions and duplicate review | P1 | Backlog | Unassigned | Implement source, reviewer, freshness, and audit records |
| F08 | Friends' invitations and shared outing plans | P1 | Backlog | Unassigned | Save a group plan and share a stable event link |
| F09 | Saved events and opt-in reminders | P1 | Partly prototype ready | Unassigned | Device-local saved events work; real reminders and shared accounts remain planned |
| F10 | Shared app accounts and persistent team editing | P1 | Backlog | Unassigned | Replace per-browser storage with authenticated shared data |
| F11 | Regional-language support and community review | P1 | Backlog | Unassigned | Identify reviewers and organizer-provided language support |
| F12 | Partner promotions | P2 | Backlog | Unassigned | Establish agreements, campaign dates, and clear disclosure |
| F13 | Personal interests and saved-only filtering | P0 | Prototype ready | Unassigned | Choose multiple interests, combine filters, save events, and reload preferences |
| F14 | Active mock-event updates | P0 | Prototype ready | Unassigned | Generate six changes or enable the 30-second visible-page simulation; verify calendar and details stay consistent |

### New feature requests

Add a row to this table through the edit link. Use the next R number and record an owner only after they agree.

| Request | Proposed feature / problem | Priority | Status | Owner | Expected result |
| --- | --- | --- | --- | --- | --- |
| — | No additional requests recorded yet | — | — | — | — |

## Release checklist

These shared manual checks begin unchecked. Automated engine results do not complete browser or cultural reviews.

- [ ] Assign feature owners and agree on what is included in the class demonstration.
- [ ] Review the latest automated report and resolve any failures.
- [ ] Switch among Bakersfield, Orange County, Fresno, and Visalia.
- [ ] Select dates and confirm event details, including an overnight event.
- [ ] Check free, paid, and unknown-price searches.
- [ ] Confirm 18+ and 21+ admission restrictions remain separate.
- [ ] Confirm sponsored listings obey all filters and retain their labels.
- [ ] Check each cultural collection with location, date, and price filters.
- [ ] Review every authored Tagalog term and its English translation underneath.
- [ ] Review cultural descriptions, host context, and event language labels with the group.
- [ ] Test keyboard navigation and a narrow/mobile screen in the interactive prototype.
- [ ] Confirm fictional event labels and prepare the group's demonstration.
- [ ] Select multiple interests and confirm they intersect location, budget, date, and other filters.
- [ ] Save an event, reload, and check device-local preferences and saved choices.
- [ ] Generate every mock update; check price, time, venue, reopened spots, and cancellation behavior.
- [ ] Confirm a canceled saved event leaves results and retains a usable activity notice.
- [ ] Start and pause auto updates; confirm hidden pages do not advance and restart restores initial listings.

## Cultural collections

| Collection | Discover | Sample activity |
| --- | --- | --- |
| **Kain Tayo**<br>Let’s eat | Food markets and shared tables | Filipino food market with free admission; food purchased separately |
| **Barkada**<br>Circle of friends | Music, dancing, and meetups | Filipino pop dance social and community coastal walk |
| **Pamilya**<br>Family | Activities across generations | Family star-lantern craft afternoon and neighborhood picnic |
| **Likha**<br>Creation | Art, workshops, and storytelling | Filipino American sketch circle and songwriting workshop |
| **Bayanihan**<br>Community cooperation | Volunteering and neighborhood care | Community garden and cleanup morning |

Everyone is welcome. Sample hosts and events are fictional; regional and individual experiences vary.

## Calendar and filter demonstration

Use the first Saturday shown in the interactive app's demo banner and the following Sunday, in Pacific time. These are fictional scenarios, not real event recommendations. Restart the demo to restore these initial outcomes.

| Try this | Expected outcome |
| --- | --- |
| Bakersfield · first Saturday | Five matching events |
| Bakersfield · first Saturday · maximum price $0 | One market with free admission; food costs separate |
| Bakersfield · first Saturday · 18+ · Dancing · starts at/after 7 PM | One Filipino pop dance social |
| Orange County · first Saturday · same evening filters | One Santa Ana dance social |
| Bakersfield · following Sunday · Dancing | The 21+ overnight event continuing from Saturday |
| Visalia · following Sunday · community-cooperation collection | One free neighborhood care event |
| Bakersfield · first Saturday · Arts · max $15 · generate the first two updates | The workshop appears at its reduced $12 price |
| Save the 21+ DJ event · generate all six updates | Event disappears from discovery; its cancellation remains in the matching saved-event feed |

[See every expected and actual event ID](docs/test-report.md).

## Project resources

- [Prototype instructions and group demonstration](README.md)
- [Feature development plan and acceptance criteria](docs/feature-development-plan.md)
- [Event collection and verification plan](docs/event-collection-plan.md)
- [Interactive prototype source](index.html) — GitHub displays its source; download the prototype folder and open this file in a browser to run it.
- [Test source](tests/engine.test.cjs)
- [Rebuild the shared test report](scripts/update-test-report.cjs)
- [Version history for this dashboard](https://github.com/jaw6027/MGMT-3400-Team-1/commits/main/prototypes/filipino-culture/DASHBOARD.md)

## Team updates

| Date | Update | Next action |
| --- | --- | --- |
| December 10, 2026 | Created this shared dashboard from the Filipino-culture prototype. | Assign owners, review translations, and complete browser checks. |
| December 10, 2026 | Added saved interest profiles, saved-event filters, rolling mock dates, and six active update scenarios. | Review the updated prototype and refreshed test report. |

Add dated updates here after committing team decisions. Keep private contact information and personal survey responses out of this public dashboard.
