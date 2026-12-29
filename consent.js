/* MaryMarii: Meta Pixel only after the visitor allows it.
   Used on the main site and shop pages only. Never include it on the kids' pages (scan, bingo, found). */
(function () {
  var PIXEL = '1587296701125893', KEY = 'mm-consent';
  // Ads measurement is allowed on these grown-up pages only. Anything else (scan, bingo, found, free files) never loads it.
  var PLACES = /^\/(?:index\.html|(?:shop|contact|terms|privacy|teachers)(?:\/.*)?)?$/;
  if (!PLACES.test(location.pathname)) { window.mmTrack = window.mmConsent = function () {}; return; }
  var choice = null;
  function get() { try { return localStorage.getItem(KEY) || choice; } catch (e) { return choice; } }
  function set(v) { choice = v; try { localStorage.setItem(KEY, v); } catch (e) {} }
  function meta(kind, name, data) { if (window.fbq && get() === 'yes') fbq(kind, name, data || {}); }

  function loadPixel() {
    if (window.fbq || get() !== 'yes') return;
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0;
      t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s) }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    fbq.disablePushState = true;                 // opening the free form changes the address; that is not a new page view
    fbq('set', 'autoConfig', false, PIXEL);      // no automatic button, form or page-text capture
    fbq('init', PIXEL);
    meta('track', 'PageView');
    var pr = document.querySelector('[data-eur]'), b = document.querySelector('.buy [data-product]');
    if (pr && b) meta('track', 'ViewContent', { content_ids: [b.dataset.product], content_type: 'product', value: parseFloat(pr.dataset.eur), currency: 'EUR' });
  }
  // a No after a Yes: stop at once, clear Meta's cookies and reload, so the tag is really gone from the page
  function withdraw() {
    if (!window.fbq) return;
    fbq('consent', 'revoke');
    ['_fbp', '_fbc'].forEach(function (n) { ['', ';domain=.' + location.hostname.replace(/^www\./, '')].forEach(function (d) { document.cookie = n + '=;path=/;expires=Thu, 01 Jan 1970 00:00:00 GMT' + d; }); });
    location.reload();
  }
  addEventListener('storage', function (e) { if (e.key === KEY && e.newValue !== 'yes') withdraw(); });   // changed in another tab

  // Our own events. Meta gets them only after a Yes; GoatCounter counts without cookies.
  // Never pass an email address, form text or a page address in here.
  function count(path, title) { if (window.goatcounter && goatcounter.count) goatcounter.count({ path: 'event/' + path, title: title, event: true }); }
  window.mmTrack = function (name, data) {
    if (name === 'Lead') { meta('track', 'Lead', data); return; }     // GoatCounter has its own free-pages-signup
    meta('trackCustom', name, data);
    count(name + (data && data.content_name ? '/' + data.content_name : ''), name);
  };

  // One listener for all clicks. It never stops or delays the link itself.
  // Buy is only a click: Payhip itself reports InitiateCheckout and Purchase with the same pixel.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    var h = a.getAttribute('href') || '', m = h.match(/payhip\.com\/b\/(\w+)/), f = h.match(/free-page-(hedgehog|A-alligator)-(A4|Letter)\.pdf/);
    if (m) {
      var pr = (a.textContent || '').match(/€\s?\d+(?:\.\d+)?/g), page = document.querySelector('[data-eur]');
      var v = pr ? parseFloat(pr[pr.length - 1].replace(/[^\d.]/g, '')) : page ? parseFloat(page.dataset.eur) : 0;   // the last price is the one they pay, not the crossed-out one
      var where = a.closest('.bar,.st-bar') ? 'floating' : a.closest('.final') ? 'lower' : a.closest('.buy') && document.querySelector('[data-eur]') ? 'top' : 'other';
      var d = { content_ids: [m[1]], placement: where }; if (v) { d.value = v; d.currency = 'EUR'; }
      meta('trackCustom', 'BuyClick', d); count('BuyClick/' + m[1] + '/' + where, 'BuyClick ' + where);
    } else if (f) {
      meta('trackCustom', 'DownloadClick', { animal: f[1] === 'hedgehog' ? 'hedgehog' : 'alligator', size: f[2] });   // GoatCounter counts it as download/
    } else if (a.hasAttribute('data-bundle-after')) {
      window.mmTrack('BundleClick', { content_ids: ['fFsvI'] });
    }
  }, true);

  function bar() {
    if (document.getElementById('mm-consent')) return;
    var d = document.createElement('div');
    d.id = 'mm-consent';
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-label', 'Ad measurement');
    d.style.cssText = 'position:fixed;left:10px;right:10px;bottom:10px;z-index:50;max-width:560px;margin:0 auto;background:#fff;color:#1C2541;border:1px solid #D9E3F4;border-radius:16px;padding:8px 10px 8px 14px;font:13.5px/1.35 system-ui,sans-serif;box-shadow:0 8px 24px rgba(28,37,65,.18);display:flex;gap:10px;align-items:center';
    var b = 'font:inherit;font-weight:700;border-radius:999px;padding:8px 13px;min-height:44px;white-space:nowrap;cursor:pointer;background:#fff;color:#1C2541;border:2px solid #1C2541';
    d.innerHTML = '<span style="flex:1 1 auto;min-width:0">May we use a Meta cookie to measure our ads? <a href="/privacy/" style="color:inherit">Privacy</a></span>' +
      '<button type="button" data-v="no" style="' + b + '">No</button><button type="button" data-v="yes" style="' + b + '">Yes</button>';
    d.addEventListener('click', function (e) {
      var v = e.target.getAttribute && e.target.getAttribute('data-v'); if (!v) return;
      set(v); d.remove(); removeEventListener('resize', place); removeEventListener('scroll', place); if (v === 'yes') loadPixel(); else withdraw();
    });
    document.body.appendChild(d);
    // always sit above the Buy bar or the phone menu, never on top of them
    function place() {
      var top = innerHeight;
      [].forEach.call(document.querySelectorAll('.st-bar,.bar,.tabbar'), function (e) {
        if (getComputedStyle(e).position !== 'fixed') return;
        var r = e.getBoundingClientRect(); if (r.height && r.top < innerHeight && r.bottom > innerHeight - 40) top = Math.min(top, r.top - (e.className === 'tabbar' ? 24 : 0));
      });
      d.style.bottom = (innerHeight - top + 10) + 'px';
    }
    place(); setTimeout(place, 600); addEventListener('resize', place); addEventListener('scroll', place, { passive: true });
    addEventListener('mm-bar', function () { setTimeout(place, 340); });
  }

  window.mmConsent = function () { bar(); };     // the earlier choice stays until they pick again
  function start() { var c = get(); if (c === 'yes') loadPixel(); else if (c !== 'no') {
    // first screen stays free: ask once the visitor starts to look around
    var ask = function () { if (scrollY < 250) return; removeEventListener('scroll', ask); bar(); };
    addEventListener('scroll', ask, { passive: true }); ask();
  } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
