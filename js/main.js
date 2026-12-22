(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* Mobile menu + services dropdown */
  const nav = $('#nav'), menuBtn = $('.menu-btn'), sub = $('.has-sub'), subBtn = $('.sub-btn');
  const setMenu = open => {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open && innerWidth <= 1080 ? 'hidden' : '';
  };
  const setSub = open => { sub.classList.toggle('open', open); subBtn.setAttribute('aria-expanded', open); };
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  subBtn.addEventListener('click', () => setSub(!sub.classList.contains('open')));
  $$('#nav a').forEach(a => a.addEventListener('click', () => { setMenu(false); setSub(false); }));
  document.addEventListener('click', e => { if (!sub.contains(e.target)) setSub(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { setSub(false); setMenu(false); } });
  addEventListener('resize', () => { if (innerWidth > 1080) setMenu(false); });

  /* Scroll spy */
  const links = $$('#nav a[href^="#"]');
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  ['home', 'about', 'mineral', 'environment', 'gallery', 'contact'].forEach(id => { const el = document.getElementById(id); if (el) spy.observe(el); });

  /* Count-up numbers */
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const counter = new IntersectionObserver((es, o) => es.forEach(e => {
    if (!e.isIntersecting) return;
    o.unobserve(e.target);
    const end = +e.target.dataset.count, t0 = performance.now(), dur = 1200;
    const tick = t => { const p = Math.min((t - t0) / dur, 1); e.target.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(tick); };
    if (!reduce) requestAnimationFrame(tick);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => counter.observe(el));

  /* Read more */
  $$('[data-fold]').forEach(btn => btn.addEventListener('click', () => {
    const box = document.getElementById(btn.dataset.fold), open = box.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
    btn.textContent = open ? 'Read Less' : 'Read More';
  }));

  /* Team bios */
  $$('[data-bio]').forEach(btn => btn.addEventListener('click', () => {
    const bio = document.getElementById(btn.dataset.bio), open = bio.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
    btn.textContent = open ? 'Read Less' : 'Read More';
  }));

  if (!document.getElementById("contact-form")) return;

  /* Image lightbox */
  const lb = $('#lightbox'), lbImg = $('img', lb);
  $$('[data-lightbox]').forEach(b => b.addEventListener('click', () => { lbImg.src = b.dataset.lightbox; lbImg.alt = b.dataset.alt; lb.showModal ? lb.showModal() : lb.setAttribute('open', ''); }));
  lb.addEventListener('click', e => { if (e.target === lb || e.target.closest('[data-close]')) lb.close(); });

  /* Contact form validation */
  const form = $('#contact-form'), ok = $('.ok', form);
  const msgs = { name: 'Enter your name (at least 2 characters).', email: 'Enter a valid email address, like name@company.com.', phone: 'Enter a phone number with 8 to 15 digits.', message: 'Tell us a little more (at least 10 characters).' };
  const check = f => {
    const valid = f.checkValidity(), label = f.closest('label');
    label.classList.toggle('bad', !valid);
    $('em', label).textContent = valid ? '' : msgs[f.name];
    return valid;
  };
  $$('input,textarea', form).forEach(f => { f.addEventListener('blur', () => check(f)); f.addEventListener('input', () => f.closest('label').classList.contains('bad') && check(f)); });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const fields = $$('input,textarea', form);
    const results = fields.map(check);
    if (results.includes(false)) { fields[results.indexOf(false)].focus(); return; }
    const d = Object.fromEntries(new FormData(form));
    const body = `Name: ${d.name}\nEmail: ${d.email}\nPhone: ${d.phone}\n\n${d.message}`;
    ok.hidden = false;
    location.href = `mailto:horizonemsllp@gmail.com?subject=${encodeURIComponent('Enquiry from ' + d.name)}&body=${encodeURIComponent(body)}`;
    form.reset();
  });
})();
