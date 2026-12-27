/* MaryMarii: Meta Pixel only after the visitor allows it.
   Used on the main site and shop pages only. Never include it on the kids' pages (scan, bingo, found). */
(function () {
  var PIXEL = '1587296701125893', KEY = 'mm-consent';
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function loadPixel() {
    if (window.fbq) return;
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0;
      t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s) }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', PIXEL);
    fbq('track', 'PageView');
    var pr = document.querySelector('[data-eur]'), b = document.querySelector('.buy [data-product]');
    if (pr && b) fbq('track', 'ViewContent', { content_ids: [b.dataset.product], content_type: 'product', value: parseFloat(pr.dataset.eur), currency: 'EUR' });
  }

  // Our own events. Meta gets them only after a Yes; GoatCounter counts without cookies.
  // Never pass an email address or any form text in here.
  window.mmTrack = function (name, data) {
    if (window.fbq) fbq('trackCustom', name, data || {});
    if (window.goatcounter && goatcounter.count) goatcounter.count({ path: 'event/' + name + ((data && data.content_name) ? '/' + data.content_name : ''), title: name, event: true });
  };

  // A Buy click is only a click: Payhip itself reports InitiateCheckout and Purchase with the same pixel,
  // so sending InitiateCheckout from here too would count it twice.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a || !window.fbq) return;
    var h = a.getAttribute('href') || '', m = h.match(/payhip\.com\/b\/(\w+)/);
    if (m) {
      var pr = (a.textContent || '').match(/€\s?\d+(?:\.\d+)?/g), page = document.querySelector('[data-eur]');
      var v = pr ? parseFloat(pr[pr.length - 1].replace(/[^\d.]/g, '')) : page ? parseFloat(page.dataset.eur) : 0;   // the last price is the one they pay, not the crossed-out one
      fbq('trackCustom', 'BuyClick', v ? { content_ids: [m[1]], value: v, currency: 'EUR' } : { content_ids: [m[1]] });
    } else if (/\.pdf($|\?)/i.test(h) && !/gift-card/i.test(h)) {
      fbq('trackCustom', 'DownloadClick', { content_name: h.split('/').pop() });   // the sign-up itself is the Lead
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
      set(v); d.remove(); removeEventListener('resize', place); removeEventListener('scroll', place); if (v === 'yes') loadPixel();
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

  window.mmConsent = function () { set(''); bar(); };
  function start() { var c = get(); if (c === 'yes') loadPixel(); else if (c !== 'no') {
    // first screen stays free: ask once the visitor starts to look around
    var ask = function () { if (scrollY < 250) return; removeEventListener('scroll', ask); bar(); };
    addEventListener('scroll', ask, { passive: true }); ask();
  } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
