# Alpas prototype

## Shared team dashboard

[Open the shared dashboard](DASHBOARD.md) to view the feature board, shared release checklist, cultural collections, recorded test results, and project resources directly on GitHub. Everyone sees the same committed version. Use the dashboard's edit link to save team updates through GitHub; viewing requires no download.

The interactive prototype's browser-only requests and checkmarks remain local. Record team decisions in the shared dashboard so teammates can see them.

This chat's completed Filipino-culture prototype lives in `prototypes/filipino-culture/`, independently of the repository's existing application. Its HTML, styles, scripts, sample events, tests, and documentation are kept together here. The repository's root app and documentation are preserved.

A local class prototype of Alpas discovery and a product test dashboard, based on the screenshot's suggestions to track feature requests, release checklists, and calendar/filter test cases.

## Open the prototype

Open `index.html` in a modern browser. No install or account is required. The interface uses optional Google Fonts and falls back to system fonts offline. All app logic and fictional sample events are local.

The interactive demo rolls its fictional listings forward to a **future Saturday in Pacific time**, with events over the following three days. The banner shows the exact demo dates. Original November 2026 fixtures remain unchanged for repeatable baseline filter tests.

## Try a group demonstration

1. Choose Bakersfield and the first Saturday shown in the demo banner: five events match before generating updates.
2. Set a maximum price of 0: only the free market remains.
3. Reset, choose that Saturday, select admission 18+, mood Dancing, and starts at/after 7 PM: only the Filipino pop dance social remains.
4. Change to Orange County with those filters: the Santa Ana dance social appears.
5. Reset, choose the following Sunday, and open the 21+ after-dark event to see its overnight schedule.
6. Open Team dashboard, add a request, change its status, and tick a manual check.
7. Select Run tests: the 19 expected-result scenarios should pass.
8. Choose the shared-meals collection and set maximum price to zero: the food market has free admission, with food purchases clearly separate.
9. Choose Visalia, the following Sunday, and the community-cooperation collection: the neighborhood care day appears.

## Personal interests and active mock updates

Choose any combination of Food, Arts, Family, Music, Outdoors, and Community. With **Match my interests** enabled, events can match any selected interest; location, date, price, age, time, mood, collection, and the explicit interest filter still all apply. Disable the toggle to browse broadly without erasing your profile.

Use **Save event** on a card, then turn on **Saved events only**. Preferences and saves persist on this device when browser storage is available. They do not sync across devices or teammates. Saved IDs are retained through a demo restart; a saved newly announced event reappears after its announcement is replayed.

**Next mock update** applies six scripted changes in order: a new food pop-up, a workshop price drop from $25 to $12, a dance social moving from 7 PM to 8 PM, reopened songwriting spots, a family-workshop venue change, and a canceled DJ night. The activity feed, calendar dots, cards, filters, and event details all read the updated session catalog. Canceled events leave discovery, while their update notices can still be opened from the feed, including with the saved-only filter.

**Start auto updates** advances the same simulation every 30 seconds while the page is visible. Pause it at any time; it stops after the final change. **Restart demo** restores initial mock listings and stops the timer while keeping interests and saves. Reloading the standalone app starts a new simulation session. Nothing polls real organizers or sends email, push, or background notifications.

## Filipino culture and bilingual copy

The redesign includes five cultural discovery collections: shared meals, friends' outings, family activities, creativity, and community cooperation. Each Tagalog collection name has an English translation directly below it. The same stacked translation treatment appears in navigation, the brand, event titles, descriptions, and seeded team requests. `bilingual.js` supplies the common glossary and escapes text before rendering it.

Warm cream, deep blue, terracotta, and gold accompany an original geometric weave graphic. The motif does not reproduce or claim to represent a specific regional textile. Fictional event details identify hosts, program languages, and cultural context. Production organizers should provide and review that context; the sample language labels do not imply interpretation services.

Requests and manual checklist selections persist in browser local storage when available. Browser storage is not shared between teammates; file-based storage behavior varies by browser. Automated results apply to this session and do not check off manual review items.

## Verify the shared search logic

With Node.js 18 or later:

```powershell
cd prototypes/filipino-culture
node --test
```

Run these commands from the repository root, or run only the `node` command if already in this prototype folder. Its own package configuration keeps these tests independent of the parent application's module settings.

The Node tests use the same engine as the prototype and include additional boundary and time-zone checks. No packages are required. See `docs/feature-development-plan.md` for priorities, acceptance rules, and production follow-up work.

## Files

- `index.html`: discovery and team dashboard screens.
- `styles.css`: responsive styling.
- `app.js`: UI interactions and local request/checklist storage.
- `engine.js`: fictional fixtures, shared filters, and dashboard test scenarios.
- `bilingual.js`: shared Tagalog-to-English display glossary.
- `activity.js`: rolling fictional dates, interest selection, and scripted session updates.
- `tests/activity.test.cjs`: personalization, update, cancellation, and time-zone behavior.
- `tests/app.test.cjs`: app-handler and persistence checks with DOM stubs; no visual browser certification.
- `tests/engine.test.cjs`: automated engine checks.

This prototype has no production database, accounts, verified live events, organizer tools, notifications, or ticket transactions. Existing references to ticketing and venue partners describe potential future relationships.
