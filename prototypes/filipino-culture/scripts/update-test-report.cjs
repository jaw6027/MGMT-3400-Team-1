'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const base = path.resolve(__dirname, '..');
const { events, runTests } = require(path.join(base, 'engine.js'));
const { glossary } = require(path.join(base, 'bilingual.js'));
const testFiles = fs.readdirSync(path.join(base, 'tests')).filter(name => name.endsWith('.test.cjs')).sort().map(name => 'tests/' + name);
const run = spawnSync(process.execPath, ['--test', '--test-reporter=tap', ...testFiles], { cwd: base, encoding: 'utf8' });
if (run.error) throw run.error;
const output = run.stdout || '';
const total = Number(output.match(/^# tests (\d+)$/m)?.[1]);
const passed = Number(output.match(/^# pass (\d+)$/m)?.[1]);
const failed = Number(output.match(/^# fail (\d+)$/m)?.[1]);
if (!Number.isInteger(total) || total < 1 || !Number.isInteger(passed) || !Number.isInteger(failed)) {
  throw new Error('Could not parse the test summary; the existing report was preserved.');
}
const date = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', year: 'numeric', month: 'long', day: 'numeric' }).format(new Date());
const safe = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\|/g, '&#124;');
const terms = Object.keys(glossary).sort((a, b) => b.length - a.length);
const termPattern = new RegExp('\\b(' + terms.join('|') + ')\\b', 'gi');
function bilingual(value) {
  return safe(value).replace(termPattern, match => {
    const key = terms.find(term => term.toLowerCase() === match.toLowerCase());
    return `${match}<br><sub>${safe(glossary[key])}</sub>`;
  });
}
const scenarios = runTests();
const lines = [
  '# Shared test report', '', '[Back to the team dashboard](../DASHBOARD.md)', '',
  `**Verification date:** ${date} (Pacific).`, '',
  `**Automated suite:** ${passed}/${total} passed · ${failed} failed.`, '',
  `**Dashboard scenarios:** ${scenarios.filter(item => item.passed).length}/${scenarios.length} passed. **Fictional records:** ${events.length}.`, '',
  'This is a recorded verification run, not a live monitoring service. It covers baseline filters, personalization, simulated event changes, translation markup, and app handlers using DOM stubs. The 19 scenarios below use the original November fixtures; the interactive app rolls fictional dates forward to a future weekend. Browser layout, keyboard accessibility, and cultural review remain manual checks on the dashboard.', '',
  '| Scenario | Expected event IDs | Actual event IDs | Result |',
  '| --- | --- | --- | --- |',
  ...scenarios.map(item => `| ${bilingual(item.name)} | ${item.expected.join(', ') || 'None'} | ${item.actual.join(', ') || 'None'} | ${item.passed ? 'PASS' : 'FAIL'} |`), '',
  '## Additional suite coverage', '',
  '- Canceled and unapproved listings stay out of discovery.',
  '- Midnight endings use an exclusive end boundary.',
  '- Overnight listings occupy the correct dates.',
  '- Unknown admission ages do not match a specific age restriction.',
  '- Sponsored matches are ordered without duplicate results.',
  '- Time filters use inclusive original start times.',
  '- Computer time-zone changes do not alter results.',
  '- Cultural collection translations agree with the shared glossary.',
  '- Tagalog terms render with English directly underneath.',
  '- User-entered markup remains escaped.',
  '- Approved cultural fixtures retain host, language, and context details.', '',
  '- Multiple personal interests combine with OR, while all other filter dimensions remain required.',
  '- Saved-only results intersect active filters; profile and save handlers persist device preferences.',
  '- New listings, price drops, time changes, reopened spots, venue changes, and cancellations update one session catalog.',
  '- Canceled saved events leave discovery and retain an activity notice with accessible event details.',
  '- Simulated auto updates skip hidden tabs, stop when exhausted, and restart cleanly.',
  '- Rolling demo dates preserve Pacific wall-clock hours in winter and summer.', '',
  '## Refresh this report', '',
  'From the repository root:', '',
  '```powershell', 'node prototypes/filipino-culture/scripts/update-test-report.cjs', '```', '',
  'Commit the updated report after reviewing the results. This command preserves the team feature board and manual checklist. A failed suite is recorded as failed and the command returns a nonzero exit status.', ''
];
fs.writeFileSync(path.join(base, 'docs', 'test-report.md'), lines.join('\n'));
console.log(`Shared test report updated: ${passed}/${total} passed; ${failed} failed.`);
if (run.status !== 0 || failed || scenarios.some(item => !item.passed)) process.exitCode = 1;
