/* Site behaviour: theme toggle, mobile menu, email links, contact form. */
(function () {
  'use strict';

  var root = document.documentElement;

  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- Theme toggle ---------- */
  function currentTheme() {
    if (root.dataset.theme) return root.dataset.theme;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  document.querySelectorAll('.theme-toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  });

  /* ---------- Mobile menu ---------- */
  var navToggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (navToggle && nav) {
    navToggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.focus();
      }
    });
  }

  /* ---------- Email address ----------
     The address is stored in two halves (data-user / data-domain)
     and only joined here, so simple scrapers don't see it. */
  function emailFrom(el) {
    return el.getAttribute('data-user') + '@' + el.getAttribute('data-domain');
  }

  document.querySelectorAll('[data-email]').forEach(function (el) {
    var addr = emailFrom(el);
    el.textContent = addr;
    if (el.tagName === 'A') el.href = 'mailto:' + addr;
  });

  document.querySelectorAll('.copy-btn').forEach(function (btn) {
    btn.hidden = false;
    btn.addEventListener('click', function () {
      var src = document.querySelector('[data-email]');
      if (!src) return;
      var addr = emailFrom(src);
      var done = function () {
        btn.textContent = 'Copied!';
        setTimeout(function () { btn.textContent = 'Copy'; }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(addr).then(done, function () { window.prompt('Copy this address:', addr); });
      } else {
        window.prompt('Copy this address:', addr);
      }
    });
  });

  /* ---------- Contact form → visitor's email app ---------- */
  var form = document.getElementById('contact-form');
  if (!form) return;

  var status = document.getElementById('form-status');
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function setError(field, message) {
    var err = document.getElementById(field.id + '-error');
    if (message) {
      field.setAttribute('aria-invalid', 'true');
      if (err) err.textContent = message;
    } else {
      field.removeAttribute('aria-invalid');
      if (err) err.textContent = '';
    }
    return !message;
  }

  function validate() {
    var ok = true;
    var name = form.elements.name;
    var email = form.elements.email;
    var message = form.elements.message;

    ok = setError(name, name.value.trim() ? '' : 'Please add your name.') && ok;
    ok = setError(email,
      !email.value.trim() ? 'Please add your email so I can reply.' :
      !EMAIL_RE.test(email.value.trim()) ? 'That email address doesn’t look quite right.' : '') && ok;
    ok = setError(message, message.value.trim().length >= 10 ? '' : 'Please write a short message (at least 10 characters).') && ok;
    return ok;
  }

  ['name', 'email', 'message'].forEach(function (n) {
    form.elements[n].addEventListener('input', function () {
      if (this.getAttribute('aria-invalid') === 'true') validate();
    });
  });

  // Builds the mailto: link. Exposed for testing as window.buildMailto.
  function buildMailto(to, data) {
    var subject = data.subject.trim() || ('Hello from ' + data.name.trim());
    var body =
      data.message.trim().replace(/\r?\n/g, '\r\n') + '\r\n\r\n' +
      '—\r\n' +
      data.name.trim() + '\r\n' +
      data.email.trim() + '\r\n' +
      '(Sent from the contact form on ' + window.location.host + ')';
    return 'mailto:' + to +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(body);
  }
  window.buildMailto = buildMailto;

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate()) {
      var firstBad = form.querySelector('[aria-invalid="true"]');
      if (firstBad) firstBad.focus();
      return;
    }
    var to = emailFrom(form);
    var href = buildMailto(to, {
      name: form.elements.name.value,
      email: form.elements.email.value,
      subject: form.elements.subject.value,
      message: form.elements.message.value
    });

    window.location.href = href;

    if (status) {
      status.hidden = false;
      status.innerHTML = '';
      status.appendChild(document.createTextNode(
        'Your email app should open with your message ready to send. ' +
        'Nothing happened? Copy your message and email me directly at '));
      var a = document.createElement('a');
      a.href = 'mailto:' + to;
      a.textContent = to;
      status.appendChild(a);
      status.appendChild(document.createTextNode('.'));
    }
  });
})();
