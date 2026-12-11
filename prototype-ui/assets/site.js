/* Risk Assurance Partners — shared behaviour: mobile menu, calculator, coverage tabs, contact form. */
(function () {
  'use strict';

  /* Refresh returns to the top of the home page (owner ruling, 2026-11-29). */
  try {
    var navEntry = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    var reloaded = navEntry ? navEntry.type === 'reload' : (performance.navigation && performance.navigation.type === 1);
    if (reloaded) {
      var path = location.pathname;
      var onHome = /(^|\/)(index\.html)?$/.test(path);
      if (!onHome) { location.replace('index.html'); return; }
      if ('scrollRestoration' in history) { history.scrollRestoration = 'manual'; }
      if (location.hash) { history.replaceState(null, '', path + location.search); }
      window.scrollTo(0, 0);
    }
  } catch (e) { /* leave the page as it is */ }

  /* Mobile menu: close on Esc and after a link is chosen. */
  var toggle = document.getElementById('navtoggle');
  if (toggle) {
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { toggle.checked = false; } });
    Array.prototype.forEach.call(document.querySelectorAll('.nav a'), function (a) {
      a.addEventListener('click', function () { toggle.checked = false; });
    });
  }

  /* Multi-Year vs Subscription over the same four years. Owner-supplied
     illustration: $300 retail, dealer keeps 75% ($225) and remits $75;
     70% of customers decline Multi-Year; Subscription pays the dealer $8
     per monthly payment for 48 payments, all starting on day one. */
  var calc = document.getElementById('calc');
  if (calc) {
    var MY_KEEP = 225, MY_REMIT = 75, ATTACH = 0.30, SUB_PAY = 8, SUB_PAYMENTS = 48;
    var plansEl = document.getElementById('c-plans');
    var shareEl = document.getElementById('c-share');
    var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
    var usd = function (n) { return '$' + num(n); };
    var set = function (id, v) { document.getElementById(id).textContent = v; };
    var render = function () {
      var plans = +plansEl.value, share = +shareEl.value;
      var nos = Math.round(plans / ATTACH - plans);
      var subs = Math.round(nos * share / 100);
      var my = plans * MY_KEEP, sb = subs * SUB_PAY * SUB_PAYMENTS;
      set('c-plans-o', num(plans));
      set('c-share-o', share + '%');
      set('c-nos', num(nos));
      set('c-subs', num(subs));
      set('c-my', usd(my));
      set('c-remit', usd(plans * MY_REMIT));
      set('c-sb', usd(sb));
      set('c-total', usd(my + sb));
    };
    [plansEl, shareEl].forEach(function (el) { el.addEventListener('input', render); });
    render();
  }

  /* Coverage tabs: one panel shown at a time; arrow keys move between tabs. */
  var cov = document.getElementById('cov');
  if (cov) {
    var tabs = Array.prototype.slice.call(cov.querySelectorAll('[role="tab"]'));
    var pick = function (tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) { tab.focus(); }
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(t, false); });
      t.addEventListener('keydown', function (e) {
        var n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null;
        if (n === null) { return; }
        e.preventDefault();
        pick(tabs[(n + tabs.length) % tabs.length], true);
      });
    });

    /* Coverage boxes: click to focus (arrow keys then scroll the list), or hold the mouse button and drag. */
    Array.prototype.forEach.call(cov.querySelectorAll('.cov__box'), function (box) {
      var drag = false, y0 = 0, s0 = 0;
      box.tabIndex = 0;
      box.addEventListener('pointerenter', function () {
        box.style.cursor = box.scrollHeight > box.clientHeight ? 'grab' : '';
      });
      box.addEventListener('pointerdown', function (e) {
        if (e.pointerType !== 'mouse' || e.button !== 0) { return; }
        var r = box.getBoundingClientRect();
        if (e.clientX - r.left > box.clientLeft + box.clientWidth) { return; } /* on the scroll bar */
        drag = true; y0 = e.clientY; s0 = box.scrollTop;
        box.setPointerCapture(e.pointerId);
      });
      box.addEventListener('pointermove', function (e) {
        if (drag) { box.scrollTop = s0 - (e.clientY - y0); }
      });
      var stop = function () { drag = false; };
      box.addEventListener('pointerup', stop);
      box.addEventListener('pointercancel', stop);
    });
  }

  /* Shared form helpers (Decision 051), also used by assets/pawproof.js. */
  var RAP = window.RAP = window.RAP || {};
  /* A phone number counts when it has 10 to 15 digits. */
  RAP.phoneOk = function (value) {
    var digits = value.replace(/[^0-9]/g, '');
    return digits.length >= 10 && digits.length <= 15;
  };
  /* Post a Netlify form in place; resolves on success, rejects otherwise. */
  RAP.postNetlify = function (form) {
    return fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(new FormData(form)).toString()
    }).then(function (r) {
      if (!r.ok) { throw new Error('send failed'); }
      return r;
    });
  };

  /* Contact form -> Netlify Forms. */
  var form = document.getElementById('contact-form');
  if (form) {
    var done = document.getElementById('contact-done');
    var phone = form.querySelector('[name="phone"]');
    phone.addEventListener('input', function () { phone.setCustomValidity(''); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!RAP.phoneOk(phone.value)) {
        phone.setCustomValidity('Enter a valid phone number (10–15 digits).');
        phone.reportValidity();
        return;
      }
      var btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      RAP.postNetlify(form).then(function () {
        form.hidden = true;
        done.textContent = 'Thank you — we received your message. The RAP team will follow up.';
        done.hidden = false;
      }).catch(function () {
        btn.disabled = false;
        done.textContent = 'Sorry — your message did not send. Please call 1.800.732.5856 or email sales@raptns.com.';
        done.hidden = false;
      });
    });
  }
})();
