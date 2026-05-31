/* ============================================================
   Saphira — App behaviors
   Nav, mobile menu, scroll reveal, service-card tilt
   ============================================================ */
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Nav scrolled state ---------- */
  const nav = document.getElementById('nav');
  const onScroll = () => {
    if (window.scrollY > 24) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  const toggle = document.getElementById('nav-toggle');
  const closeMenu = () => nav.classList.remove('open');
  if (toggle) {
    toggle.addEventListener('click', () => nav.classList.toggle('open'));
  }
  document.querySelectorAll('.mobile-menu a[href^="#"]').forEach((a) =>
    a.addEventListener('click', closeMenu)
  );

  /* ---------- Scroll reveal ----------
     Visible by default. Hide only what's below the fold, then reveal on scroll. */
  const reveals = Array.from(document.querySelectorAll('.reveal'));
  const vh = () => window.innerHeight || document.documentElement.clientHeight;
  reveals.forEach((el) => {
    const r = el.getBoundingClientRect();
    const inView = r.top < vh() * 0.88 && r.bottom > 0;
    if (!inView) el.classList.add('pre');
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.remove('pre'); io.unobserve(en.target); }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -5% 0px' });
  reveals.forEach((el) => { if (el.classList.contains('pre')) io.observe(el); });

  // Failsafe: reveal anything that has scrolled into view even if the observer misses it.
  const failSafe = () => {
    document.querySelectorAll('.reveal.pre').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < vh() * 0.94 && r.bottom > 0) el.classList.remove('pre');
    });
  };
  window.addEventListener('scroll', failSafe, { passive: true });
  window.addEventListener('resize', failSafe, { passive: true });
  window.addEventListener('load', () => setTimeout(failSafe, 120));

  /* ---------- Service-card 3D tilt + glow ---------- */
  if (!reduce && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.svc-card').forEach((card) => {
      let raf;
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        card.style.setProperty('--mx', (x * 100) + '%');
        card.style.setProperty('--my', (y * 100) + '%');
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          card.style.transform =
            `perspective(900px) rotateY(${(x - 0.5) * 7}deg) rotateX(${(0.5 - y) * 7}deg) translateY(-6px)`;
        });
      });
      card.addEventListener('mouseleave', () => {
        cancelAnimationFrame(raf);
        card.style.transform = '';
      });
    });
  }

  /* ---------- Footer year ---------- */
  const yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();
})();
