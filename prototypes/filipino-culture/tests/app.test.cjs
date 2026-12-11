// Run real app handlers against lightweight DOM stubs. This verifies wiring and
// persistence without claiming browser layout or accessibility certification.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const base = path.resolve(__dirname, '..');
function boot(initialStorage = {}, storageBlocked = false) {
  class Element {
    constructor(id) { this.id = id; this.value = ''; this.checked = false; this.hidden = false; this.listeners = {}; this.dataset = {}; this.classList = { toggle() {} }; this.validity = { valid: true }; this.attributes = {}; }
    set innerHTML(value) {
      this.html = value;
      if (this.id === 'personal-interests') this.inputs = [...value.matchAll(/<input[^>]*value="([^"]+)"([^>]*)>/g)].map(match => ({ value: match[1], checked: match[2].includes('checked') }));
    }
    get innerHTML() { return this.html || ''; }
    addEventListener(name, callback) { (this.listeners[name] ||= []).push(callback); }
    emit(name, event = {}) { for (const handler of this.listeners[name] || []) handler(event); }
    setAttribute(name, value) { this.attributes[name] = value; }
    removeAttribute(name) { delete this.attributes[name]; }
    querySelectorAll(selector) { return (this.inputs || []).filter(input => selector !== 'input:checked' || input.checked); }
    querySelector() { return { before() {}, focus() {} }; }
    showModal() { this.open = true; }
    close() { this.open = false; }
    focus() {}
    reset() {}
  }
  const html = fs.readFileSync(path.join(base, 'index.html'), 'utf8');
  const elements = new Map([...html.matchAll(/\bid="([^"]+)"/g)].map(match => [match[1], new Element(match[1])]));
  const $ = id => { assert.ok(elements.has(id), 'Missing element #' + id); return elements.get(id); };
  $('location').value = 'Bakersfield';
  const nav = ['discover', 'team'].map(view => { const element = new Element(view + '-nav'); element.dataset.view = view; return element; });
  const document = { hidden: false, getElementById: $, querySelectorAll: selector => selector === '[data-view]' ? nav : [], createElement: () => new Element('created') };
  const stored = new Map(Object.entries(initialStorage));
  const localStorage = { getItem(key) { if (storageBlocked) throw new Error('Blocked'); return stored.get(key) || null; }, setItem(key, value) { if (storageBlocked) throw new Error('Blocked'); stored.set(key, value); } };
  let timer = null;
  const context = vm.createContext({ document, localStorage, Intl, Date, Alpas: require('../engine.js'), AlpasActivity: require('../activity.js'), AlpasCopy: require('../bilingual.js'), setInterval(callback, delay) { assert.equal(delay, 30000); timer = callback; return 1; }, clearInterval() { timer = null; } });
  vm.runInContext(fs.readFileSync(path.join(base, 'app.js'), 'utf8'), context);
  return { $, stored, document, evaluate: code => vm.runInContext(code, context), tick() { if (timer) timer(); } };
}
test('app starts with upcoming fixtures and manual updates refresh cards and feed', () => {
  const app = boot();
  assert.match(app.$('demo-period').textContent, /Fictional demo events/);
  app.$('next-update').emit('click');
  assert.match(app.$('events').innerHTML, /data-event="N01"/);
  assert.match(app.$('activity-feed').innerHTML, /New event/);
  assert.equal(app.evaluate('demoSession.step'), 1);
});
test('interest handlers persist preferences and save handlers drive saved-only results', () => {
  const app = boot();
  app.$('personal-interests').inputs.find(input => input.value === 'Arts').checked = true;
  app.$('personal-interests').emit('change');
  assert.deepEqual(JSON.parse(app.stored.get('alpas.profile.v1')), { interests: ['Arts'] });
  assert.equal(app.$('personalized-only').checked, true);
  assert.match(app.$('events').innerHTML, /data-event="B02"/);
  assert.ok(!app.$('events').innerHTML.includes('data-event="B03"'));
  const button = { dataset: { save: 'B02' } };
  app.$('events').emit('click', { target: { closest: selector => selector === '[data-save]' ? button : null } });
  assert.deepEqual(JSON.parse(app.stored.get('alpas.saved.v1')), ['B02']);
  app.$('saved-only').checked = true; app.$('saved-only').emit('change');
  assert.match(app.$('events').innerHTML, /data-event="B02"/);
  assert.ok(!app.$('events').innerHTML.includes('data-event="B10"'));
  const restored = boot(Object.fromEntries(app.stored));
  assert.equal(restored.$('personal-interests').inputs.find(input => input.value === 'Arts').checked, true);
  assert.equal(restored.$('saved-count').textContent, '1 saved');
});
test('auto updates pause in a hidden tab and stop after the finite sequence', () => {
  const app = boot();
  app.$('toggle-updates').emit('click');
  app.document.hidden = true; app.tick();
  assert.equal(app.evaluate('demoSession.step'), 0);
  app.document.hidden = false; app.tick();
  assert.equal(app.evaluate('demoSession.step'), 1);
  for (let index = 0; index < 10; index++) app.tick();
  assert.equal(app.evaluate('demoSession.step'), 6);
  assert.equal(app.$('next-update').disabled, true);
  assert.equal(app.$('toggle-updates').attributes['aria-pressed'], 'false');
  app.$('restart-updates').emit('click');
  assert.equal(app.evaluate('demoSession.step'), 0);
  assert.equal(app.$('next-update').disabled, false);
});
test('canceled activity opens current details while storage denial remains usable', () => {
  const app = boot({}, true);
  for (let index = 0; index < 6; index++) app.$('next-update').emit('click');
  const button = { dataset: { updateEvent: 'B04' } };
  app.$('activity-feed').emit('click', { target: { closest: selector => selector === '[data-update-event]' ? button : null } });
  assert.equal(app.$('event-dialog').open, true);
  assert.match(app.$('event-detail').innerHTML, /Canceled/);
  assert.ok(!app.$('events').innerHTML.includes('data-event="B04"'));
  app.$('clear-personalization').emit('click');
  assert.match(app.$('preference-note').textContent, /unavailable/);
});
