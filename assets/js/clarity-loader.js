// Loads Microsoft Clarity only when there is an ID and the visitor accepted.
// No inline script or handlers: the CSP keeps script-src without 'unsafe-inline'.
// Written as initClarity(env) so tests can pass a fake window/document/storage.
(function (root) {
  var KEY = 'consent-analytics';
  var ID_RE = /^[a-z0-9]{6,20}$/i;
  var TEXT = {
    en: {
      title: 'Privacy',
      body: 'I use Microsoft Clarity to see how visitors use this site (clicks, scroll, session recordings). It only runs if you accept. Contact data is masked.',
      accept: 'Accept',
      reject: 'Reject',
      policy: 'Privacy policy',
      prefs: 'Privacy preferences'
    },
    es: {
      title: 'Privacidad',
      body: 'Uso Microsoft Clarity para ver cómo se usa este sitio (clics, scroll, grabaciones de sesión). Solo funciona si aceptas. Los datos de contacto se enmascaran.',
      accept: 'Aceptar',
      reject: 'Rechazar',
      policy: 'Política de privacidad',
      prefs: 'Preferencias de privacidad'
    }
  };

  function read(storage) {
    try { return storage.getItem(KEY); } catch (e) { return null; }
  }
  function write(storage, v) {
    try { storage.setItem(KEY, v); } catch (e) { /* storage blocked: stays off */ }
  }
  function clear(storage) {
    try { storage.removeItem(KEY); } catch (e) { /* ignore */ }
  }

  function optedOut(nav, win) {
    return nav.globalPrivacyControl === true ||
      nav.doNotTrack === '1' || nav.doNotTrack === 'yes' ||
      nav.msDoNotTrack === '1' || (win && win.doNotTrack === '1');
  }

  function lang(env) {
    var l = env.document.documentElement && env.document.documentElement.lang;
    var s = null;
    try { s = env.localStorage.getItem('lang'); } catch (e) { s = null; }
    l = s || l || 'en';
    return l === 'es' ? 'es' : 'en';
  }

  function inject(env, id) {
    var w = env.window, d = env.document;
    if (w.__clarityLoaded) return;
    w.__clarityLoaded = true;
    w.clarity = w.clarity || function () { (w.clarity.q = w.clarity.q || []).push(arguments); };
    w.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
    var run = function () {
      var s = d.createElement('script');
      s.async = true;
      s.src = 'https://www.clarity.ms/tag/' + id;
      d.head.appendChild(s);
    };
    if (typeof w.requestIdleCallback === 'function') w.requestIdleCallback(run, { timeout: 4000 });
    else w.setTimeout(run, 2000);
  }

  function el(d, tag, cls, text) {
    var n = d.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  function showBanner(env, id, onChoice) {
    var d = env.document;
    if (d.getElementById('consent-banner')) return;
    var t = TEXT[lang(env)];
    var box = el(d, 'div', 'consent');
    box.id = 'consent-banner';
    box.setAttribute('role', 'region');
    box.setAttribute('aria-label', t.title);
    box.setAttribute('tabindex', '-1');
    var p = el(d, 'p', 'consent-text', t.body + ' ');
    var a = el(d, 'a', null, t.policy);
    a.setAttribute('href', '/privacy.html');
    p.appendChild(a);
    var row = el(d, 'div', 'consent-actions');
    var yes = el(d, 'button', 'consent-btn', t.accept);
    var no = el(d, 'button', 'consent-btn', t.reject);
    yes.setAttribute('type', 'button');
    no.setAttribute('type', 'button');
    yes.addEventListener('click', function () { box.remove(); onChoice('accepted'); });
    no.addEventListener('click', function () { box.remove(); onChoice('rejected'); });
    row.appendChild(yes);
    row.appendChild(no);
    box.appendChild(p);
    box.appendChild(row);
    d.body.appendChild(box);
    return box;
  }

  function initClarity(env) {
    var w = env.window, id = w.CLARITY_ID;
    var api = { loaded: false };
    if (typeof id !== 'string' || !ID_RE.test(id)) return api;   // no ID: do nothing at all
    if (optedOut(env.navigator, w)) return api;                   // DNT / GPC: never load, never ask

    function choose(v) {
      write(env.localStorage, v);
      if (v === 'accepted') { inject(env, id); api.loaded = true; }
    }

    api.revoke = function () {
      clear(env.localStorage);
      var wasLoaded = !!w.__clarityLoaded;
      if (typeof w.clarity === 'function') { try { w.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' }); w.clarity('consent', false); } catch (e) { /* ignore */ } }
      if (wasLoaded && w.location && typeof w.location.reload === 'function') { w.location.reload(); return; }
      var b = showBanner(env, id, choose);
      if (b && typeof b.focus === 'function') b.focus();
    };

    var link = env.document.getElementById('privacy-prefs');
    if (link) {
      link.textContent = TEXT[lang(env)].prefs;
      link.hidden = false;
      link.addEventListener('click', function (e) {
        if (e && e.preventDefault) e.preventDefault();
        api.revoke();
      });
    }

    var saved = read(env.localStorage);
    if (saved === 'accepted') { inject(env, id); api.loaded = true; }
    else if (saved !== 'rejected') showBanner(env, id, choose);
    return api;
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { initClarity: initClarity, KEY: KEY };
  if (root && root.document) {
    var run = function () {
      initClarity({ window: root, document: root.document, localStorage: root.localStorage, navigator: root.navigator });
    };
    if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', run);
    else run();
  }
})(typeof window !== 'undefined' ? window : null);
