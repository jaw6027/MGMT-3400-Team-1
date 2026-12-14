# Alpas customer research database

This SQLite database stores anonymous customer research based on the proposed Alpas survey. No real customer information has been supplied. The actual database starts empty. Three invented responses are available in a **separate fictional demo database** and must never be presented as research findings.

This is a local research tool, not a shared backend. It does not create accounts, track visitors, collect survey answers automatically, or change the browser-only Audience insights feature. Database commands require **Node.js 24+** for its built-in SQLite module; the existing web app retains its documented Node requirements. No database server, extra packages, or credentials are required.

## Create and inspect

From `/workspace/MGMT-3400-Team-1`:

```sh
npm run db:init
npm run db:demo
npm run db:report
npm run db:report -- demo
npm run db:test
```

`db:init` creates `local-data/alpas-customers.sqlite` and can be rerun without erasing records. `db:demo` creates `local-data/alpas-fictional-demo.sqlite` and refuses to overwrite an existing file. `db:report` reads the customer database, grouping results by source to keep demo imports separate from actual survey responses. Open either file in a SQLite viewer such as DB Browser for SQLite to browse tables or run SQL. Database files and survey exports belong in ignored `local-data/`, outside the public website and Git history. Only the schema, tools, and fictional fixtures are committed. Keep backups securely if collecting real responses.

## What it stores

| Table | Purpose |
| --- | --- |
| `profiles` | Random profile ID, optional broad age range, life stage, local/visitor status, source, and database recording time |
| `survey_responses` | Profile link, discovery frequency, likelihood of trying Alpas, activity budget, optional recent-outing description and must-have feature |
| `selection_options` | Allowed answers for the five multi-select survey questions |
| `response_selections` | Discovery channels, planning difficulties, requested features, activity interests, and barriers selected for each response |
| `completed_imports` | Batch fingerprint and count to prevent importing the exact same batch twice |

The questions match the survey discussed in this project. Age ranges are Under 18, 18–24, 25–34, 35–44, 45–54, 55+, and Prefer not to say. Life stages are Student, Working, Student and working, Retired, Other, and Prefer not to say. Residency accepts Local resident, Visitor, Student living here temporarily, Neither, or Prefer not to say. Missing demographic answers default to Prefer not to say; other unanswered questions are null or have no selections. Names, emails, exact birth dates, gender, income, and precise addresses are not collected. Keep identifying information out of free-text responses as well.

Recording time means when a response was imported, not when someone originally answered. A generated profile represents a response record, not a verified unique customer; repeats can occur. Demographic reports count profiles and include undisclosed answers in their denominator. Requested-feature reports count selections; percentages across multi-select options need not total 100%. Small voluntary samples measure interest rather than proven usage or representative market demand.

## Import actual survey results

Prepare a JSON array of response objects in `local-data/survey.json`, using these keys:

| Key | Answer |
| --- | --- |
| `age`, `stage`, `location` | Demographic categories described above |
| `frequency` | Several times a week; About once a week; A few times a month; Once a month or less; Never |
| `likelihood` | Very likely; Somewhat likely; Neither likely nor unlikely; Somewhat unlikely; Very unlikely |
| `budget` | Free activities only; Under $20; $20–$39; $40–$59; $60 or more; It depends / not sure |
| `recentOuting`, `mustHave` | Optional text, up to 1,500 characters each |
| `selections` | Object with arrays under `discovery_channel`, `planning_difficulty`, `desired_feature`, `activity_interest`, and/or `barrier` |

Use exact selection labels from `options.js`. Omit unanswered fields. The shape is illustrated in `fictional-responses.json`; those records are invented, so do not import them as actual survey answers. Form-provider CSV exports require conversion to this shape; there is no direct Google Forms connection.

```sh
npm run db:survey -- local-data/survey.json
npm run db:report
```

Each import is atomic: an invalid row rolls back the entire batch. Exact duplicate batches are rejected. Import only newly received responses on subsequent runs; overlapping batches cannot be reliably deduplicated because no personal identity is collected. Each batch supports up to 1,000 responses.

