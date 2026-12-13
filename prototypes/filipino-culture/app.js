'use strict';
const $ = id => document.getElementById(id);
const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const bilingualText = AlpasCopy.render;
let demoSession = AlpasActivity.createSession();
const state = { month: demoSession.anchor.slice(0, 7), date: '', collection: '' };
const dateText = date => new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(date + 'T12:00:00Z'));
const timeText = value => new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Los_Angeles' }).format(new Date(value));
const priceText = event => event.price === null ? 'Price unknown' : event.price === 0 ? 'Free' : '$' + event.price;
const ageText = event => event.age === null ? 'Age restriction unknown' : event.age === 0 ? 'All ages' : event.age + '+';
let storageAvailable = true;
function readSaved(key, fallback, validator) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return validator(value) ? value : fallback;
  } catch { storageAvailable = false; return fallback; }
}
let profile = AlpasActivity.normalizeProfile(readSaved('alpas.profile.v1', {}, value => value && typeof value === 'object'));
let savedIds = readSaved('alpas.saved.v1', [], value => Array.isArray(value) && value.every(id => typeof id === 'string' && (Alpas.events.some(event => event.id === id) || id === 'N01')));
savedIds = [...new Set(savedIds)];
let automaticUpdates = null;
let updateNotice = '';
function personalOptions() { return { personalizedOnly: $('personalized-only').checked, savedOnly: $('saved-only').checked, savedIds }; }
function matchingEvents(selection) { return AlpasActivity.selectEvents(demoSession.events, selection, profile, personalOptions()); }
function renderEventCard(event) {
  const isSaved = savedIds.includes(event.id);
  const matchedInterest = profile.interests.includes(event.interest);
  return `<article class="event-card">
    <div class="event-art ${event.theme}" aria-hidden="true"><span>${event.icon}</span><small>${event.interest.toUpperCase()}</small></div>
    <div class="event-content"><div class="event-tags">${event.sponsored ? '<span class="sponsored">Sponsored · demo</span>' : '<span>LOCAL FINDS</span>'}${event.status === 'sold-out' ? '<span class="sold-out">Sold out</span>' : ''}<span>${ageText(event)}</span>${event.lastUpdateType ? `<span class="update-badge">${escapeHTML(event.lastUpdateType)}</span>` : ''}</div>
    <h3><button class="event-title" data-event="${event.id}">${bilingualText(event.title)}</button></h3>
    ${matchedInterest ? `<p class="interest-match">Matches your interest: ${escapeHTML(event.interest)}</p>` : ''}
    <p>${dateText(Alpas.localDate(event.start))} · ${timeText(event.start)} PT</p><p>${escapeHTML(event.city)} · ${escapeHTML(event.venue)}</p>
    <div class="card-bottom"><strong>${priceText(event)}</strong><button class="text-button" data-event="${event.id}" aria-label="View ${escapeHTML(event.title)} details">Take a look ↗</button></div>
    <button class="save-event secondary-button" data-save="${event.id}" aria-pressed="${isSaved}">${isSaved ? 'Saved · remove' : 'Save event'}</button></div></article>`;
}
function renderActivity() {
  const updates = AlpasActivity.matchingUpdates(demoSession, filters(), profile, personalOptions());
  $('activity-feed').innerHTML = updates.length ? updates.map(update => {
    const event = demoSession.events.find(item => item.id === update.eventId);
    return `<article class="activity-item"><div><span class="update-badge">${escapeHTML(update.type)} · mock</span>${savedIds.includes(event.id) ? '<span class="saved-label">Saved event</span>' : ''}</div><h3><button class="event-title" data-update-event="${event.id}">${bilingualText(event.title)}</button></h3><p>${escapeHTML(update.message)}</p><small>${escapeHTML(event.city)} · ${update.sequence ? 'Simulation step ' + update.sequence : 'Initial demo listing'}</small></article>`;
  }).join('') : '<p class="field-help">No mock updates match this search yet. Broaden your filters or generate the next update.</p>';
  $('activity-status').textContent = `${automaticUpdates ? 'Auto updates on' : 'Auto updates paused'} · ${demoSession.step}/${AlpasActivity.updateCount} mock changes generated.${updateNotice ? ' ' + updateNotice : ''}`;
  $('next-update').disabled = demoSession.step >= AlpasActivity.updateCount;
  $('toggle-updates').disabled = demoSession.step >= AlpasActivity.updateCount;
  $('toggle-updates').textContent = automaticUpdates ? 'Pause auto updates' : 'Start auto updates';
  $('toggle-updates').setAttribute('aria-pressed', String(Boolean(automaticUpdates)));
}
function stopAutoUpdates() {
  if (automaticUpdates !== null) clearInterval(automaticUpdates);
  automaticUpdates = null;
}
function advanceUpdate() {
  const update = AlpasActivity.applyNext(demoSession);
  if (!update) return;
  updateNotice = `${savedIds.includes(update.eventId) ? 'Saved event update: ' : ''}${update.message}`;
  if (demoSession.step >= AlpasActivity.updateCount) { stopAutoUpdates(); updateNotice += ' All mock changes have been shown; restart to try again.'; }
  renderDiscovery(); renderMetrics();
}
const seedRequests = [
  { title: 'Calendar with location, date, and price filters', priority: 'P0', status: 'Prototype ready' },
  { title: 'Age, mood, interest, and evening filters', priority: 'P0', status: 'Prototype ready' },
  { title: 'Filipino collections and host-provided cultural context', priority: 'P0', status: 'Prototype ready' },
  { title: 'Barkada invitations and shared group plans', priority: 'P1', status: 'Backlog' },
  { title: 'Community review and regional-language support', priority: 'P1', status: 'Backlog' },
  { title: 'Verified organizer submissions and duplicate review', priority: 'P1', status: 'Backlog' },
  { title: 'Save events and opt in to reminders', priority: 'P1', status: 'Backlog' },
  { title: 'Partner promotion with clear sponsored labels', priority: 'P2', status: 'Backlog' },
  { title: 'Personal interest profiles and saved-event filters', priority: 'P0', status: 'Prototype ready' },
  { title: 'Simulated event updates with calendar synchronization', priority: 'P0', status: 'Prototype ready' }
];
const statuses = ['Backlog', 'In progress', 'Prototype ready', 'Validated'];
const validRequests = value => Array.isArray(value) && value.every(item => item && typeof item.title === 'string' && ['P0', 'P1', 'P2'].includes(item.priority) && statuses.includes(item.status));
// Preserve earlier requests and add new redesign seeds without resetting team edits.
let requests = readSaved('alpas.requests.v1', [], validRequests);
for (const seed of seedRequests) if (!requests.some(request => request.title === seed.title)) requests.push({ ...seed });
const checklist = [
  'Run automated tests and review every failure',
  'Switch between all four demo locations',
  'Select a date and confirm the event detail matches',
  'Check free, paid, and unknown-price results',
  'Verify 18+ and 21+ restrictions are distinct',
  'Confirm sponsored events still obey every filter',
  'Check keyboard use and a narrow/mobile layout',
  'Confirm fictional-event labels before presenting',
  'Check each collection with date, location, and price',
  'Confirm every Tagalog label has its English translation directly underneath',
  'Review host context, language labels, and cultural descriptions with community reviewers'
];
let checks = readSaved('alpas.checks.culture.v3', checklist.map(() => false), value => Array.isArray(value) && value.length === checklist.length && value.every(item => typeof item === 'boolean'));
let latestResults = null;
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); }
  catch { storageAvailable = false; }
  if (!storageAvailable) $('storage-note').textContent = 'Browser storage is unavailable. Changes last only for this session.';
}
function filters() {
  return { location: $('location').value, month: state.month, date: state.date, collection: state.collection, age: $('age').value, maxPrice: $('price').value, startHour: $('time').value, mood: $('mood').value, interest: $('interest').value };
}
function renderCollections() {
  $('collections').innerHTML = [{ id: '', name: 'All gatherings', meaning: 'Explore together', description: 'A little of everything', symbol: '☀' }, ...Alpas.collections].map(collection => `<button class="collection ${state.collection === collection.id ? 'is-active' : ''}" data-collection="${collection.id}" aria-pressed="${state.collection === collection.id}"><span class="collection-symbol" aria-hidden="true">${collection.symbol}</span><span class="bilingual"><strong ${collection.id ? 'lang="tl"' : ''}>${escapeHTML(collection.name)}</strong><span class="translation collection-meaning" lang="en">${escapeHTML(collection.meaning)}</span></span><small>${escapeHTML(collection.description)}</small></button>`).join('');
}
function renderDiscovery() {
  renderCollections();
  const selection = filters();
  const monthEvents = matchingEvents({ ...selection, date: '' });
  const [year, month] = state.month.split('-').map(Number);
  $('month-title').textContent = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(year, month - 1, 1)));
  const offset = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  $('calendar').innerHTML = '<span class="calendar-blank" aria-hidden="true"></span>'.repeat(offset) + Array.from({ length: days }, (_, index) => {
    const day = index + 1;
    const date = `${state.month}-${String(day).padStart(2, '0')}`;
    const count = monthEvents.filter(event => Alpas.coversDate(event, date)).length;
    return `<button class="day ${state.date === date ? 'selected' : ''}" data-date="${date}" aria-pressed="${state.date === date}" aria-label="${dateText(date)}, ${count} matching events"><span>${day}</span><span class="date-dot ${count ? 'has-events' : ''}"></span></button>`;
  }).join('');
  const matches = matchingEvents(selection);
  $('results-title').textContent = state.date ? dateText(state.date) : `Around ${selection.location}`;
  $('result-count').textContent = `${matches.length} ${matches.length === 1 ? 'experience' : 'experiences'}`;
  $('events').innerHTML = matches.length ? matches.map(renderEventCard).join('') : `<div class="empty"><span>↗</span><h3>A little more room to explore</h3><p>No matches for your filters, interests, or saved selection.</p><p class="field-help">Fictional sample events begin ${dateText(demoSession.anchor)}. Turn off “Saved events only” or “Match my interests” to broaden your search.</p><button class="primary" id="demo-reset">Reset search filters</button></div>`;
  $('saved-count').textContent = `${savedIds.length} saved`;
  $('demo-period').textContent = `Fictional demo events · ${dateText(demoSession.anchor)} – ${dateText(AlpasActivity.addDays(demoSession.anchor, 3))} · Simulated updates, not live listings · Pacific time`;
  renderActivity();
}
function resetFilters() {
  state.month = demoSession.anchor.slice(0, 7); state.date = ''; state.collection = '';
  $('location').value = 'Bakersfield';
  for (const id of ['age', 'price', 'time', 'mood', 'interest']) $(id).value = '';
  renderDiscovery();
}
for (const id of ['location', 'age', 'time', 'mood', 'interest']) $(id).addEventListener('change', renderDiscovery);
$('collections').addEventListener('click', event => {
  const button = event.target.closest('[data-collection]');
  if (!button) return;
  state.collection = button.dataset.collection;
  renderDiscovery();
  $('collections').querySelector(`[data-collection="${state.collection}"]`).focus();
});
$('price').addEventListener('input', () => { if ($('price').validity.valid) renderDiscovery(); });
$('reset').addEventListener('click', resetFilters);
$('all-dates').addEventListener('click', () => { state.date = ''; renderDiscovery(); });
for (const [id, delta] of [['prev', -1], ['next', 1]]) $(id).addEventListener('click', () => {
  const [year, month] = state.month.split('-').map(Number);
  const next = new Date(Date.UTC(year, month - 1 + delta, 1));
  state.month = `${next.getUTCFullYear()}-${String(next.getUTCMonth() + 1).padStart(2, '0')}`;
  state.date = ''; renderDiscovery();
});
$('calendar').addEventListener('click', event => {
  const button = event.target.closest('[data-date]');
  if (button) { state.date = button.dataset.date; renderDiscovery(); $('calendar').querySelector(`[data-date="${state.date}"]`).focus(); }
});
function openEventDetail(id) {
  const item = demoSession.events.find(candidate => candidate.id === id);
  if (!item) return;
  $('event-detail').innerHTML = `<div class="eyebrow">FICTIONAL DEMO EVENT · ${item.id}</div><h2>${bilingualText(item.title)}</h2><p>${bilingualText(item.description)}</p><dl><dt>When</dt><dd>${dateText(Alpas.localDate(item.start))}, ${timeText(item.start)} – ${dateText(Alpas.localDate(item.end))}, ${timeText(item.end)} PT</dd><dt>Where</dt><dd>${escapeHTML(item.venue)}, ${escapeHTML(item.city)}</dd><dt>Admission</dt><dd>${ageText(item)} · ${priceText(item)}</dd><dt>Status</dt><dd>${item.status === 'canceled' ? 'Canceled' : item.status === 'sold-out' ? 'Sold out' : 'Scheduled'}${item.sponsored ? ' · Sponsored demo placement' : ''}</dd><dt>Moods</dt><dd>${item.moods.join(', ')}</dd></dl><div class="detail-note">No tickets are sold here. Real event listings will include verified organizer details and an external booking link when available.</div>`;
  const context = document.createElement('section');
  context.className = 'cultural-context';
  context.innerHTML = `<h3>Meet the gathering</h3><p><strong>Demo host:</strong> ${escapeHTML(item.host)}</p><p><strong>Event languages:</strong> ${item.languages.map(escapeHTML).join(', ')}</p><p class="field-help">These labels describe the fictional program; translation support is not implied.</p><h3>A little context</h3><p>${bilingualText(item.culturalNote)}</p><p class="field-help">Fictional host and program. Real listings will be reviewed with their organizers.</p>`;
  $('event-detail').querySelector('.detail-note').before(context);
  $('event-dialog').showModal();
}
$('close-dialog').addEventListener('click', () => $('event-dialog').close());
document.querySelectorAll('[data-view]').forEach(button => button.addEventListener('click', () => {
  for (const view of ['discover', 'team']) $(view).hidden = view !== button.dataset.view;
  document.querySelectorAll('[data-view]').forEach(nav => {
    nav.classList.toggle('active', nav === button);
    if (nav === button) nav.setAttribute('aria-current', 'page'); else nav.removeAttribute('aria-current');
  });
}));
function renderMetrics() {
  const values = [[requests.length, 'Feature requests'], [`${checks.filter(Boolean).length}/${checks.length}`, 'Manual release checks'], [latestResults ? `${latestResults.filter(item => item.passed).length}/${latestResults.length}` : '—', 'Baseline filter scenarios'], [demoSession.events.length, 'Fictional session records']];
  $('metrics').innerHTML = values.map(([value, label]) => `<div class="panel metric"><strong>${value}</strong><span>${label}</span></div>`).join('');
}
function renderRequests() {
  $('requests').innerHTML = requests.map((request, index) => `<div class="request"><span class="priority">${request.priority}</span><span>${bilingualText(request.title)}</span><select data-request="${index}" aria-label="Status of ${escapeHTML(request.title)}">${statuses.map(status => `<option ${status === request.status ? 'selected' : ''}>${status}</option>`).join('')}</select><button class="remove-request" data-remove="${index}" aria-label="Delete request ${escapeHTML(request.title)}">×</button></div>`).join('');
  renderMetrics();
}
$('request-form').addEventListener('submit', event => {
  event.preventDefault();
  const title = $('request-title').value.trim();
  if (!title) return;
  requests.push({ title, priority: $('request-priority').value, status: 'Backlog' });
  save('alpas.requests.v1', requests); $('request-form').reset(); renderRequests();
});
$('requests').addEventListener('change', event => {
  if (!event.target.matches('[data-request]')) return;
  requests[Number(event.target.dataset.request)].status = event.target.value;
  save('alpas.requests.v1', requests); renderMetrics();
});
$('requests').addEventListener('click', event => {
  const button = event.target.closest('[data-remove]');
  if (!button) return;
  requests.splice(Number(button.dataset.remove), 1);
  save('alpas.requests.v1', requests); renderRequests();
});
$('checklist').innerHTML = checklist.map((label, index) => `<label class="check-item"><input type="checkbox" data-check="${index}" ${checks[index] ? 'checked' : ''}><span>${bilingualText(label)}</span></label>`).join('');
$('checklist').addEventListener('change', event => {
  checks[Number(event.target.dataset.check)] = event.target.checked;
  save('alpas.checks.culture.v3', checks); renderMetrics();
});
$('run-tests').addEventListener('click', () => {
  latestResults = Alpas.runTests();
  $('test-results').innerHTML = latestResults.map(result => `<tr><td>${bilingualText(result.name)}</td><td>${result.expected.join(', ') || 'None'}</td><td>${result.actual.join(', ') || 'None'}</td><td><span class="test-status ${result.passed ? 'pass' : 'fail'}">${result.passed ? 'PASS' : 'FAIL'}</span></td></tr>`).join('');
  $('test-summary').textContent = `${latestResults.filter(item => item.passed).length} of ${latestResults.length} scenarios passed · Run ${new Date().toLocaleTimeString()}`;
  renderMetrics();
});
$('personal-interests').innerHTML = AlpasActivity.interests.map(interest => `<label class="interest-choice"><input type="checkbox" value="${interest}" ${profile.interests.includes(interest) ? 'checked' : ''}><span>${interest}</span></label>`).join('');
$('personalized-only').checked = readSaved('alpas.personalized.v1', profile.interests.length > 0, value => typeof value === 'boolean');
function persistProfile() {
  save('alpas.profile.v1', profile);
  save('alpas.personalized.v1', $('personalized-only').checked);
  $('preference-note').textContent = storageAvailable ? 'Preferences saved on this device. Multiple interests match any selected category; other search filters still apply.' : 'Browser storage is unavailable. Preferences and saves last only for this session.';
}
$('personal-interests').addEventListener('change', () => {
  profile = AlpasActivity.normalizeProfile({ interests: [...$('personal-interests').querySelectorAll('input:checked')].map(input => input.value) });
  $('personalized-only').checked = profile.interests.length > 0;
  persistProfile(); renderDiscovery();
});
$('personalized-only').addEventListener('change', () => { persistProfile(); renderDiscovery(); });
$('saved-only').addEventListener('change', renderDiscovery);
$('clear-personalization').addEventListener('click', () => {
  profile = { interests: [] };
  $('personal-interests').querySelectorAll('input').forEach(input => { input.checked = false; });
  $('personalized-only').checked = false;
  persistProfile(); renderDiscovery();
});
$('events').addEventListener('click', event => {
  if (event.target.closest('#demo-reset')) return resetFilters();
  const saveButton = event.target.closest('[data-save]');
  if (saveButton) {
    const id = saveButton.dataset.save;
    savedIds = savedIds.includes(id) ? savedIds.filter(savedId => savedId !== id) : [...savedIds, id];
    save('alpas.saved.v1', savedIds);
    if (!storageAvailable) $('preference-note').textContent = 'Browser storage is unavailable. Preferences and saves last only for this session.';
    renderDiscovery();
    ($('events').querySelector(`[data-save="${id}"]`) || $('saved-only')).focus();
    return;
  }
  const button = event.target.closest('[data-event]');
  if (button) openEventDetail(button.dataset.event);
});
$('activity-feed').addEventListener('click', event => {
  const button = event.target.closest('[data-update-event]');
  if (button) openEventDetail(button.dataset.updateEvent);
});
$('next-update').addEventListener('click', advanceUpdate);
$('toggle-updates').addEventListener('click', () => {
  if (automaticUpdates) stopAutoUpdates();
  else automaticUpdates = setInterval(() => { if (!document.hidden) advanceUpdate(); }, 30000);
  renderActivity();
});
$('restart-updates').addEventListener('click', () => {
  stopAutoUpdates(); demoSession = AlpasActivity.createSession(); updateNotice = 'Demo restarted. Your interests and saved choices were kept.';
  resetFilters(); renderMetrics();
});
renderDiscovery(); renderRequests();
if (!storageAvailable) $('storage-note').textContent = 'Browser storage is unavailable. Changes last only for this session.';
