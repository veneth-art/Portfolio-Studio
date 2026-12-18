/* Veneth Studio - behaviour for the static pages: sticky nav, mobile menu, scroll reveal, contact form. */
(function () {
  var d = document;
  d.documentElement.classList.add('js');

  // Sticky nav background
  var nav = d.getElementById('nav');
  function onScroll() { if (nav) nav.classList.toggle('stuck', window.scrollY > 24); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Mobile menu
  var burger = d.getElementById('burger');
  var menu = d.getElementById('nav-menu');
  var scrim = d.getElementById('nav-scrim');
  function setMenu(open) {
    if (!burger || !menu) return;
    burger.classList.toggle('open', open);
    menu.classList.toggle('open', open);
    if (scrim) scrim.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    d.body.style.overflow = open ? 'hidden' : '';
  }
  if (burger) burger.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
  if (scrim) scrim.addEventListener('click', function () { setMenu(false); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  if (menu) menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });

  // Scroll reveal
  var items = d.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-visible'); });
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
        project: fd.get('project'), message: fd.get('message'), website: fd.get('website')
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
