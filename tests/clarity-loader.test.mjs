import test from 'node:test';
import assert from 'node:assert/strict';
import loader from '../assets/js/clarity-loader.js';

const { initClarity, KEY } = loader;

function fakeNode(tag) {
  const listeners = {};
  return {
    tagName: tag, children: [], attrs: {}, hidden: false, textContent: '', className: '',
    setAttribute(k, v) { this.attrs[k] = v; },
    appendChild(c) { this.children.push(c); c.parent = this; return c; },
    addEventListener(t, fn) { listeners[t] = fn; },
    click() { listeners.click && listeners.click({ preventDefault() {} }); },
    remove() { if (this.parent) this.parent.children = this.parent.children.filter((c) => c !== this); },
    focus() {},
  };
}

function setup({ id = 'abc123xyz', stored = null, nav = {}, lang = 'en' } = {}) {
  const store = new Map(stored ? [[KEY, stored]] : []);
  const localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, v),
    removeItem: (k) => store.delete(k),
  };
  const head = fakeNode('head');
  const body = fakeNode('body');
  const link = fakeNode('a');
  link.hidden = true;
  const document = {
    head, body, documentElement: { lang },
    createElement: fakeNode,
    getElementById(i) {
      if (i === 'privacy-prefs') return link;
      const all = [];
      (function walk(n) { n.children.forEach((c) => { if (c.id) all.push(c); walk(c); }); })(body);
      return all.find((c) => c.id === i) || null;
    },
  };
  const window = {
    CLARITY_ID: id,
    requestIdleCallback: (fn) => fn(),
    location: { reload() { window.reloaded = true; } },
  };
  const navigator = nav;
  const api = initClarity({ window, document, localStorage, navigator });
  const scripts = () => head.children.filter((c) => c.tagName === 'script');
  return { api, store, scripts, window, body, link };
}

test('(a) empty ID: no script and no banner', () => {
  const t = setup({ id: '', stored: 'accepted' });
  assert.equal(t.scripts().length, 0);
  assert.equal(t.body.children.length, 0);
});

test('(b) ID without consent: no script, banner shown', () => {
  const t = setup();
  assert.equal(t.scripts().length, 0);
  assert.equal(t.body.children.length, 1);
});

test('(c) rejected: no script', () => {
  const t = setup({ stored: 'rejected' });
  assert.equal(t.scripts().length, 0);
  assert.equal(t.body.children.length, 0);
});

test('(d) Do Not Track and Global Privacy Control: no script even if accepted', () => {
  assert.equal(setup({ stored: 'accepted', nav: { doNotTrack: '1' } }).scripts().length, 0);
  assert.equal(setup({ stored: 'accepted', nav: { globalPrivacyControl: true } }).scripts().length, 0);
});

test('(e) ID and accepted: exactly one script to www.clarity.ms', () => {
  const t = setup({ stored: 'accepted' });
  assert.equal(t.scripts().length, 1);
  assert.equal(t.scripts()[0].src, 'https://www.clarity.ms/tag/abc123xyz');
  assert.deepEqual([...t.window.clarity.q[0]], ['consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' }]);
});

test('(e2) accepting in the banner loads one script and saves the choice', () => {
  const t = setup();
  const banner = t.body.children[0];
  banner.children[1].children[0].click();
  assert.equal(t.scripts().length, 1);
  assert.equal(t.store.get(KEY), 'accepted');
});

test('(e3) a malformed ID is ignored', () => {
  assert.equal(setup({ id: 'x/../y', stored: 'accepted' }).scripts().length, 0);
});

test('(f) revoking deletes the key', () => {
  const t = setup({ stored: 'rejected' });
  assert.equal(t.store.get(KEY), 'rejected');
  t.link.click();
  assert.equal(t.store.has(KEY), false);
  assert.equal(t.body.children.length, 1, 'banner opens again');
});

test('(f2) revoking after load calls the consent API and reloads', () => {
  const t = setup({ stored: 'accepted' });
  const calls = [];
  t.window.clarity = (...a) => calls.push(a);
  t.api.revoke();
  assert.equal(t.store.has(KEY), false);
  assert.deepEqual(calls, [['consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' }], ['consent', false]]);
  assert.equal(t.window.reloaded, true);
});

test('footer link stays hidden when there is no ID', () => {
  assert.equal(setup({ id: '' }).link.hidden, true);
  assert.equal(setup().link.hidden, false);
});
