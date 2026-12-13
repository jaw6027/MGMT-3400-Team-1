(function (root) {
  'use strict';
  const engine = typeof module !== 'undefined' && module.exports ? require('./engine.js') : root.Alpas;
  const interests = ['Food', 'Arts', 'Family', 'Music', 'Outdoors', 'Community'];
  const copy = value => JSON.parse(JSON.stringify(value));
  function addDays(date, count) {
    const value = new Date(date + 'T12:00:00Z');
    value.setUTCDate(value.getUTCDate() + count);
    return value.toISOString().slice(0, 10);
  }
  function upcomingSaturday(reference) {
    const date = engine.localDate(reference);
    const day = new Date(date + 'T12:00:00Z').getUTCDay();
    // Always a future Saturday, even when today's fixtures would have started.
    return addDays(date, (6 - day + 7) % 7 || 7);
  }
  function pacificTimestamp(date, time) {
    const target = new Date(`${date}T${time}Z`).getTime();
    const formatter = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
    let guess = target;
    for (let pass = 0; pass < 3; pass++) {
      const parts = Object.fromEntries(formatter.formatToParts(new Date(guess)).filter(part => part.type !== 'literal').map(part => [part.type, part.value]));
      const local = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day), Number(parts.hour), Number(parts.minute), Number(parts.second));
      guess += target - local;
    }
    return new Date(guess).toISOString();
  }
  function normalizeProfile(profile) {
    return { interests: [...new Set((Array.isArray(profile?.interests) ? profile.interests : []).filter(value => interests.includes(value)))] };
  }
  function selectEvents(source, filters = {}, profile = {}, options = {}) {
    const selected = normalizeProfile(profile).interests;
    const saved = new Set(options.savedIds || []);
    return engine.search(filters, source).filter(event => (!options.personalizedOnly || !selected.length || selected.includes(event.interest)) && (!options.savedOnly || saved.has(event.id)));
  }
  function createSession(reference = new Date()) {
    const anchor = upcomingSaturday(reference);
    const dayOffset = (new Date(anchor + 'T12:00:00Z') - new Date('2026-11-28T12:00:00Z')) / 86400000;
    const events = copy(engine.events).map(event => ({ ...event,
      start: pacificTimestamp(addDays(event.start.slice(0, 10), dayOffset), event.start.slice(11, 19)),
      end: pacificTimestamp(addDays(event.end.slice(0, 10), dayOffset), event.end.slice(11, 19))
    }));
    return { anchor, events, step: 0, revision: 0, feed: [
      { id: 'initial-B01', eventId: 'B01', type: 'Listed', message: 'The food market is on the demo calendar. Entry is free; food purchases are separate.', sequence: 0 },
      { id: 'initial-O01', eventId: 'O01', type: 'Listed', message: 'A coastal community walk is open for discovery in Orange County.', sequence: 0 },
      { id: 'initial-V02', eventId: 'V02', type: 'Listed', message: 'A free neighborhood care morning is listed in Visalia.', sequence: 0 }
    ] };
  }
  const updateCount = 6;
  function applyNext(session) {
    if (session.step >= updateCount) return null;
    const find = id => session.events.find(event => event.id === id);
    let update;
    switch (session.step) {
      case 0: {
        const event = { ...copy(find('B01')), id: 'N01', title: 'Kain Tayo: Weekend Food Pop-up', venue: 'Demo Neighborhood Courtyard', price: 8, sponsored: false,
          start: pacificTimestamp(session.anchor, '11:00:00'), end: pacificTimestamp(session.anchor, '14:00:00'),
          description: 'A newly announced fictional Filipino food and makers pop-up. Admission is $8; food is purchased separately.' };
        session.events.push(event);
        update = { eventId: 'N01', type: 'New event', message: 'A new $8 food and makers pop-up has joined the calendar.' }; break;
      }
      case 1: find('B02').price = 12; update = { eventId: 'B02', type: 'Price drop', message: 'Workshop admission changed from $25 to $12. Budget searches now use the new price.' }; break;
      case 2: {
        const event = find('B03');
        event.start = pacificTimestamp(session.anchor, '20:00:00');
        update = { eventId: 'B03', type: 'Time changed', message: 'The dance social now starts at 8 PM Pacific instead of 7 PM. It still ends at 11 PM.' }; break;
      }
      case 3: find('B10').status = 'scheduled'; update = { eventId: 'B10', type: 'Spots reopened', message: 'The songwriting workshop is no longer sold out in this simulation.' }; break;
      case 4: find('B05').venue = 'Demo Family Arts Pavilion'; update = { eventId: 'B05', type: 'Venue changed', message: 'The family lantern workshop moved to Demo Family Arts Pavilion.' }; break;
      case 5: find('B04').status = 'canceled'; update = { eventId: 'B04', type: 'Canceled', message: 'The after-dark DJ night was canceled. It has been removed from discovery; this update remains visible.' }; break;
    }
    session.step++; session.revision++;
    find(update.eventId).lastUpdateType = update.type;
    update = { ...update, id: 'update-' + session.step, sequence: session.step };
    session.feed.unshift(update);
    return update;
  }
  function matchingUpdates(session, filters = {}, profile = {}, options = {}) {
    return session.feed.filter(update => {
      const event = session.events.find(item => item.id === update.eventId);
      if (!event) return false;
      // Keep cancellations visible without restoring them to discovery results.
      return selectEvents([{ ...event, status: 'scheduled' }], filters, profile, options).length > 0;
    });
  }
  const api = { interests, addDays, upcomingSaturday, pacificTimestamp, normalizeProfile, selectEvents, createSession, applyNext, matchingUpdates, updateCount };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.AlpasActivity = api;
})(globalThis);
