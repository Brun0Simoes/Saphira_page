/* ============================================================
   Saphira — Hero 3D interactivity (light theme)
   Soft pollen particle field + pointer parallax + portrait tilt
   ============================================================ */
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Soft floating pollen ---------- */
  const canvas = document.getElementById('hero-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let w, h, dpr, particles = [], raf;
    const COLORS = ['rgba(142,155,124,', 'rgba(194,114,78,', 'rgba(98,112,79,', 'rgba(226,196,173,'];

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
    }
    function build() {
      const count = Math.round(Math.min(46, (w * h) / 30000));
      particles = Array.from({ length: count }, () => {
        const depth = Math.random();
        return {
          x: Math.random() * w, y: Math.random() * h, z: depth,
          r: 2 + depth * 6,
          vx: (Math.random() - 0.5) * (0.05 + depth * 0.12),
          vy: -(0.04 + depth * 0.16),
          a: 0.05 + depth * 0.16,
          tw: Math.random() * Math.PI * 2, tws: 0.004 + Math.random() * 0.012,
          c: COLORS[(Math.random() * COLORS.length) | 0],
        };
      });
    }
    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    function tick() {
      ctx.clearRect(0, 0, w, h);
      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;
      const px = pointer.x - 0.5, py = pointer.y - 0.5;
      for (const p of particles) {
        p.x += p.vx + px * p.z * 0.5;
        p.y += p.vy + py * p.z * 0.3;
        p.tw += p.tws;
        if (p.y < -16) { p.y = h + 16; p.x = Math.random() * w; }
        if (p.x < -16) p.x = w + 16; if (p.x > w + 16) p.x = -16;
        const flick = 0.7 + 0.3 * Math.sin(p.tw);
        ctx.beginPath();
        ctx.arc(p.x + px * p.z * 22, p.y + py * p.z * 16, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.c + (p.a * flick).toFixed(3) + ')';
        ctx.filter = 'blur(1px)';
        ctx.fill();
      }
      ctx.filter = 'none';
      raf = requestAnimationFrame(tick);
    }
    window.addEventListener('resize', resize, { passive: true });
    resize();
    if (!reduce) tick();
    window.__heroPointer = pointer;
  }

  /* ---------- Pointer parallax + portrait tilt ---------- */
  const stage = document.getElementById('hero-stage');
  const inner = document.getElementById('stage-inner');
  const layers = Array.from(document.querySelectorAll('[data-parallax]'));
  let tX = 0, tY = 0, cX = 0, cY = 0;

  function onMove(clientX, clientY) {
    const nx = clientX / window.innerWidth, ny = clientY / window.innerHeight;
    tX = nx - 0.5; tY = ny - 0.5;
    if (window.__heroPointer) { window.__heroPointer.tx = nx; window.__heroPointer.ty = ny; }
  }
  window.addEventListener('mousemove', (e) => onMove(e.clientX, e.clientY), { passive: true });
  window.addEventListener('touchmove', (e) => { if (e.touches && e.touches[0]) onMove(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });

  function loop() {
    cX += (tX - cX) * 0.06; cY += (tY - cY) * 0.06;
    if (inner) inner.style.transform = `rotateY(${cX * 11}deg) rotateX(${-cY * 9}deg)`;
    layers.forEach((el) => {
      const d = parseFloat(el.dataset.parallax) || 1;
      el.style.transform = `translate3d(${cX * 34 * d}px, ${cY * 28 * d}px, 0) ${el.dataset.rot ? 'rotate(' + el.dataset.rot + 'deg)' : ''}`;
    });
    requestAnimationFrame(loop);
  }
  if (!reduce && stage) loop();
})();
