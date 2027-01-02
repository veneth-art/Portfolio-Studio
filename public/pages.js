/* Veneth Studio - behaviour for the static pages: sticky nav, mobile menu, scroll reveal, contact form. */
(function () {
  var d = document;
  d.documentElement.classList.add('js');

  // Sticky nav background. A 25px sentinel at the top of the page toggles
  // .stuck via IntersectionObserver, which avoids reading scrollY (and the
  // forced layout that comes with it) on load and on every scroll frame.
  var nav = d.getElementById('nav');
  if (nav) {
    if ('IntersectionObserver' in window) {
      var sentinel = d.createElement('div');
      sentinel.setAttribute('aria-hidden', 'true');
      sentinel.style.cssText =
        'position:absolute;top:0;left:0;width:1px;height:25px;pointer-events:none;';
      d.body.appendChild(sentinel);
      new IntersectionObserver(function (entries) {
        nav.classList.toggle('stuck', !entries[0].isIntersecting);
      }).observe(sentinel);
    } else {
      var navQueued = false;
      function syncNav() {
        var y = window.scrollY;
        nav.classList.toggle('stuck', y > 24);
      }
      window.addEventListener('scroll', function () {
        if (navQueued) return;
        navQueued = true;
        requestAnimationFrame(function () {
          navQueued = false;
          syncNav();
        });
      }, { passive: true });
      syncNav();
    }
  }

  // Mobile menu
  var burger = d.getElementById('burger');
  var menu = d.getElementById('nav-menu');
  var scrim = d.getElementById('nav-scrim');
  var mobileNav = window.matchMedia('(max-width: 860px)');
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var menuLinks = menu ? Array.prototype.slice.call(menu.querySelectorAll('a[href], button:not([disabled])')) : [];

  function menuIsOpen() { return !!(menu && menu.classList.contains('open')); }

  // Keep the off-screen drawer out of the tab order and the accessibility tree.
  function syncMenuA11y() {
    if (!menu || !burger) return;
    var offscreen = mobileNav.matches && !menuIsOpen();
    if ('inert' in menu) menu.inert = offscreen;
    if (offscreen) menu.setAttribute('aria-hidden', 'true');
    else menu.removeAttribute('aria-hidden');
  }

  function setMenu(open, keepFocus) {
    if (!burger || !menu) return;
    var wasOpen = menuIsOpen();
    if (open === wasOpen) { syncMenuA11y(); return; }
    burger.classList.toggle('open', open);
    menu.classList.toggle('open', open);
    if (scrim) scrim.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    d.body.style.overflow = open ? 'hidden' : '';
    syncMenuA11y();
    if (open) {
      if (menuLinks.length) menuLinks[0].focus();
    } else if (!keepFocus) {
      burger.focus();
    }
  }

  syncMenuA11y();
  if (burger) burger.addEventListener('click', function () { setMenu(!menuIsOpen()); });
  if (scrim) scrim.addEventListener('click', function () { setMenu(false); });
  if (menu) menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false, true); });
  d.addEventListener('keydown', function (e) {
    if (!menuIsOpen()) return;
    if (e.key === 'Escape') { setMenu(false); return; }
    if (e.key !== 'Tab' || !burger) return;
    // Focus trap: menu links then the burger, wrapping both directions.
    var stops = menuLinks.concat([burger]);
    var first = stops[0];
    var last = stops[stops.length - 1];
    if (e.shiftKey && d.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && d.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  if (mobileNav.addEventListener) {
    mobileNav.addEventListener('change', function () {
      if (!mobileNav.matches) setMenu(false, true);
      syncMenuA11y();
    });
  }

  // Scroll reveal (skipped entirely when the visitor prefers reduced motion)
  var items = d.querySelectorAll('[data-reveal]');
  if (reducedMotion.matches || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  // Contact form -> /api/contact
  var form = d.getElementById('contact-form');
  if (form) {
    var msg = d.getElementById('form-msg');
    var btn = form.querySelector('button[type="submit"]');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var fd = new FormData(form);
      var body = {
        name: fd.get('name'), email: fd.get('email'), phone: fd.get('phone'),
        project: fd.get('project'), message: fd.get('message'), website: fd.get('website'),
        turnstileToken: fd.get('cf-turnstile-response') || ''
      };
      btn.disabled = true; btn.setAttribute('aria-busy', 'true');
      msg.className = 'form-msg'; msg.textContent = 'Sending...';
      fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (res) {
          if (!res.ok) throw new Error(res.j.error || 'Something went wrong');
          form.reset();
          msg.className = 'form-msg ok';
          msg.textContent = 'Thank you! Your enquiry has been sent. I will get back to you shortly.';
        })
        .catch(function (err) {
          msg.className = 'form-msg err';
          msg.textContent = (err && err.message ? err.message : 'Could not send.') + ' You can also reach me on WhatsApp or email.';
        })
        .then(function () { btn.disabled = false; btn.removeAttribute('aria-busy'); });
    });
  }
})();
