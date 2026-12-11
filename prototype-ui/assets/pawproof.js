/* PawProof: ribbon, drawer, view switch, lead form and email deep link.
   Contract: docs/design/PAWPROOF_SPEC.md, sections 4.1 and 5.
   Without <dialog> support the ribbon stays a plain link to pawproof.html. */
(function () {
  'use strict';

  var tab = document.getElementById('pp-tab');
  var dialog = document.getElementById('pp-drawer');
  if (!tab || !dialog || !window.HTMLDialogElement || typeof dialog.showModal !== 'function') { return; }

  var root = document.documentElement;
  var body = document.getElementById('pp-body');
  var CLOSE_FALLBACK_MS = 250;
  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];
  var MSG = {
    reach: 'Please add a phone number or an email so we can reach you.',
    phone: 'Enter a 10 digit phone number.',
    failed: "This didn't send. Please call 1.800.732.5856 or email sales@raptns.com.",
    thanks: function (name) { return 'Thanks, ' + name + '. Our sales team will be in touch shortly.'; }
  };

  /* Hidden field values written into the form once it is loaded. */
  var tracking = { page_url: location.pathname + location.search };
  var loading = null;
  var closing = false;

  /* ---------- content ---------- */

  function form() { return document.getElementById('pp-form'); }
  function field(name) { return form().elements[name]; }
  function setField(name, value) { field(name).value = value; }

  /* Fetch pawproof.html once and move its #pp-content into the drawer. */
  function load() {
    if (!loading) {
      loading = fetch('pawproof.html').then(function (res) {
        if (!res.ok) { throw new Error('pawproof.html ' + res.status); }
        return res.text();
      }).then(adopt);
    }
    return loading;
  }

  function adopt(html) {
    var content = new DOMParser().parseFromString(html, 'text/html').getElementById('pp-content');
    if (!content) { throw new Error('pawproof.html has no #pp-content'); }
    body.appendChild(document.adoptNode(content));
    wireContent();
    Object.keys(tracking).forEach(function (name) { setField(name, tracking[name]); });
  }

  function wireContent() {
    Array.prototype.forEach.call(body.querySelectorAll('[data-pp-view]'), function (control) {
      control.addEventListener('click', function (e) {
        e.preventDefault();
        showView(control.getAttribute('data-pp-view'));
      });
    });
    form().addEventListener('submit', onSubmit);
    form().addEventListener('input', clearContactErrors);
    field('phone').addEventListener('input', formatPhoneField);
  }

  /* ---------- views ---------- */

  function showView(view) {
    document.getElementById('pp-ad').hidden = view !== 'ad';
    document.getElementById('pp-form-view').hidden = view !== 'form';
    body.scrollTop = 0;
    if (dialog.open) { focusView(view); }
  }

  function focusView(view) {
    (view === 'form' ? field('first_name') : document.getElementById('pp-title')).focus();
  }

  /* ---------- open and close ---------- */

  function open(view, source) {
    load().then(function () {
      setField('source', source);
      showView(view);
      if (!dialog.open) {
        lockScroll();
        dialog.showModal();
      }
      tab.setAttribute('aria-expanded', 'true');
      afterPaint(function () {
        dialog.classList.add('is-in');
        focusView(view);
      });
    }, function () {
      location.href = 'pawproof.html#static'; /* #static: the page must not redirect back here */
    });
  }

  function close() {
    if (!dialog.open || closing) { return; }
    closing = true;
    dialog.classList.remove('is-in');
    afterSlide(function () { if (closing) { dialog.close(); } });
  }

  /* Runs on every close, including a forced Esc close that skipped close(). */
  function onClosed() {
    closing = false;
    dialog.classList.remove('is-in');
    unlockScroll();
    tab.setAttribute('aria-expanded', 'false');
    tab.focus();
  }

  /* Two frames, so the off-screen start position is painted before the slide-in starts. */
  function afterPaint(fn) {
    requestAnimationFrame(function () { requestAnimationFrame(fn); });
  }

  /* Calls fn once, when the slide-out ends or after a fallback delay. */
  function afterSlide(fn) {
    var done = false;
    var timer = setTimeout(finish, CLOSE_FALLBACK_MS);
    dialog.addEventListener('transitionend', finish);
    function finish(e) {
      if (done || (e && e.target !== dialog)) { return; }
      done = true;
      clearTimeout(timer);
      dialog.removeEventListener('transitionend', finish);
      fn();
    }
  }

  function lockScroll() {
    var scrollbar = window.innerWidth - root.clientWidth;
    root.classList.add('pp-lock');
    if (scrollbar > 0) { root.style.paddingRight = scrollbar + 'px'; }
  }

  function unlockScroll() {
    root.classList.remove('pp-lock');
    root.style.paddingRight = '';
  }

  /* A click on the dialog element itself outside its box is a click on the backdrop. */
  function onDialogClick(e) {
    if (e.target !== dialog) { return; }
    var r = dialog.getBoundingClientRect();
    var inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (!inside) { close(); }
  }

  /* ---------- lead form ---------- */

  function clearContactErrors() {
    field('email').setCustomValidity('');
    field('phone').setCustomValidity('');
  }

  /* A pasted +1 country code is dropped: +1 800 555 1234 becomes (800) 555-1234. */
  function phoneDigits(value) {
    var d = value.replace(/[^0-9]/g, '');
    if (d.length === 11 && d.charAt(0) === '1') { d = d.slice(1); }
    return d.slice(0, 10);
  }

  /* Digits only, at most 10, shown as (000) 000-0000 while typing (owner request). */
  function formatPhone(d) {
    if (d.length === 0) { return ''; }
    if (d.length <= 3) { return '(' + d; }
    if (d.length <= 6) { return '(' + d.slice(0, 3) + ') ' + d.slice(3); }
    return '(' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6);
  }

  function formatPhoneField() {
    var phone = field('phone');
    phone.value = formatPhone(phoneDigits(phone.value));
  }

  function reject(input, message) {
    input.setCustomValidity(message);
    input.reportValidity();
  }

  function onSubmit(e) {
    e.preventDefault();
    var email = field('email');
    var phone = field('phone');
    clearContactErrors();
    if (!field('first_name').checkValidity() || !field('last_name').checkValidity()) { form().reportValidity(); return; }
    if (!email.value.trim() && !phone.value.trim()) { reject(email, MSG.reach); return; }
    if (phone.value.trim() && phoneDigits(phone.value).length !== 10) { reject(phone, MSG.phone); return; }
    if (!form().checkValidity()) { form().reportValidity(); return; }
    send();
  }

  function send() {
    var lead = form();
    var button = lead.querySelector('button[type="submit"]');
    button.disabled = true;
    window.RAP.postNetlify(lead).then(function () {
      lead.hidden = true;
      report(MSG.thanks(field('first_name').value.trim()));
    }, function () {
      button.disabled = false;
      report(MSG.failed);
    });
  }

  function report(text) {
    var done = document.getElementById('pp-form-done');
    done.textContent = text;
    done.hidden = false;
    done.focus();
  }

  /* ---------- ribbon and deep link ---------- */

  function enhanceRibbon() {
    tab.setAttribute('role', 'button');
    tab.setAttribute('aria-haspopup', 'dialog');
    tab.setAttribute('aria-controls', 'pp-drawer');
    tab.setAttribute('aria-expanded', 'false');
    tab.addEventListener('click', function (e) {
      e.preventDefault();
      open('ad', 'pawproof-ribbon');
    });
    tab.addEventListener('keydown', function (e) {
      if (e.key !== ' ' && e.key !== 'Enter') { return; }
      e.preventDefault();
      open('ad', 'pawproof-ribbon');
    });
  }

  /* Home only: ?pawproof=tell-me-more opens the form (email), ?pawproof=open the ad;
     the URL is then cleaned so a refresh does not reopen the drawer. */
  function openFromDeepLink() {
    if (!/(^|\/)(index\.html)?$/.test(location.pathname)) { return; }
    var params = new URLSearchParams(location.search);
    var mode = params.get('pawproof');
    if (mode !== 'tell-me-more' && mode !== 'open') { return; }
    UTM_KEYS.forEach(function (key) { tracking[key] = params.get(key) || ''; });
    history.replaceState(null, '', location.pathname);
    if (mode === 'tell-me-more') { open('form', 'pawproof-email'); } else { open('ad', 'pawproof-ribbon'); }
  }

  enhanceRibbon();
  dialog.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
  dialog.addEventListener('close', onClosed);
  dialog.addEventListener('click', onDialogClick);
  dialog.querySelector('[data-pp-close]').addEventListener('click', close);
  openFromDeepLink();
})();
