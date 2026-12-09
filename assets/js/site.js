/* ==========================================================================
   Benevolent Bandwidth — site interactions
   No dependencies. Every effect respects prefers-reduced-motion.
   ========================================================================== */
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* Run cb once when el first enters the viewport */
  const onVisible = (el, cb, opts = {}) => {
    if (!el) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { cb(e.target); io.unobserve(e.target); }
      });
    }, { threshold: opts.threshold ?? 0.25, rootMargin: opts.rootMargin ?? '0px 0px -8% 0px' });
    io.observe(el);
  };

  /* ------------------------------------------------ headline word split */
  $$('[data-split]').forEach((el) => {
    let w = 0;
    const wrap = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const outer = document.createElement('span');
            outer.className = 'split-word';
            const inner = document.createElement('span');
            inner.style.setProperty('--w', w++);
            inner.textContent = part;
            outer.appendChild(inner);
            frag.appendChild(outer);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1) {
          wrap(child);
        }
      });
    };
    wrap(el);
  });

  requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add('is-loaded')));

  /* --------------------------------------------------------------- nav */
  const nav = $('[data-nav]');
  const darkSections = $$('.theme-dark');
  let lastY = window.scrollY;
  const updateNav = () => {
    const y = window.scrollY;
    nav.classList.toggle('is-scrolled', y > 24);
    const open = nav.classList.contains('is-open');
    if (!open) nav.classList.toggle('is-hidden', y > lastY && y > 600);
    lastY = y;
    const probe = 40;
    const overDark = darkSections.some((s) => {
      const r = s.getBoundingClientRect();
      return r.top <= probe && r.bottom >= probe;
    });
    nav.classList.toggle('on-dark', overDark);
  };
  updateNav();
  window.addEventListener('scroll', updateNav, { passive: true });

  const toggle = $('[data-nav-toggle]');
  toggle?.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  $$('[data-nav-drawer] a').forEach((a) => a.addEventListener('click', () => {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
  }));

  // Active section link
  const links = $$('.nav__links a');
  const sectionIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === `#${e.target.id}`));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach((l) => { const s = $(l.getAttribute('href')); if (s) sectionIO.observe(s); });

  /* ---------------------------------------------------- scroll reveals */
  $$('[data-reveal-group]').forEach((g) => {
    $$('[data-reveal]', g).forEach((el, i) => el.style.setProperty('--i', i));
  });
  const revealIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      el.classList.add('is-in');
      revealIO.unobserve(el);
      // Once the entrance finishes, drop the reveal hooks so hover transforms
      // and transitions defined by the component take over again.
      const i = parseFloat(el.style.getPropertyValue('--i')) || 0;
      setTimeout(() => {
        el.removeAttribute('data-reveal');
        el.classList.remove('is-in');
        el.style.removeProperty('--i');
      }, reduce ? 0 : 950 + i * 80);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  $$('[data-reveal]').forEach((el) => revealIO.observe(el));

  /* ---------------------------------------------------------- counters */
  const fmt = (n, pad) => {
    const s = Math.round(n).toLocaleString('en-US');
    return pad ? s.padStart(pad, '0') : s;
  };
  const countUp = (el) => {
    if (el.closest('.is-placeholder')) return;
    const target = parseFloat(el.dataset.count);
    if (Number.isNaN(target) || reduce) return;
    const dur = 1600;
    const t0 = performance.now();
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = fmt(target * eased);
      if (p < 1) requestAnimationFrame(tick);
    };
    el.textContent = '0';
    requestAnimationFrame(tick);
  };
  $$('[data-count]').forEach((el) => onVisible(el, countUp, { threshold: 0.6 }));

  /* ---------------------------------------------------- 100-dot chart */
  const dotsCard = $('[data-dots]');
  if (dotsCard) {
    const grid = $('.dots', dotsCard);
    const dots = Array.from({ length: 100 }, () => grid.appendChild(document.createElement('i')));
    // Pick 7 "impact" dots spread across the used ones
    const impact = new Set([8, 23, 37, 46, 58, 71, 84]);
    const run = () => {
      dots.forEach((d, i) => {
        if (i >= 92) return;
        const delay = reduce ? 0 : i * 14;
        setTimeout(() => d.classList.add('is-use'), delay);
        if (impact.has(i)) setTimeout(() => d.classList.add('is-impact'), reduce ? 0 : 1500 + [...impact].indexOf(i) * 120);
      });
    };
    onVisible(dotsCard, run, { threshold: 0.4 });
  }

  /* ------------------------------------------------- GiveLight section */
  const ring = $('[data-ring]');
  if (ring) {
    const bar = $('.ring__bar', ring);
    const c = 2 * Math.PI * 52;
    onVisible(ring, () => {
      bar.style.strokeDashoffset = String(c * (1 - parseFloat(ring.dataset.ring) / 100));
      $$('[data-pop]').forEach((p) => setTimeout(() => p.classList.add('is-in'), reduce ? 0 : 1200));
    }, { threshold: 0.5 });
  }
  $$('[data-bar]').forEach((b) => onVisible(b, () => { b.style.width = `${b.dataset.bar}%`; }, { threshold: 0.8 }));

  const chat = $('[data-chat]');
  if (chat) {
    const msgs = $$('.msg', chat);
    const typing = $('.msg--typing', chat);
    const play = () => {
      if (reduce) { msgs.forEach((m) => m.classList.add('is-in')); typing?.classList.add('is-gone'); return; }
      const steps = [
        [0, () => msgs[0].classList.add('is-in')],
        [700, () => msgs[1].classList.add('is-in')],
        [1700, () => typing.classList.add('is-in')],
        [3600, () => { typing.classList.add('is-gone'); msgs[3].classList.add('is-in'); }],
      ];
      steps.forEach(([t, fn]) => setTimeout(fn, t));
    };
    onVisible(chat, play, { threshold: 0.35 });
  }

  /* ----------------------------------------------------- hero console */
  const log = $('[data-log]');
  if (log) {
    const items = $$('li', log);
    if (reduce) items.forEach((li) => li.classList.add('is-in'));
    else {
      const cycle = () => {
        items.forEach((li) => li.classList.remove('is-in'));
        items.forEach((li, i) => setTimeout(() => li.classList.add('is-in'), 900 + i * 850));
      };
      cycle();
      setInterval(cycle, 900 + items.length * 850 + 3200);
    }
  }

  /* Cycling highlights (Academy window rows, "how we teach" steps) */
  const cycleClass = (container, sel, ms) => {
    if (!container) return;
    const items = $$(sel, container);
    let i = 0;
    items[0]?.classList.add('is-on');
    if (reduce) return;
    setInterval(() => {
      items[i].classList.remove('is-on');
      i = (i + 1) % items.length;
      items[i].classList.add('is-on');
    }, ms);
  };
  cycleClass($('[data-cycle]'), 'li', 1800);
  cycleClass($('[data-steps]'), 'li', 1300);

  /* --------------------------------------------------------- terminal */
  const term = $('.terminal');
  if (term) {
    onVisible(term, () => $$('p', term).forEach((p, i) => setTimeout(() => p.classList.add('is-in'), reduce ? 0 : 300 + i * 650)), { threshold: 0.5 });
  }

  /* --------------------------------------------------------- timeline */
  $$('[data-timeline]').forEach((t) => onVisible(t, () => t.classList.add('is-drawn'), { threshold: 0.4 }));

  /* -------------------------------------------------------- countdown */
  const cd = $('[data-countdown]');
  if (cd) {
    const target = new Date(cd.dataset.countdown).getTime();
    const units = { d: $('[data-unit="d"]', cd), h: $('[data-unit="h"]', cd), m: $('[data-unit="m"]', cd), s: $('[data-unit="s"]', cd) };
    const pad = (n) => String(n).padStart(2, '0');
    const tick = () => {
      let diff = Math.max(0, target - Date.now());
      const d = Math.floor(diff / 864e5); diff -= d * 864e5;
      const h = Math.floor(diff / 36e5); diff -= h * 36e5;
      const m = Math.floor(diff / 6e4); diff -= m * 6e4;
      const s = Math.floor(diff / 1e3);
      units.d.textContent = pad(d); units.h.textContent = pad(h);
      units.m.textContent = pad(m); units.s.textContent = pad(s);
    };
    tick();
    setInterval(tick, 1000);
  }

  /* ---------------------------------------------------------- marquee */
  $$('[data-marquee] .marquee__track').forEach((track) => {
    const clone = track.innerHTML;
    track.insertAdjacentHTML('beforeend', clone);
    [...track.children].slice(track.children.length / 2).forEach((c) => c.setAttribute('aria-hidden', 'true'));
  });

  /* ------------------------------------------ pointer-driven effects */
  if (finePointer && !reduce) {
    // Spotlight cards
    $$('[data-spotlight]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${e.clientX - r.left}px`);
        el.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    });

    // Magnetic buttons
    $$('[data-magnetic]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.18;
        const y = (e.clientY - r.top - r.height / 2) * 0.28;
        el.style.transform = `translate(${x}px, ${y}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });

    // Hero parallax
    const root = $('[data-parallax-root]');
    if (root) {
      const layers = $$('[data-parallax]', root);
      let tx = 0, ty = 0, cx = 0, cy = 0, raf;
      const hero = root.closest('.hero');
      hero.addEventListener('pointermove', (e) => {
        tx = (e.clientX / window.innerWidth - 0.5) * 2;
        ty = (e.clientY / window.innerHeight - 0.5) * 2;
        if (!raf) raf = requestAnimationFrame(loop);
      });
      const loop = () => {
        cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
        layers.forEach((l) => {
          const f = parseFloat(l.dataset.parallax) * 8;
          l.style.translate = `${-cx * f}px ${-cy * f}px`;
        });
        raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.001 ? requestAnimationFrame(loop) : null;
      };
    }
  }

  /* -------------------------------------------- signal-wave canvases
     Flowing lines that suggest bandwidth: data moving through a channel. */
  $$('canvas[data-signal]').forEach((canvas) => {
    const ctx = canvas.getContext('2d');
    const soft = canvas.dataset.signalVariant === 'soft';
    const LINES = soft ? 14 : 22;
    let w = 0, h = 0, dpr = 1, t = 0, running = false, frame;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const baseY = soft ? h * 0.62 : h * 0.58;
      for (let i = 0; i < LINES; i++) {
        const p = i / (LINES - 1);
        const amp = (soft ? 40 : 70) + p * (soft ? 60 : 110);
        const freq = 0.0016 + p * 0.0011;
        const speed = 0.35 + p * 0.25;
        const phase = i * 0.42;
        const alpha = soft ? 0.05 + p * 0.1 : 0.04 + Math.pow(p, 1.4) * 0.22;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 8) {
          const y = baseY
            + Math.sin(x * freq + t * speed + phase) * amp * 0.6
            + Math.sin(x * freq * 2.3 - t * speed * 0.7 + phase * 1.7) * amp * 0.25
            + (p - 0.5) * (soft ? 120 : 180);
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(99, 220, 171, ${alpha})`;
        ctx.lineWidth = i === LINES - 1 ? 1.6 : 1;
        ctx.stroke();
      }
      // Travelling "packets" along the brightest line
      if (!soft) {
        for (let k = 0; k < 3; k++) {
          const px = ((t * 90 + k * w / 3) % (w + 200)) - 100;
          const p = 1, amp = 180, freq = 0.0027, speed = 0.6, phase = (LINES - 1) * 0.42;
          const py = baseY
            + Math.sin(px * freq + t * speed + phase) * amp * 0.6
            + Math.sin(px * freq * 2.3 - t * speed * 0.7 + phase * 1.7) * amp * 0.25
            + (p - 0.5) * 180;
          const g = ctx.createRadialGradient(px, py, 0, px, py, 18);
          g.addColorStop(0, 'rgba(148, 232, 198, .9)');
          g.addColorStop(1, 'rgba(148, 232, 198, 0)');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(px, py, 18, 0, Math.PI * 2); ctx.fill();
        }
      }
    };

    const loop = () => {
      t += 0.006;
      draw();
      if (running) frame = requestAnimationFrame(loop);
    };

    new IntersectionObserver(([e]) => {
      if (reduce) return;
      if (e.isIntersecting && !running) { running = true; frame = requestAnimationFrame(loop); }
      else if (!e.isIntersecting) { running = false; cancelAnimationFrame(frame); }
    }).observe(canvas);

    window.addEventListener('resize', resize);
    resize();
  });
})();
