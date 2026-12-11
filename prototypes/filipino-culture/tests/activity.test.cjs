const { test } = require('node:test');
const assert = require('node:assert/strict');
const engine = require('../engine.js');
const activity = require('../activity.js');
const make = () => activity.createSession(new Date('2026-12-10T20:00:00Z'));
const ids = events => events.map(event => event.id).sort();
test('rolling fictional events begin on a future Pacific Saturday', () => {
  const session = make();
  assert.equal(session.anchor, '2026-12-12');
  assert.equal(engine.localDate(session.events.find(event => event.id === 'B01').start), session.anchor);
  assert.equal(activity.upcomingSaturday(new Date('2026-12-12T20:00:00Z')), '2026-12-19');
  assert.equal(activity.upcomingSaturday(new Date('2026-12-13T07:00:00Z')), '2026-12-19');
});
test('moving the sample dates preserves Pacific wall-clock hours in winter and summer', () => {
  assert.equal(activity.pacificTimestamp('2026-12-12', '19:00:00'), '2026-12-13T03:00:00.000Z');
  assert.equal(activity.pacificTimestamp('2027-06-12', '19:00:00'), '2027-06-13T02:00:00.000Z');
});
test('profiles discard unknown values, duplicates, and malformed storage', () => {
  assert.deepEqual(activity.normalizeProfile({ interests: ['Music', 'Food', 'Music', '<img>', null] }), { interests: ['Music', 'Food'] });
  assert.deepEqual(activity.normalizeProfile({ interests: 'Music' }), { interests: [] });
});
test('multiple personalized interests match with OR while location/date remain required', () => {
  const session = make();
  assert.deepEqual(ids(activity.selectEvents(session.events, { location: 'Bakersfield', date: session.anchor }, { interests: ['Food', 'Music'] }, { personalizedOnly: true })), ['B01', 'B03', 'B04', 'B06']);
});
test('explicit search filters intersect interests and promotion cannot bypass a free budget', () => {
  const session = make();
  assert.deepEqual(activity.selectEvents(session.events, { location: 'Bakersfield', maxPrice: 0 }, { interests: ['Music'] }, { personalizedOnly: true }), []);
  assert.deepEqual(activity.selectEvents(session.events, { interest: 'Arts' }, { interests: ['Food'] }, { personalizedOnly: true }), []);
});
test('disabling personalization and empty profiles restore all eligible search results', () => {
  const session = make(), filters = { location: 'Bakersfield', date: session.anchor };
  const expected = ids(engine.search(filters, session.events));
  assert.deepEqual(ids(activity.selectEvents(session.events, filters, {}, { personalizedOnly: true })), expected);
  assert.deepEqual(ids(activity.selectEvents(session.events, filters, { interests: ['Food'] }, { personalizedOnly: false })), expected);
});
test('saved-only results obey other filters and an empty saved list returns none', () => {
  const session = make();
  assert.deepEqual(ids(activity.selectEvents(session.events, { location: 'Bakersfield' }, {}, { savedOnly: true, savedIds: ['B02', 'O01'] })), ['B02']);
  assert.deepEqual(activity.selectEvents(session.events, {}, {}, { savedOnly: true, savedIds: [] }), []);
  assert.deepEqual(activity.selectEvents(session.events, { maxPrice: 0 }, {}, { savedOnly: true, savedIds: ['B02'] }), []);
});
test('new listing update adds exactly one discoverable record and never mutates baseline fixtures', () => {
  const before = JSON.stringify(engine.events), session = make();
  const update = activity.applyNext(session);
  assert.equal(update.type, 'New event');
  assert.deepEqual(ids(activity.selectEvents(session.events, { location: 'Bakersfield', maxPrice: 8, date: session.anchor })), ['B01', 'N01']);
  assert.equal(JSON.stringify(engine.events), before);
});
test('price drop changes budget eligibility for both discovery and activity feed', () => {
  const session = make(), filters = { location: 'Bakersfield', interest: 'Arts', maxPrice: 15, date: session.anchor };
  assert.deepEqual(activity.selectEvents(session.events, filters), []);
  activity.applyNext(session); activity.applyNext(session);
  assert.deepEqual(ids(activity.selectEvents(session.events, filters)), ['B02']);
  assert.equal(activity.matchingUpdates(session, filters)[0].type, 'Price drop');
});
test('schedule change enters a new inclusive time filter', () => {
  const session = make(), filters = { date: session.anchor, age: 18, startHour: 20, location: 'Bakersfield' };
  assert.deepEqual(activity.selectEvents(session.events, filters), []);
  for (let i = 0; i < 3; i++) activity.applyNext(session);
  assert.deepEqual(ids(activity.selectEvents(session.events, filters)), ['B03']);
});
test('reopened spots and moved venues reach the same session records used by details', () => {
  const session = make();
  for (let i = 0; i < 5; i++) activity.applyNext(session);
  assert.equal(session.events.find(event => event.id === 'B10').status, 'scheduled');
  assert.equal(session.events.find(event => event.id === 'B05').venue, 'Demo Family Arts Pavilion');
});
test('canceled saved event leaves discovery but retains an accessible saved activity notice', () => {
  const session = make();
  for (let i = 0; i < activity.updateCount; i++) activity.applyNext(session);
  const filters = { location: 'Bakersfield', date: activity.addDays(session.anchor, 1) };
  const options = { savedOnly: true, savedIds: ['B04'], personalizedOnly: true };
  const profile = { interests: ['Music'] };
  assert.deepEqual(activity.selectEvents(session.events, filters, profile, options), []);
  const notices = activity.matchingUpdates(session, filters, profile, options);
  assert.equal(notices.length, 1);
  assert.equal(notices[0].type, 'Canceled');
});
test('activity feed obeys location and personal interests', () => {
  const session = make();
  activity.applyNext(session);
  assert.deepEqual(activity.matchingUpdates(session, { location: 'Orange County' }).map(update => update.eventId), ['O01']);
  assert.equal(activity.matchingUpdates(session, { location: 'Bakersfield' }, { interests: ['Arts'] }, { personalizedOnly: true }).length, 0);
});
test('simulation exhausts without duplicate events and restart creates clean independent state', () => {
  const session = make();
  for (let i = 0; i < 10; i++) activity.applyNext(session);
  assert.equal(session.step, activity.updateCount);
  assert.equal(session.events.filter(event => event.id === 'N01').length, 1);
  assert.equal(activity.applyNext(session), null);
  const restarted = make();
  assert.equal(restarted.step, 0);
  assert.equal(restarted.events.some(event => event.id === 'N01'), false);
  assert.equal(restarted.events.find(event => event.id === 'B04').status, 'scheduled');
});
