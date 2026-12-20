/* 987NES — first-party visit statistics (since 20.12.2026).
   No cookie, nothing stored in the browser, no third party: one small message to the project's own server
   (api.987nes.com) per page view and per click on a marked link. The server keeps a shortened IP address only.
   Fire-and-forget: if the server is down or unreachable, nothing happens and the site works exactly the same.
   Details: https://987nes.com/survivors/confidentialite/ */
(function () {
  'use strict';
  var ADRESSE = 'https://api.987nes.com/api/site/visite';
  try {
    if (!/^(www\.)?987nes\.com$/.test(location.hostname)) return;        // previews and copies send nothing
    if (document.visibilityState === 'prerender') return;
  } catch (e) { return; }

  function propre(v, motif, max) {
    v = String(v == null ? '' : v).toLowerCase().slice(0, max);
    return motif.test(v) ? v : '';
  }
  function envoyer(d) {
    try {
      var corps = JSON.stringify(d);
      if (corps.length > 1000) return;
      if (window.fetch) {
        // "no-cors" + text body: a simple request, no preflight, the answer is never read
        fetch(ADRESSE, { method: 'POST', mode: 'no-cors', credentials: 'omit', keepalive: true, body: corps })['catch'](function () {});
      } else if (navigator.sendBeacon) {
        navigator.sendBeacon(ADRESSE, corps);
      }
    } catch (e) {}
  }
  function chemin() {
    var p = String(location.pathname || '/').slice(0, 120);
    return /^\/[A-Za-z0-9\/_.-]*$/.test(p) ? p : '/';
  }

  function pageVue() {
    var d = { e: 'p', p: chemin() }, q = null, r = '';
    try { r = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) {}
    r = propre(r, /^[a-z0-9.-]{1,80}$/, 80);
    if (r && r !== location.hostname) d.r = r;
    try { q = new URLSearchParams(location.search); } catch (e) {}
    if (q) {
      var s = propre(q.get('utm_source'), /^[a-z0-9._-]{1,40}$/, 40),
          m = propre(q.get('utm_medium'), /^[a-z0-9._-]{1,40}$/, 40),
          c = propre(q.get('utm_campaign'), /^[a-z0-9._-]{1,40}$/, 40);
      if (s) d.s = s;
      if (m) d.m = m;
      if (c) d.c = c;
    }
    try { d.l = String(navigator.language || '').slice(0, 12); } catch (e) {}
    try { d.w = screen.width | 0; d.hh = screen.height | 0; } catch (e) {}
    envoyer(d);
  }

  /* clicks: a link with data-st="key" sends its key; any other link leaving the site sends "sortie-<host>" */
  function cleDuLien(a) {
    var k = a.getAttribute('data-st');
    if (k) return propre(k, /^[a-z0-9-]{1,40}$/, 40);
    try {
      var u = new URL(a.href, location.href);
      if (!/^https?:$/.test(u.protocol) || u.hostname === location.hostname) return '';
      return propre('sortie-' + u.hostname.replace(/^www\./, '').replace(/[^a-z0-9]+/gi, '-'), /^[a-z0-9-]{1,40}$/, 40);
    } catch (e) { return ''; }
  }
  function auClic(ev) {
    try {
      var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
      if (!a) return;
      var k = cleDuLien(a);
      if (k) envoyer({ e: 'c', p: chemin(), k: k });
    } catch (e) {}
  }

  try {
    document.addEventListener('click', auClic, true);
    document.addEventListener('auxclick', function (ev) { if (ev.button === 1) auClic(ev); }, true);
    // after the page has finished loading, so it never competes with the content
    if (document.readyState === 'complete') setTimeout(pageVue, 0);
    else window.addEventListener('load', function () { setTimeout(pageVue, 0); });
  } catch (e) {}
})();
