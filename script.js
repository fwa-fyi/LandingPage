/* FWA_P — interactions: clock, scramble, reveal, glitch bursts, cursor */

(() => {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const GLYPHS = '█▓▒░<>/\\|_-=+*#%@~^';
  const rand = (n) => Math.floor(Math.random() * n);

  /* ── local clock ───────────────────────────── */
  const clock = document.getElementById('clock');
  if (clock) {
    const tick = () => {
      const d = new Date();
      const p = (n) => String(n).padStart(2, '0');
      clock.textContent = `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
    };
    tick();
    setInterval(tick, 1000);
  }

  /* ── text scramble ─────────────────────────── */
  function scramble(el, duration = 520) {
    if (reduced || el.dataset.busy === '1') return;
    const final = el.dataset.final || el.textContent;
    el.dataset.final = final;
    el.dataset.busy = '1';

    const start = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const locked = Math.floor(p * final.length);
      let out = final.slice(0, locked);
      for (let i = locked; i < final.length; i++) {
        const c = final[i];
        out += c === ' ' ? ' ' : GLYPHS[rand(GLYPHS.length)];
      }
      el.textContent = out;
      if (p < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = final;
        el.dataset.busy = '0';
      }
    };
    requestAnimationFrame(step);
  }

  document.querySelectorAll('[data-scramble]').forEach((el) => {
    const trigger = () => scramble(el);
    const parent = el.closest('a') || el;
    parent.addEventListener('mouseenter', trigger);
    parent.addEventListener('focus', trigger);
  });

  /* ── reveal on scroll ──────────────────────── */
  const revealables = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduced) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealables.forEach((el) => io.observe(el));
  } else {
    revealables.forEach((el) => el.classList.add('in'));
  }

  /* ── random glitch bursts ──────────────────── */
  if (!reduced) {
    const burst = () => {
      document.body.classList.add('glitching');
      setTimeout(() => document.body.classList.remove('glitching'), 190);
      setTimeout(burst, 2600 + rand(5000));
    };
    setTimeout(burst, 1800);
  }

  /* ── custom cursor ─────────────────────────── */
  const cursor = document.getElementById('cursor');
  if (cursor && window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduced) {
    cursor.style.display = 'block';
    let x = -50, y = -50, tx = -50, ty = -50;

    document.addEventListener('mousemove', (e) => {
      tx = e.clientX;
      ty = e.clientY;
    });

    const follow = () => {
      x += (tx - x) * 0.35;
      y += (ty - y) * 0.35;
      cursor.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
      requestAnimationFrame(follow);
    };
    follow();

    document.querySelectorAll('a, .frame').forEach((el) => {
      el.addEventListener('mouseenter', () => cursor.classList.add('big'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('big'));
    });
  }

  /* ── top link ──────────────────────────────── */
  const toTop = document.getElementById('toTop');
  if (toTop) {
    toTop.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
      const h1 = document.querySelector('h1.glitch');
      if (h1) scramble(h1, 700);
    });
  }
})();
