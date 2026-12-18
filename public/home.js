/* Veneth Studio - homepage behaviour (only public/index.html uses this).
   pages.js keeps sticky nav, mobile menu, scroll reveal; home.js handles
   accordion, googly eyes, home-contact-form, select placeholder, hero .in entrance. */
(function () {
  var d = document;

  // ── hero .in entrance fallback (pages.js adds .is-visible on [data-reveal];
  //    hero entrance uses .in added here after load) ──────────────────────
  function heroIn() {
    var els = d.querySelectorAll(
      '.hero-badge, .hero-h1, .hero-para, .hero-btns, .hero-stats, .hero-right'
    );
    els.forEach(function (el) { el.classList.add('in'); });
  }
  if (document.readyState === 'loading') {
    d.addEventListener('DOMContentLoaded', heroIn);
  } else {
    heroIn();
  }

  // ── services accordion ────────────────────────────────────────────────
  d.querySelectorAll('.srv-hdr').forEach(function (hdr) {
    hdr.addEventListener('click', function () {
      var row = hdr.closest('.srv-row');
      var open = row.classList.contains('open');
      var body = row.querySelector('.srv-body');
      var tog = row.querySelector('.srv-tog');
      if (open) {
        row.classList.remove('open');
        hdr.setAttribute('aria-expanded', 'false');
        if (tog) tog.textContent = '+';
      } else {
        row.classList.add('open');
        hdr.setAttribute('aria-expanded', 'true');
        if (tog) tog.textContent = '\u2212';
        if (body) {
          // let CSS max-height transition drive open; set explicit height
          // so content is measurable if needed later
          body.style.maxHeight = body.scrollHeight + 'px';
        }
      }
    });
  });

  // ── googly eyes (two .ds-eyes instances: top + info) ──────────────────
  function trackEyes(container) {
    if (!container) return;
    var eyes = container.querySelectorAll('.ds-eye');
    if (!eyes.length) return;

    var blink = function (eye) {
      eye.classList.add('is-blinking');
      setTimeout(function () { eye.classList.remove('is-blinking'); }, 120);
    };
    var schedule = function (eye) {
      var t = setTimeout(function () {
        blink(eye);
        schedule(eye);
      }, 4000 + Math.random() * 2500);
      return t;
    };
    var timers = [];
    eyes.forEach(function (eye) { timers.push(schedule(eye)); });

    var move = function (e) {
      var rect = container.getBoundingClientRect();
      var cx = rect.left + rect.width / 2;
      var cy = rect.top + rect.height / 2;
      eyes.forEach(function (eye) {
        var er = eye.getBoundingClientRect();
        var ecx = er.left + er.width / 2;
        var ecy = er.top + er.height / 2;
        var angle = Math.atan2(e.clientY - ecy, e.clientX - ecx);
        var dist = Math.min(er.width * 0.22, Math.hypot(e.clientX - ecx, e.clientY - ecy) / 12);
        var pupil = eye.querySelector('.ds-pupil');
        if (pupil) {
          pupil.style.transform =
            'translate(calc(-50% + ' + Math.cos(angle) * dist + 'px), calc(-50% + ' + Math.sin(angle) * dist + 'px))';
        }
      });
    };
    window.addEventListener('mousemove', move, { passive: true });
    return function () {
      window.removeEventListener('mousemove', move);
      timers.forEach(function (t) { clearTimeout(t); });
    };
  }

  var stopTop = trackEyes(d.querySelector('.ds-eyes-top'));
  var stopInfo = trackEyes(d.querySelector('.ds-contact-info > .ds-eyes'));

  // ── home-contact-form → /api/contact ──────────────────────────────────
  var form = d.getElementById('home-contact-form');
  if (form) {
    var msg = d.getElementById('home-form-status');
    var success = d.getElementById('home-contact-success');
    var resetBtn = d.getElementById('home-contact-reset');
    var btn = form.querySelector('button[type="submit"]');
    var btnLabel = btn && btn.querySelector('.ds-btn-label');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var fd = new FormData(form);
      var body = {
        name: fd.get('name'), email: fd.get('email'), phone: fd.get('phone'),
        project: fd.get('project'), message: fd.get('message'), website: fd.get('website')
      };
      if (btn) { btn.disabled = true; btn.setAttribute('aria-busy', 'true'); }
      if (btnLabel) btnLabel.textContent = 'Sending…';
      if (msg) { msg.className = 'ds-form-status'; msg.textContent = 'Sending…'; }

      fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }; })
        .then(function (res) {
          if (!res.ok) throw new Error(res.j.error || 'Something went wrong');
          form.reset();
          var sel = form.querySelector('select.is-placeholder');
          if (sel) sel.classList.add('is-placeholder');
          if (msg) { msg.className = 'ds-form-status'; msg.textContent = 'Thank you! Your enquiry has been sent. We will get back to you within 24 hours.'; }
          if (success) { success.removeAttribute('hidden'); success.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
        })
        .catch(function (err) {
          if (msg) {
            msg.className = 'ds-form-status';
            msg.textContent = (err && err.message ? err.message : 'Could not send.') + ' You can also reach us on WhatsApp or email.';
          }
        })
        .then(function () {
          if (btn) { btn.disabled = false; btn.removeAttribute('aria-busy'); }
          if (btnLabel) btnLabel.textContent = 'Send Inquiry';
        });
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        if (success) success.setAttribute('hidden', '');
        if (msg) { msg.className = 'ds-form-status'; msg.textContent = ''; }
      });
    }

    // select placeholder styling
    var sel = form.querySelector('select');
    if (sel) {
      sel.addEventListener('change', function () {
        if (this.value) this.classList.remove('is-placeholder');
        else this.classList.add('is-placeholder');
      });
    }
  }
})();
