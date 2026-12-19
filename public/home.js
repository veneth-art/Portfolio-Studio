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
      if (open) {
        row.classList.remove('open');
        hdr.setAttribute('aria-expanded', 'false');
        if (body) body.style.maxHeight = '';
      } else {
        row.classList.add('open');
        hdr.setAttribute('aria-expanded', 'true');
        if (body) {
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
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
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

  // ── about profile card: 3D tilt, parallax, pointer light (ported engine) ─
  (function profileCardTilt() {
    var root = d.querySelector('.about-sec .profile-card');
    if (!root) return;

    var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var strength = 10;
    var depth = 8;
    var size = { width: root.offsetWidth, height: root.offsetHeight };
    var x = { p: 0, v: 0, target: 0 };
    var y = { p: 0, v: 0, target: 0 };
    var light = { p: 0, target: 0 };
    var raf = 0;
    var last = 0;
    var slowUntil = 0;
    var touchId = null;
    var introStarted = false;

    function clamp(value, min, max) { return Math.min(max, Math.max(min, value)); }

    function write() {
      var angle = reduced ? 0 : strength;
      var tilt = Math.min(1, Math.sqrt(x.p * x.p + y.p * y.p));
      var style = root.style;
      style.setProperty('--pc-light-x', ((x.p + 1) * 0.5 * size.width).toFixed(1) + 'px');
      style.setProperty('--pc-light-y', ((y.p + 1) * 0.5 * size.height).toFixed(1) + 'px');
      style.setProperty('--pc-pointer-x', ((x.p + 1) * 50).toFixed(2) + '%');
      style.setProperty('--pc-pointer-y', ((y.p + 1) * 50).toFixed(2) + '%');
      style.setProperty('--pc-band-x', (50 + x.p * 15).toFixed(2) + '%');
      style.setProperty('--pc-band-y', (50 + y.p * 15).toFixed(2) + '%');
      style.setProperty('--pc-rotate-x', (y.p * angle).toFixed(3) + 'deg');
      style.setProperty('--pc-rotate-y', (-x.p * angle).toFixed(3) + 'deg');
      style.setProperty('--pc-shift-x', (x.p * (reduced ? 0 : depth)).toFixed(2) + 'px');
      style.setProperty('--pc-shift-y', (y.p * (reduced ? 0 : depth)).toFixed(2) + 'px');
      style.setProperty('--pc-reach', tilt.toFixed(4));
      style.setProperty('--pc-tilt', (tilt * light.p).toFixed(4));
      style.setProperty('--pc-active', light.p.toFixed(4));
    }

    function frame(now) {
      var dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      var slow = now < slowUntil;
      var stiffness = slow ? 24 : 120;
      var damping = slow ? 9 : 16;
      var steps = Math.max(1, Math.ceil(dt / (1 / 120)));
      var h = dt / steps;
      for (var i = 0; i < steps; i++) {
        var axes = [x, y];
        for (var a = 0; a < axes.length; a++) {
          var axis = axes[a];
          axis.v += (stiffness * (axis.target - axis.p) - damping * axis.v) * h;
          axis.p += axis.v * h;
        }
      }
      var tau = light.target > light.p ? 0.18 : slow ? 0.9 : 0.45;
      light.p += (light.target - light.p) * (1 - Math.exp(-dt / tau));
      write();
      var moving =
        Math.abs(x.target - x.p) > 0.0005 ||
        Math.abs(y.target - y.p) > 0.0005 ||
        Math.abs(x.v) > 0.0005 ||
        Math.abs(y.v) > 0.0005 ||
        Math.abs(light.target - light.p) > 0.002;
      if (moving) {
        raf = requestAnimationFrame(frame);
      } else {
        x.p = x.target;
        y.p = y.target;
        light.p = light.target;
        write();
        raf = 0;
      }
    }

    function wake() {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }

    function aim(nx, ny, on) {
      x.target = clamp(nx, -1, 1);
      y.target = clamp(ny, -1, 1);
      light.target = on === false ? 0 : 1;
      slowUntil = 0;
      wake();
    }

    function aimAt(event) {
      var rect = root.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      aim(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        ((event.clientY - rect.top) / rect.height) * 2 - 1
      );
    }

    function release() { aim(0, 0, false); }

    function onEnter(event) {
      if (event.pointerType === 'mouse') aimAt(event);
    }
    function onMove(event) {
      if (event.pointerType === 'mouse' || event.pointerId === touchId) aimAt(event);
    }
    function onLeave(event) {
      if (event.pointerType === 'mouse') release();
    }
    function onDown(event) {
      if (event.pointerType === 'mouse') return;
      touchId = event.pointerId;
      aimAt(event);
    }
    function onUp(event) {
      if (event.pointerId !== touchId) return;
      touchId = null;
      release();
    }

    root.addEventListener('pointerenter', onEnter);
    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerleave', onLeave);
    root.addEventListener('pointerdown', onDown);
    root.addEventListener('pointerup', onUp);
    root.addEventListener('pointercancel', onUp);

    function measure() {
      size.width = root.offsetWidth;
      size.height = root.offsetHeight;
      write();
    }
    if ('ResizeObserver' in window) {
      new ResizeObserver(measure).observe(root);
    } else {
      window.addEventListener('resize', measure, { passive: true });
    }

    function startIntro() {
      if (introStarted) return;
      introStarted = true;
      if (reduced) { write(); return; }
      x.p = 0.62;
      y.p = -0.55;
      light.p = 1;
      slowUntil = performance.now() + 1400;
      write();
      wake();
    }

    write();
    if (reduced || !('IntersectionObserver' in window)) {
      startIntro();
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          startIntro();
          io.disconnect();
        }
      });
    }, { threshold: 0.25 });
    io.observe(root);
  })();
})();