## Import the browser demo

On the Alpas page, open browser developer tools and run the following to download a copy of the browser-only survey responses. This only reads the existing storage; it does not clear it or contact a server.

```js
const data = localStorage.getItem('alpas-audience-responses') || '[]';
const url = URL.createObjectURL(new Blob([data], {type: 'application/json'}));
const link = document.createElement('a');
link.href = url;
link.download = 'alpas-audience.json';
link.click();
setTimeout(() => URL.revokeObjectURL(url), 1000);
```

Transfer the downloaded file to `local-data/`, then:

```sh
npm run db:import -- local-data/alpas-audience.json
```

Imports are labeled `browser-demo`; they are not counted as real survey responses. Exporting again after more submissions includes old responses too, so import only new rows to avoid repeats.

## Useful SQL

```sql
-- Largest age groups among actual survey records only.
SELECT * FROM age_summary WHERE source = 'survey' ORDER BY profile_count DESC;

-- Most requested features among actual survey responses.
SELECT * FROM feature_requests WHERE source = 'survey' ORDER BY response_count DESC;

-- Stated interest by age; unanswered likelihood questions are excluded.
SELECT * FROM interest_by_age WHERE source = 'survey';
```

Use the same views with `source = 'fictional-demo'` in the fictional database to demonstrate reporting. To delete a respondent's profile and associated answers, enable `PRAGMA foreign_keys = ON` on that connection and delete the profile by its exact ID. Cascading deletion removes linked responses and selections. The Node tools enable foreign keys automatically. Never expose these files through a static host or commit collected responses to GitHub.

## App and event testimonials

The website shows a review section near the footer and in each catalog activity’s detail dialog. Four fictional examples are clearly labeled on the website and stored as completed testimonial records in the separate demo database. Run `npm run db:demo` for a fresh demo database. For an existing demo database, run `npm run db:testimonials:demo` to add the four records without affecting survey responses. Repeating the command leaves existing matching records in place.

When a customer has approved both the exact quote and public attribution, prepare a JSON array in `local-data/testimonials.json`. Include a stable lowercase `id`, a `quote`, a `displayName` (use `Anonymous` if agreed), and `approved: true`. Set `listingId` to `null` for an app review or to the activity’s ID from `src/catalog.js` for an event review. The import rejects unfamiliar listing IDs, conflicting duplicate IDs, and records missing approval. Demo examples are available in `src/demo-testimonials.json`.

```sh
npm run db:testimonials:import -- local-data/testimonials.json
npm run db:testimonials:export
npm run build
```

Import writes to the private customer research database. Export replaces `src/published-testimonials.json` with the approved public fields only. The website uses this snapshot and shows demo examples for the app or an event until approved quotes exist for that specific subject. Reload the dev server page or rebuild and redeploy the static site after exporting. Only the generated public snapshot belongs in a deployment. If a reviewer withdraws permission, remove the testimonial from the private database by ID, then re-export and redeploy.

## Segment evidence notebook

The website's **Customer evidence** tool complements these survey tools with browser-local, segment-organized research notes. It links a source/date, finding, pricing purpose, unanswered question, and next step for Young adults, Travelers, and Business payers / advertisers. It starts without real interviews; pending records make missing research explicit. Fictional records and published prices are counted separately from team-reported interviews. The source-check checkbox is a self-reported attestation, not independent validation.

Survey `activity_budget` measures spending on activities. It does **not** measure willingness to pay Alpas for discovery or advertiser/promotional willingness to pay. Those are explicit, separate purposes in the evidence notebook. Neither simulated checkout receipts nor fictional testimonials establish real sales or willingness to pay.

**Export evidence JSON** preserves the notebook's labels for private team review. It does not write to this SQLite database and uses a different format from survey/browser-audience imports. Do not feed evidence exports into `db:survey` or `db:import`. Keep exports and real interview notes out of the public repository; use anonymous source IDs and store original notes privately. See the root README's Customer evidence tracker section for limits and workflow.
