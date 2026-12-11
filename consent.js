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
  }

  // Buy clicks and free page downloads, only once the pixel is allowed
  document.addEventListener('click', function (e) {
    if (!window.fbq) return;
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    var h = a.getAttribute('href') || '';
    if (/payhip\.com\/b\//.test(h)) {
      var m = (a.textContent || '').match(/€\s?(\d+(?:\.\d+)?)/);
      fbq('track', 'InitiateCheckout', m ? { value: parseFloat(m[1]), currency: 'EUR' } : {});
    } else if (/\.pdf($|\?)/i.test(h) && !/gift-card/i.test(h)) {
      fbq('track', 'Lead', { content_name: h.split('/').pop() });
    }
  }, true);

  function bar() {
    if (document.getElementById('mm-consent')) return;
    var d = document.createElement('div');
    d.id = 'mm-consent';
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-label', 'Ad measurement');
    d.style.cssText = 'position:fixed;left:16px;right:16px;bottom:16px;z-index:50;max-width:560px;margin:0 auto;background:#1C2541;color:#fff;border-radius:18px;padding:16px 18px;font:15px/1.45 system-ui,sans-serif;box-shadow:0 12px 32px rgba(0,0,0,.25);display:flex;flex-wrap:wrap;gap:12px;align-items:center';
    d.innerHTML = '<span style="flex:1 1 280px">Hi! We&#39;re a small family shop. May we use a Meta cookie to see which of our Facebook and Instagram ads brought you here? It helps us spend less on ads. Nothing is ever tracked on the kids&#39; magic camera pages. Thank you for helping us make more pages that bring joy to kids and parents. &#10084;&#65039; <a href="/privacy/" style="color:inherit">Privacy policy</a></span>' +
      '<span style="display:flex;gap:8px"><button type="button" data-v="no" style="font:inherit;font-weight:700;background:transparent;color:#fff;border:2px solid #fff;border-radius:999px;padding:9px 16px;min-height:44px;cursor:pointer">No thanks</button>' +
      '<button type="button" data-v="yes" style="font:inherit;font-weight:700;background:#FF5A3C;color:#fff;border:0;border-radius:999px;padding:9px 18px;min-height:44px;cursor:pointer">Yes, that&#39;s fine</button></span>';
    d.addEventListener('click', function (e) {
      var v = e.target.getAttribute && e.target.getAttribute('data-v'); if (!v) return;
      set(v); d.remove(); if (v === 'yes') loadPixel();
    });
    document.body.appendChild(d);
  }

  window.mmConsent = function () { set(''); bar(); };
  function start() { var c = get(); if (c === 'yes') loadPixel(); else if (c !== 'no') bar(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
