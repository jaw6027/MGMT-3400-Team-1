# Shared test report

[Back to the team dashboard](../DASHBOARD.md)

**Verification date:** December 10, 2026 (Pacific).

**Automated suite:** 30/30 passed · 0 failed.

**Dashboard scenarios:** 19/19 passed. **Fictional records:** 15.

This is a recorded verification run, not a live monitoring service. It covers the shared filtering engine and translation markup. Browser layout, keyboard accessibility, and cultural review remain manual checks on the dashboard.

| Scenario | Expected event IDs | Actual event IDs | Result |
| --- | --- | --- | --- |
| Bakersfield • Nov 28 | B01, B02, B03, B04, B06 | B01, B02, B03, B04, B06 | PASS |
| Switch to Orange County | O01, O02 | O01, O02 | PASS |
| Different date • Nov 29 | B04, B05, B10 | B04, B05, B10 | PASS |
| Free only • excludes unknown prices | B01 | B01 | PASS |
| $15 ceiling includes $15 | B01, B03 | B01, B03 | PASS |
| 18+ dancing • starts at/after 7 PM | B03 | B03 | PASS |
| 21+ restriction stays separate | B04 | B04 | PASS |
| All-ages family activity | B05 | B05 | PASS |
| Arts interest | B02 | B02 | PASS |
| Overnight event on second date | B04 | B04 | PASS |
| No matching events | None | None | PASS |
| Month boundary • December | B09 | B09 | PASS |
| Fresno location | F01 | F01 | PASS |
| Visalia location | V01, V02 | V01, V02 | PASS |
| Kain Tayo<br><sub>Let’s eat</sub> • free food-market admission | B01 | B01 | PASS |
| Likha<br><sub>Creation</sub> • arts collection crosses interests | B05, B10 | B05, B10 | PASS |
| Bayanihan<br><sub>Community cooperation</sub> • community care | V02 | V02 | PASS |
| Collection and age filters combine | B02, B03 | B02, B03 | PASS |
| No leakage from sponsored listing | None | None | PASS |

## Additional suite coverage

- Canceled and unapproved listings stay out of discovery.
- Midnight endings use an exclusive end boundary.
- Overnight listings occupy the correct dates.
- Unknown admission ages do not match a specific age restriction.
- Sponsored matches are ordered without duplicate results.
- Time filters use inclusive original start times.
- Computer time-zone changes do not alter results.
- Cultural collection translations agree with the shared glossary.
- Tagalog terms render with English directly underneath.
- User-entered markup remains escaped.
- Approved cultural fixtures retain host, language, and context details.

## Refresh this report

From the repository root:

```powershell
node prototypes/filipino-culture/scripts/update-test-report.cjs
```

Commit the updated report after reviewing the results. This command preserves the team feature board and manual checklist. A failed suite is recorded as failed and the command returns a nonzero exit status.
