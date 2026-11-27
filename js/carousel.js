/* Hero animé : carrousel courbe, défilement continu droite vers gauche, glisser avec inertie.
   Principe conservé de Reelmark ; les vidéos sont remplacées par des visuels produit.
   Mode économe : pas de défilement automatique (réduction des mouvements, économiseur de données, appareil modeste). */
(function () {
  const RS = window.RS;
  RS.ready(() => {
    const car = document.getElementById('hero-carousel'); if (!car) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const conn = navigator.connection || {};
    const weak = reduce || conn.saveData || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || (navigator.deviceMemory && navigator.deviceMemory <= 2);
    const N = 10, PITCH = 196, LOOP = N * PITCH, AUTO = 50;
    const ids = RS.HERO_VIDEOS.filter((id) => RS.byId(id));
    const cards = [];
    const toggle = document.getElementById('carousel-toggle');
    let paused = !!weak, visible = true;

    for (let i = 0; i < N; i++) {
      const p = RS.byId(ids[i % ids.length]);
      const el = document.createElement('div');
      el.className = 'card tone-' + p.tone;
      el.innerHTML = RS.mediaHTML(p, 'fill', 0, true);
      const vid = document.createElement('div'); vid.className = 'vid';
      const img = new Image(); img.alt = ''; img.decoding = 'async'; img.src = 'assets/video/hero-' + p.id + '.webp';
      img.addEventListener('error', () => img.remove());
      vid.appendChild(img);
      let v = null;
      if (!weak) {
        v = document.createElement('video');
        v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.preload = 'none';
        v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1;
        v.src = 'assets/video/hero-' + p.id + '.mp4';
        v.addEventListener('playing', () => v.classList.add('on'));
        v.addEventListener('error', () => v.remove());
        vid.appendChild(v);
      }
      el.appendChild(vid);
      const tag = document.createElement('span'); tag.className = 'tag'; tag.textContent = p.name;
      el.appendChild(tag);
      car.appendChild(el);
      cards.push({ el, tag, v, shown: false, playing: false });
    }

    function syncVideos() {
      cards.forEach((c) => {
        if (!c.v) return;
        const want = c.shown && !paused && visible;
        if (want && !c.playing) { c.playing = true; const r = c.v.play(); if (r && r.catch) r.catch(() => { c.playing = false; }); }
        else if (!want && c.playing) { c.v.pause(); c.playing = false; }
      });
    }

    let k = 1, C = 720, Hh = 706, W = 1440, cy0 = 210;
    function measure() {
      const w = car.clientWidth, small = w <= 820;
      k = small ? w / 640 : Math.min(Math.max(w / 1440, 0.6), 1.15);
      W = w / k; C = W / 2; Hh = W / 2 - (small ? 6 : 14);
      car.style.height = (420 * k) + 'px';
      cards.forEach((c) => { c.tag.style.fontSize = Math.max(11, 15 * k) + 'px'; });
    }

    function rounded(p, r) {
      let d = '';
      for (let i = 0; i < 4; i++) {
        const a = p[(i + 3) % 4], c = p[i], b = p[(i + 1) % 4];
        const la = Math.hypot(a[0] - c[0], a[1] - c[1]) || 1, lb = Math.hypot(b[0] - c[0], b[1] - c[1]) || 1;
        const s = [c[0] + (a[0] - c[0]) / la * r, c[1] + (a[1] - c[1]) / la * r], e = [c[0] + (b[0] - c[0]) / lb * r, c[1] + (b[1] - c[1]) / lb * r];
        d += (i ? 'L' : 'M') + s[0].toFixed(1) + ' ' + s[1].toFixed(1) + 'Q' + c[0].toFixed(1) + ' ' + c[1].toFixed(1) + ' ' + e[0].toFixed(1) + ' ' + e[1].toFixed(1);
      }
      return d + 'Z';
    }

    let s = 0, v = 0;
    function render() {
      for (let i = 0; i < N; i++) {
        const c = cards[i];
        const t = (((i * PITCH - s) % LOOP) + LOOP + LOOP / 2) % LOOP - LOOP / 2;
        const x = C + t * (1 + 0.083 * Math.pow(t / Hh, 2));
        const d = Math.abs(x - C) / Hh, w = 170 + 48 * d * d, xl = x - w / 2, xr = x + w / 2;
        if (xr < -40 || xl > W + 40) { c.el.style.display = 'none'; c.shown = false; continue; }
        c.shown = true;
        const hl = 280 + 92 * Math.pow(Math.abs(xl - C) / Hh, 2.6), hr = 280 + 92 * Math.pow(Math.abs(xr - C) / Hh, 2.6);
        const cy = cy0 - 12 * d * d, hm = Math.max(hl, hr), wp = w * k, hp = hm * k;
        const pts = [[0, (hm - hl) / 2 * k], [wp, (hm - hr) / 2 * k], [wp, (hm + hr) / 2 * k], [0, (hm + hl) / 2 * k]];
        const st = c.el.style;
        st.display = 'block'; st.width = wp + 'px'; st.height = hp + 'px';
        st.transform = 'translate3d(' + (xl * k) + 'px,' + ((cy - hm / 2) * k) + 'px,0)';
        st.clipPath = 'path("' + rounded(pts, 15 * k) + '")';
        c.tag.style.left = (16 * k) + 'px';
        c.tag.style.top = (((hm + hl) / 2 - 46) * k) + 'px';
        c.tag.style.maxWidth = (wp - 28 * k) + 'px';
      }
      syncVideos();
    }

    let dragging = false, lastX = 0, lastT = 0, vel = 0, running = false, last = null;
    const clock = document.documentElement.animate([{ opacity: 1 }, { opacity: 1 }], { duration: 1e9 });
    const needs = () => dragging || v !== 0 || (!paused && visible);
    function frame() {
      const now = clock.currentTime, dt = last === null ? 0 : Math.min((now - last) / 1000, 0.1); last = now;
      if (!dragging) {
        s += ((paused ? 0 : AUTO) + v) * dt;
        v *= Math.pow(0.05, dt); if (Math.abs(v) < 0.5) v = 0;
      }
      render();
      if (needs()) requestAnimationFrame(frame); else { running = false; last = null; }
    }
    function wake() { if (!running) { running = true; last = null; requestAnimationFrame(frame); } }

    car.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; lastT = performance.now(); vel = 0; v = 0; car.setPointerCapture(e.pointerId); car.classList.add('drag'); wake(); });
    car.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const n = performance.now(), dx = e.clientX - lastX, dt = Math.max((n - lastT) / 1000, 0.001);
      s -= dx / k; vel = vel * 0.6 + (-dx / k / dt) * 0.4; lastX = e.clientX; lastT = n;
    });
    const end = () => { if (!dragging) return; dragging = false; car.classList.remove('drag'); v = performance.now() - lastT > 100 ? 0 : Math.max(-4000, Math.min(4000, vel)); wake(); };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => car.addEventListener(n, end));

    if (toggle) {
      const label = () => { toggle.setAttribute('aria-pressed', String(paused)); toggle.textContent = paused ? 'Reprendre le défilement' : 'Mettre le défilement en pause'; };
      label();
      toggle.addEventListener('click', () => { paused = !paused; label(); syncVideos(); wake(); });
    }
    if ('IntersectionObserver' in window) new IntersectionObserver((en) => { visible = en[0].isIntersecting; syncVideos(); if (visible) wake(); }).observe(car);
    addEventListener('resize', () => { measure(); render(); wake(); });
    measure(); render(); wake();

    if (!reduce) {
      const ease = 'cubic-bezier(.2,.7,.2,1)';
      const A = (sel, kf, delay, dur) => RS.$$(sel).forEach((el) => el.animate(kf, { duration: dur || 800, delay, easing: ease, fill: 'backwards' }));
      A('.hero .eyebrow', { opacity: [0, 1] }, 100, 600);
      A('.hero h1', { opacity: [0, 1], transform: ['translateY(28px)', 'translateY(0)'], filter: ['blur(10px)', 'blur(0)'] }, 200);
      A('.hero .lede, .hero .actions', { opacity: [0, 1], transform: ['translateY(16px)', 'translateY(0)'] }, 450, 700);
      A('#hero-carousel', { opacity: [0, 1], transform: ['translateY(60px)', 'translateY(0)'] }, 550, 900);
      A('.hero .note', { opacity: [0, 1] }, 1100, 700);
    }
  });
})();
