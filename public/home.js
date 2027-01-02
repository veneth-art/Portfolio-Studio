/* Veneth Studio - homepage behaviour (only public/index.html uses this).
   pages.js keeps sticky nav, mobile menu, scroll reveal; home.js handles
   accordion, googly eyes, home-contact-form, select placeholder, hero .in entrance. */
(function () {
  var d = document;
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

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
        // Read the height before mutating classes so layout is only computed once.
        var height = body ? body.scrollHeight : 0;
        row.classList.add('open');
        hdr.setAttribute('aria-expanded', 'true');
        if (body) {
          body.style.maxHeight = height + 'px';
        }
      }
    });
  });

  // ── googly eyes (two .ds-eyes instances: top + info) ──────────────────
  // Lazy: listeners, blink timers and geometry only run while an eyes block
  // is near the viewport on a fine-pointer device. Pointer moves are batched
  // into one rAF and geometry is cached until scroll/resize invalidates it.
  function trackEyes(container) {
    if (!container || reduceMotion) return;
    if (window.matchMedia && !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var eyes = Array.prototype.slice.call(container.querySelectorAll('.ds-eye'));
    if (!eyes.length) return;
    var pupils = eyes.map(function (eye) { return eye.querySelector('.ds-pupil'); });

    var active = false;
    var visible = !d.hidden;
    var rect = null;
    var centers = [];
    var dirty = true;
    var pointer = null;
    var moveQueued = false;
    var moveRaf = 0;
    var blinkTimers = [];

    function scheduleBlink(eye) {
      var t = setTimeout(function () {
        eye.classList.add('is-blinking');
        var off = setTimeout(function () { eye.classList.remove('is-blinking'); }, 120);
        blinkTimers.push(off);
        scheduleBlink(eye);
      }, 4000 + Math.random() * 2500);
      blinkTimers.push(t);
    }

    function startBlink() {
      if (blinkTimers.length || !active || !visible) return;
      eyes.forEach(scheduleBlink);
    }

    function stopBlink() {
      if (!blinkTimers.length) return;
      blinkTimers.forEach(clearTimeout);
      blinkTimers = [];
      eyes.forEach(function (eye) { eye.classList.remove('is-blinking'); });
    }

    function measure() {
      rect = container.getBoundingClientRect();
      centers = eyes.map(function (eye) {
        var er = eye.getBoundingClientRect();
        return { x: er.left + er.width / 2, y: er.top + er.height / 2, r: er.width };
      });
      dirty = false;
    }

    function apply() {
      moveQueued = false;
      if (!active || !pointer) return;
      if (dirty || !rect) measure();
      var px = pointer.x;
      var py = pointer.y;
      for (var i = 0; i < eyes.length; i += 1) {
        var pupil = pupils[i];
        if (!pupil) continue;
        var c = centers[i];
        var angle = Math.atan2(py - c.y, px - c.x);
        var dist = Math.min(c.r * 0.22, Math.hypot(px - c.x, py - c.y) / 12);
        pupil.style.transform =
          'translate(calc(-50% + ' + Math.cos(angle) * dist + 'px), calc(-50% + ' + Math.sin(angle) * dist + 'px))';
      }
    }

    function onMove(event) {
      if (!active) return;
      pointer = { x: event.clientX, y: event.clientY };
      if (moveQueued) return;
      moveQueued = true;
      moveRaf = requestAnimationFrame(apply);
    }

    function invalidate() {
      if (active) dirty = true;
    }

    function activate() {
      if (active) return;
      active = true;
      dirty = true;
      window.addEventListener('mousemove', onMove, { passive: true });
      window.addEventListener('scroll', invalidate, { passive: true });
      window.addEventListener('resize', invalidate, { passive: true });
      startBlink();
    }

    function deactivate() {
      if (!active) return;
      active = false;
      pointer = null;
      moveQueued = false;
      if (moveRaf) { cancelAnimationFrame(moveRaf); moveRaf = 0; }
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('scroll', invalidate);
      window.removeEventListener('resize', invalidate);
      stopBlink();
    }

    d.addEventListener('visibilitychange', function () {
      visible = !d.hidden;
      if (!visible) stopBlink();
      else startBlink();
    });

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i += 1) {
          if (entries[i].isIntersecting) activate();
          else deactivate();
        }
      }, { rootMargin: '120px 0px' });
      io.observe(container);
    } else {
      activate();
    }
  }

  trackEyes(d.querySelector('.ds-eyes-top'));
  trackEyes(d.querySelector('.ds-contact-info > .ds-eyes'));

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
        project: fd.get('project'), message: fd.get('message'), website: fd.get('website'),
        turnstileToken: fd.get('cf-turnstile-response') || ''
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
          if (msg) { msg.className = 'ds-form-status'; msg.textContent = ''; }
          form.hidden = true;
          if (success) { success.removeAttribute('hidden'); success.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' }); }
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
        form.hidden = false;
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
  // Reduced motion opts out entirely (the stylesheet defaults leave the card
  // static). Geometry is read lazily inside the animation frame and cached
  // until scroll, resize or ResizeObserver invalidates it; pointer events
  // only store coordinates and wake the frame.
  (function profileCardTilt() {
    var root = d.querySelector('.about-sec .profile-card');
    if (!root || reduceMotion) return;

    var strength = 10;
    var depth = 8;
    var size = { width: 0, height: 0 };
    var rect = null;
    var rectDirty = true;
    var enabled = false;
    var x = { p: 0, v: 0, target: 0 };
    var y = { p: 0, v: 0, target: 0 };
    var light = { p: 0, target: 0 };
    var raf = 0;
    var last = 0;
    var slowUntil = 0;
    var touchId = null;
    var introStarted = false;
    var pointer = null;
    var hasPointer = false;

    function clamp(value, min, max) { return Math.min(max, Math.max(min, value)); }

    function measure() {
      rect = root.getBoundingClientRect();
      size.width = root.offsetWidth;
      size.height = root.offsetHeight;
      rectDirty = false;
    }

    function write() {
      var tilt = Math.min(1, Math.sqrt(x.p * x.p + y.p * y.p));
      var style = root.style;
      style.setProperty('--pc-light-x', ((x.p + 1) * 0.5 * size.width).toFixed(1) + 'px');
      style.setProperty('--pc-light-y', ((y.p + 1) * 0.5 * size.height).toFixed(1) + 'px');
      style.setProperty('--pc-pointer-x', ((x.p + 1) * 50).toFixed(2) + '%');
      style.setProperty('--pc-pointer-y', ((y.p + 1) * 50).toFixed(2) + '%');
      style.setProperty('--pc-band-x', (50 + x.p * 15).toFixed(2) + '%');
      style.setProperty('--pc-band-y', (50 + y.p * 15).toFixed(2) + '%');
      style.setProperty('--pc-rotate-x', (y.p * strength).toFixed(3) + 'deg');
      style.setProperty('--pc-rotate-y', (-x.p * strength).toFixed(3) + 'deg');
      style.setProperty('--pc-shift-x', (x.p * depth).toFixed(2) + 'px');
      style.setProperty('--pc-shift-y', (y.p * depth).toFixed(2) + 'px');
      style.setProperty('--pc-reach', tilt.toFixed(4));
      style.setProperty('--pc-tilt', (tilt * light.p).toFixed(4));
      style.setProperty('--pc-active', light.p.toFixed(4));
    }

    function frame(now) {
      var dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      if (rectDirty || !rect) measure();
      if (hasPointer && pointer && rect && rect.width && rect.height) {
        x.target = clamp(((pointer.x - rect.left) / rect.width) * 2 - 1, -1, 1);
        y.target = clamp(((pointer.y - rect.top) / rect.height) * 2 - 1, -1, 1);
      }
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

    function release() {
      hasPointer = false;
      pointer = null;
      x.target = 0;
      y.target = 0;
      light.target = 0;
      slowUntil = 0;
      wake();
    }

    function onEnter(event) {
      if (!enabled || event.pointerType !== 'mouse') return;
      pointer = { x: event.clientX, y: event.clientY };
      hasPointer = true;
      light.target = 1;
      slowUntil = 0;
      wake();
    }
    function onMove(event) {
      if (!enabled) return;
      if (event.pointerType !== 'mouse' && event.pointerId !== touchId) return;
      pointer = { x: event.clientX, y: event.clientY };
      hasPointer = true;
      light.target = 1;
      slowUntil = 0;
      wake();
    }
    function onLeave(event) {
      if (event.pointerType === 'mouse') release();
    }
    function onDown(event) {
      if (!enabled || event.pointerType === 'mouse') return;
      touchId = event.pointerId;
      pointer = { x: event.clientX, y: event.clientY };
      hasPointer = true;
      light.target = 1;
      slowUntil = 0;
      wake();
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

    function invalidate() {
      if (enabled) rectDirty = true;
    }
    window.addEventListener('scroll', invalidate, { passive: true });
    window.addEventListener('resize', invalidate, { passive: true });
    if ('ResizeObserver' in window) {
      new ResizeObserver(invalidate).observe(root);
    }

    function startIntro() {
      if (introStarted) return;
      introStarted = true;
      x.p = 0.62;
      y.p = -0.55;
      light.p = 1;
      slowUntil = performance.now() + 1400;
      rectDirty = true;
      wake();
    }

    d.addEventListener('visibilitychange', function () {
      if (d.hidden) {
        if (raf) { cancelAnimationFrame(raf); raf = 0; }
        hasPointer = false;
        pointer = null;
        touchId = null;
        x.p = x.v = x.target = 0;
        y.p = y.v = y.target = 0;
        light.p = light.target = 0;
        if (size.width) write();
      } else if (enabled) {
        rectDirty = true;
      }
    });

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            enabled = true;
            rectDirty = true;
            startIntro();
          } else {
            enabled = false;
            hasPointer = false;
            pointer = null;
            touchId = null;
            x.target = 0;
            y.target = 0;
            light.target = 0;
            if (!raf) {
              x.p = x.v = 0;
              y.p = y.v = 0;
              light.p = 0;
              if (size.width) write();
            }
          }
        });
      }, { threshold: 0.25 });
      io.observe(root);
    } else {
      enabled = true;
      startIntro();
    }
  })();

  // ── projects scroll stack: sticky deck, scale/tilt/rotate, blur + dim ──
  // Port of src/components/ScrollStack.tsx using the project card settings
  // from src/App.tsx. The current static markup stays as-is; this upgrades
  // #project-stack into the same structure the React component renders.
  // DOM wiring happens once with no layout reads; geometry is measured only
  // while the stack is near the viewport (IntersectionObserver) and on
  // resize/ResizeObserver, then reused by the rAF scroll update.
  (function projectScrollStack() {
    var stack = d.getElementById('project-stack');
    if (!stack || reduceMotion) return;
    var slots = Array.prototype.slice.call(stack.children).filter(function (el) {
      return el.classList && el.classList.contains('project-slot');
    });
    if (!slots.length) return;

    var settings = {
      itemDistance: 100,
      itemStackDistance: 30,
      stackPosition: '18%',
      itemScale: 0.04,
      baseScale: 0.9,
      dimAmount: 0.45,
      blurAmount: 2,
      tiltAmount: 2,
      rotationAmount: 0.6,
      holdDistance: 220
    };

    // Build the ScrollStack DOM: inner wrapper, spacing between slots,
    // trailing hold area, and the per-card dim shade.
    var inner = d.createElement('div');
    inner.className = 'scroll-stack__inner';
    stack.classList.add('scroll-stack', 'scroll-stack--window');
    stack.insertBefore(inner, slots[0]);
    slots.forEach(function (slot, index) {
      var gap = settings.itemDistance - (slots.length - index) * settings.itemStackDistance;
      if (index > 0) {
        var spacer = d.createElement('div');
        spacer.setAttribute('aria-hidden', 'true');
        spacer.style.height = Math.max(0, gap) + 'px';
        spacer.style.marginTop = Math.min(0, gap) + 'px';
        inner.appendChild(spacer);
      }
      slot.setAttribute('data-stack-slot', '');
      slot.classList.add('scroll-stack__slot');
      slot.style.zIndex = String(index + 1);
      slot.style.marginBottom = (slots.length - 1 - index) * settings.itemStackDistance + 'px';
      inner.appendChild(slot);
      var card = slot.firstElementChild;
      if (card && !card.querySelector('.scroll-stack-card__shade')) {
        var shade = d.createElement('span');
        shade.className = 'scroll-stack-card__shade';
        shade.setAttribute('aria-hidden', 'true');
        card.appendChild(shade);
      }
    });
    var end = d.createElement('div');
    end.className = 'scroll-stack__end';
    end.setAttribute('aria-hidden', 'true');
    end.style.height = settings.holdDistance + 'px';
    inner.appendChild(end);

    function resolveOffset(value, size) {
      if (typeof value === 'number') return value;
      var text = String(value).trim();
      if (text.charAt(text.length - 1) === '%') return (parseFloat(text) / 100) * size;
      return parseFloat(text) || 0;
    }

    var cache = new Map();
    var frame = 0;
    var active = false;
    var needsMeasure = true;
    var entries = [];
    var heights = [];
    var points = [];
    var observer = null;

    function write(key, value, apply) {
      if (cache.get(key) === value) return false;
      cache.set(key, value);
      apply(value);
      return true;
    }

    // Sticky offsets leak into getBoundingClientRect, so flow positions are
    // sampled once per layout with stickiness lifted for that same frame.
    function measure(stackTop, offset) {
      var saved = [];
      for (var i = 0; i < slots.length; i += 1) {
        saved.push(slots[i].style.position);
        slots[i].style.position = 'static';
      }
      var scroll = window.scrollY;
      var tops = [];
      var nextHeights = [];
      for (var j = 0; j < slots.length; j += 1) {
        var r = slots[j].getBoundingClientRect();
        tops.push(r.top + scroll);
        nextHeights.push(r.height);
      }
      for (var k = 0; k < slots.length; k += 1) {
        slots[k].style.position = saved[k];
      }
      entries = tops.map(function (top, index) { return top - stackTop - index * offset; });
      heights = nextHeights;
      points = entries.slice();
      needsMeasure = false;
    }

    function update() {
      frame = 0;
      if (!active) return;
      var viewHeight = window.innerHeight;
      var stackTop = resolveOffset(settings.stackPosition, viewHeight);
      var offset = settings.itemStackDistance;
      if (needsMeasure || !heights.length) measure(stackTop, offset);

      for (var p = 0; p < slots.length; p += 1) {
        var slotEl = slots[p];
        var pin = Math.round(stackTop + p * offset) + 'px';
        write('pinTop' + p, pin, function (value) { slotEl.style.top = value; });
      }

      var scrollY = window.scrollY;

      // A card is "front" once its flow top reaches its sticky pin. Later cards
      // slide over it, so only cards below the front card get blurred/dimmed.
      var frontIndex = 0;
      for (var i = 0; i < slots.length; i += 1) {
        if (scrollY >= points[i] - 1) frontIndex = i;
      }

      // Blur/dim ramps up while the next card slides over the current one, so
      // the card on top always stays crisp.
      var dimStep = Math.min(Math.max(settings.dimAmount, 0), 1);
      slots.forEach(function (slot, index) {
        var card = slot.firstElementChild;
        if (!card) return;
        var depth = 0;
        if (index < frontIndex) {
          var coveredAt = points[index + 1];
          var span = Math.max(1, heights[index] * 0.72);
          depth = Math.max(0, Math.min(1, (scrollY - coveredAt) / span));
        }
        var lean = Math.min(depth, 1);
        var scale = Math.max(Math.min(settings.baseScale, 1), 1 - depth * settings.itemScale);
        var tilt = -lean * settings.tiltAmount;
        var turn = lean * settings.rotationAmount * (index % 2 ? -1 : 1);
        var blur = depth * settings.blurAmount;
        var dim = 1 - Math.pow(1 - dimStep, depth);
        var transform = depth < 0.0005 ? '' :
          'rotateX(' + tilt.toFixed(2) + 'deg) rotate(' + turn.toFixed(2) + 'deg) scale(' + scale.toFixed(4) + ')';
        write('transform' + index, transform, function (value) { card.style.transform = value; });
        write('filter' + index, blur > 0.01 ? 'blur(' + blur.toFixed(2) + 'px)' : '', function (value) {
          card.style.filter = value;
        });
        write('dim' + index, dim.toFixed(3), function (value) {
          card.style.setProperty('--scroll-stack-dim', value);
        });
      });
    }

    function schedule() {
      if (!active || frame) return;
      frame = requestAnimationFrame(update);
    }

    function onLayoutChange() {
      if (!active) return;
      needsMeasure = true;
      schedule();
    }

    function activate() {
      if (active) return;
      active = true;
      needsMeasure = true;
      window.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', onLayoutChange, { passive: true });
      if ('ResizeObserver' in window) {
        if (!observer) observer = new ResizeObserver(onLayoutChange);
        observer.observe(inner);
        slots.forEach(function (slot) { observer.observe(slot); });
      }
      schedule();
    }

    function deactivate() {
      if (!active) return;
      active = false;
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', onLayoutChange);
      if (observer) observer.disconnect();
      if (frame) { cancelAnimationFrame(frame); frame = 0; }
    }

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i += 1) {
          if (entries[i].isIntersecting) activate();
          else deactivate();
        }
      }, { rootMargin: '600px 0px' });
      io.observe(stack);
    } else {
      activate();
    }
  })();
})();
