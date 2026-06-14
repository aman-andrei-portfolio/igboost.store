/* =================================================================
   instaboost.ro — "ASCENSIUNEA" v2 — motor optimizat (60fps)
   ================================================================= */
(function () {
  'use strict';
  const IG_DM = 'https://ig.me/m/instaboost.ro';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;

  document.documentElement.classList.add('js');
  const start = () => requestAnimationFrame(() => document.body.classList.add('loaded'));
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start);

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- STELE ---------- */
  const skyStars = document.getElementById('skyStars');
  if (skyStars) {
    let h = '';
    for (let i = 0; i < 55; i++) {
      const s = (Math.random() * 1.7 + 0.6).toFixed(1);
      h += `<span style="left:${(Math.random()*100).toFixed(2)}%;top:${(Math.random()*100).toFixed(2)}%;width:${s}px;height:${s}px;animation-delay:${(Math.random()*4).toFixed(1)}s"></span>`;
    }
    skyStars.innerHTML = h;
  }

  /* ---------- EMBERS ---------- */
  function embers(el, n) {
    if (!el || reduce) return;
    let h = '';
    for (let i = 0; i < n; i++)
      h += `<span class="ember" style="left:${(Math.random()*100).toFixed(1)}%;--dx:${(Math.random()*60-30).toFixed(0)}px;transform:scale(${(Math.random()*.7+.5).toFixed(2)});animation-duration:${(Math.random()*6+7).toFixed(1)}s;animation-delay:${(Math.random()*8).toFixed(1)}s"></span>`;
    el.innerHTML = h;
  }
  embers(document.getElementById('emHero'), 12);
  embers(document.getElementById('emFinal'), 12);

  /* ---------- MARQUEE ---------- */
  const track = document.querySelector('.strip__track');
  if (track) track.innerHTML += track.innerHTML;

  /* ---------- MOTOR DE SCROLL ---------- */
  const nav = document.getElementById('nav');
  const skyMid = document.querySelector('.sky__mid');
  const skySpace = document.querySelector('.sky__space');
  const skyStarsEl = document.querySelector('.sky__stars');
  const railFill = document.getElementById('railFill');
  const railRocket = document.getElementById('railRocket');
  const railLine = document.querySelector('.rail__line');
  const mprog = document.getElementById('mprogress');
  const ticks = Array.from(document.querySelectorAll('.rail__ticks li'));
  const phases = Array.from(document.querySelectorAll('[data-phase]'));
  let ticking = false;

  function onScroll() {
    const y = window.scrollY;
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    const p = docH > 0 ? clamp(y / docH, 0, 1) : 0;

    nav.classList.toggle('scrolled', y > 24);

    if (!reduce) {
      if (skyMid) skyMid.style.opacity = clamp((p - 0.05) / 0.45, 0, 1);
      if (skySpace) skySpace.style.opacity = clamp((p - 0.45) / 0.5, 0, 1);
      if (skyStarsEl) skyStarsEl.style.opacity = clamp((p - 0.35) / 0.4, 0, 1);
    }
    if (railFill) railFill.style.transform = `scaleY(${p})`;
    if (railRocket) { const travel = railLine ? railLine.clientHeight : window.innerHeight * 0.72; railRocket.style.transform = `translateY(-50%) translateY(${(p * travel).toFixed(1)}px)`; }
    if (mprog) mprog.style.transform = `scaleX(${p})`;

    const mid = y + window.innerHeight * 0.4;
    let activeId = phases[0] && phases[0].id;
    for (const s of phases) if (s.offsetTop <= mid) activeId = s.id;
    ticks.forEach((t) => t.classList.toggle('active', t.dataset.target === activeId));

    ticking = false;
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', req);
  onScroll();

  /* ---------- REVEAL ---------- */
  const reveals = document.querySelectorAll('.reveal, .sec-head');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach((el) => io.observe(el));
  } else reveals.forEach((el) => el.classList.add('in'));

  /* ---------- CONTOARE ---------- */
  const fmt = (n) => n >= 1000000 ? (n / 1000000).toFixed(1).replace('.0', '') + 'M+' : n >= 1000 ? Math.round(n / 1000) + '.000+' : n;
  const counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window && !reduce) {
    const cio = new IntersectionObserver((es) => {
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target, target = +el.dataset.count, dur = 1500, t0 = performance.now();
        const tick = (now) => {
          const k = Math.min((now - t0) / dur, 1);
          el.textContent = fmt(Math.round(target * (1 - Math.pow(1 - k, 3))));
          if (k < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick); cio.unobserve(el);
      });
    }, { threshold: 0.5 });
    counters.forEach((el) => cio.observe(el));
  } else counters.forEach((el) => el.textContent = fmt(+el.dataset.count));

  /* ---------- TILT 3D (rAF) ---------- */
  if (!reduce && fine) {
    document.querySelectorAll('[data-tilt]').forEach((card) => {
      let raf = null, ev = null;
      const apply = () => {
        const r = card.getBoundingClientRect();
        const px = (ev.clientX - r.left) / r.width, py = (ev.clientY - r.top) / r.height;
        card.style.transform = `rotateX(${(0.5 - py) * 7}deg) rotateY(${(px - 0.5) * 7}deg) translateY(-6px)`;
        card.style.setProperty('--mx', px * 100 + '%');
        card.style.setProperty('--my', py * 100 + '%');
        raf = null;
      };
      card.addEventListener('mousemove', (e) => { ev = e; if (!raf) raf = requestAnimationFrame(apply); });
      card.addEventListener('mouseleave', () => { if (raf) cancelAnimationFrame(raf), raf = null; card.style.transform = ''; });
    });
  }

  /* ---------- HERO PARALLAX (rAF, subtil) ---------- */
  if (fine && !reduce) {
    const rocket = document.querySelector('.rocket');
    const hero = document.getElementById('hero');
    if (hero && rocket) {
      let raf = null, ev = null;
      const apply = () => {
        const r = hero.getBoundingClientRect();
        const dx = (ev.clientX - r.left) / r.width - 0.5, dy = (ev.clientY - r.top) / r.height - 0.5;
        rocket.style.transform = `translate(${(dx * -18).toFixed(1)}px,${(dy * -18).toFixed(1)}px)`;
        raf = null;
      };
      hero.addEventListener('mousemove', (e) => { ev = e; if (!raf) raf = requestAnimationFrame(apply); });
      hero.addEventListener('mouseleave', () => { rocket.style.transform = ''; });
    }
  }

  /* ---------- BUTOANE MAGNETICE (rAF) ---------- */
  if (fine && !reduce) {
    document.querySelectorAll('[data-magnetic]').forEach((btn) => {
      let raf = null, ev = null;
      const apply = () => {
        const r = btn.getBoundingClientRect();
        const x = (ev.clientX - r.left - r.width / 2) * 0.26, yy = (ev.clientY - r.top - r.height / 2) * 0.26;
        btn.style.transform = `translate(${x.toFixed(1)}px,${(yy - 2).toFixed(1)}px)`;
        raf = null;
      };
      btn.addEventListener('mousemove', (e) => { ev = e; if (!raf) raf = requestAnimationFrame(apply); });
      btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
    });
  }

  /* ---------- TOAST ---------- */
  const toast = document.getElementById('toast');
  let tT;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg; toast.classList.add('show');
    clearTimeout(tT); tT = setTimeout(() => toast.classList.remove('show'), 3200);
  }

  /* ---------- BURST ---------- */
  function burst(x, y) {
    if (reduce) return;
    for (let i = 0; i < 14; i++) {
      const s = document.createElement('span'); s.className = 'spark'; document.body.appendChild(s);
      const ang = (Math.PI * 2 * i) / 14 + Math.random() * 0.5, dist = 50 + Math.random() * 65;
      const dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist - 28, sz = 5 + Math.random() * 6;
      s.style.cssText = `left:${x}px;top:${y}px;width:${sz}px;height:${sz}px`;
      s.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
        { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(0)`, opacity: 0 }],
        { duration: 700 + Math.random() * 280, easing: 'cubic-bezier(.2,.7,.2,1)' }).onfinish = () => s.remove();
    }
  }

  /* ---------- FLUX COMANDA ---------- */
  function openOrder(orderText) {
    const message = `Salut! Vreau ${orderText}. Username-ul meu de Instagram este: @`;
    if (navigator.clipboard && navigator.clipboard.writeText)
      navigator.clipboard.writeText(message)
        .then(() => showToast('📋 Mesaj copiat! Lipește-l în conversație pe Instagram.'))
        .catch(() => showToast('Te ducem pe Instagram — scrie-ne pachetul dorit 🚀'));
    else showToast('Te ducem pe Instagram — scrie-ne pachetul dorit 🚀');
    setTimeout(() => window.open(IG_DM, '_blank', 'noopener'), 540);
  }
  document.querySelectorAll('[data-order]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const r = btn.getBoundingClientRect();
      burst(e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2);
      setTimeout(() => openOrder(btn.dataset.order), 170);
    });
  });

  /* ---------- COPY COD ---------- */
  const copyCode = document.getElementById('copyCode');
  if (copyCode) copyCode.addEventListener('click', () => {
    const code = document.getElementById('exit-code').textContent.trim();
    if (navigator.clipboard) navigator.clipboard.writeText(code).then(() => showToast('✅ Cod copiat: ' + code)).catch(() => {});
  });

  /* ---------- EXIT POPUP ---------- */
  const exit = document.getElementById('exit');
  let exitShown = false;
  try { exitShown = sessionStorage.getItem('ib_exit') === '1'; } catch (e) {}
  function openExit() {
    if (exitShown || !exit) return;
    exitShown = true;
    try { sessionStorage.setItem('ib_exit', '1'); } catch (e) {}
    exit.classList.add('show'); exit.setAttribute('aria-hidden', 'false');
  }
  function closeExit() { if (exit) { exit.classList.remove('show'); exit.setAttribute('aria-hidden', 'true'); } }
  document.addEventListener('mouseout', (e) => { if (!e.relatedTarget && e.clientY <= 0) openExit(); });
  let scrolledEnough = false;
  window.addEventListener('scroll', () => { if (window.scrollY > 700) scrolledEnough = true; }, { passive: true });
  setTimeout(() => { if (scrolledEnough) openExit(); }, 25000);
  if (exit) {
    exit.querySelectorAll('[data-close]').forEach((el) => el.addEventListener('click', closeExit));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeExit(); });
    const exitGo = document.getElementById('exitGo');
    if (exitGo) exitGo.addEventListener('click', () => {
      const code = document.getElementById('exit-code').textContent.trim();
      if (navigator.clipboard) navigator.clipboard.writeText(`Salut! Vreau testul gratuit. Codul meu este ${code}. Username-ul meu de Instagram este: @`).catch(() => {});
      showToast('📋 Mesaj copiat! Lipește-l pe Instagram cu codul TEST50.');
    });
  }
})();
