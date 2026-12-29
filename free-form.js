/* MaryMarii: the free pages form. One file for the home pop-up and the product pages.
   There is no server of our own: the form asks MailerLite, and MailerLite's automation "Free pages" sends the email.
   "success" from MailerLite only means the request was accepted, NOT that an email was sent, so we never say "sent".
   Never put the email address or MailerLite's reply in any count or log. */
window.mmFreeForm = function (o) {
  var URL = 'https://assets.mailerlite.com/jsonp/2853616/forms/206221804399756473/subscribe', WAIT = 12000;
  var form = o.form, done = o.done, err = o.err, btn = o.btn, input = form.email, label = btn.textContent, busy = false, counted = false, used = false;
  var note = done.querySelector('.ff-note'), again = done.querySelector('.ff-again');
  var BAD = "That doesn't look like a full email address. Please check it, for example name@mail.com.";
  var ASKED = 'Email requested. You can download now.', FAILED = "We couldn't send the email. Download below or try again.";

  function error(t) { err.textContent = t; err.style.display = t ? 'block' : 'none'; if (t) { input.setAttribute('aria-invalid', 'true'); input.focus(); } else input.removeAttribute('aria-invalid'); }
  // only where the form is and a short code: requested, rejected, timeout, offline, badreply
  function outcome(code) { if (window.goatcounter && goatcounter.count) goatcounter.count({ path: 'free-form/' + o.place + '/' + code, title: 'Free form: ' + code, event: true }); }
  function ready(ok) {
    form.style.display = 'none'; done.style.display = 'block';
    note.textContent = ok ? ASKED : FAILED; again.hidden = ok; done.classList.toggle('failed', !ok);
    done.querySelector('a[download]').focus();
  }
  o.opened = function () { if (used) return; used = true; if (window.mmTrack) mmTrack('FreeFormOpen', { content_name: o.place }); };
  again.addEventListener('click', function () { done.style.display = 'none'; form.style.display = ''; input.focus(); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (busy) return;                                   // double taps send one request
    var email = input.value.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { error(BAD); return; }
    error(''); busy = true; btn.disabled = true; btn.textContent = 'One moment…';
    var fd = new FormData(); fd.append('fields[email]', email);
    if (form.optin.checked) fd.append('gdpr[]', 'Email');   // offers only after a tick; the free pages never depend on it
    fd.append('ml-submit', '1'); fd.append('anticsrf', 'true');
    var over = false, stop = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { finish('timeout'); if (stop) stop.abort(); }, WAIT);
    function finish(code) {
      if (over) return; over = true; clearTimeout(timer); busy = false; btn.disabled = false; btn.textContent = label;
      outcome(code); ready(code === 'requested');
      if (code !== 'requested' || counted) return; counted = true;
      if (window.mmTrack) mmTrack('Lead', { content_name: 'free-pages' });
      if (window.goatcounter && goatcounter.count) goatcounter.count({ path: 'free-pages-signup' + (o.place === 'home' ? '' : '/' + o.place), title: 'Free pages requested', event: true });
    }
    fetch(URL, stop ? { method: 'POST', body: fd, signal: stop.signal } : { method: 'POST', body: fd }).then(function (r) {
      return r.json().then(function (j) { finish(j && j.success === true ? 'requested' : 'rejected'); }, function () { finish('badreply'); });
    }, function () { finish('offline'); });
  });
  return o;
};
