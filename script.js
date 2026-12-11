/* ==========================================================================
   Selva N — Portfolio interactions (vanilla JS, no dependencies)
   ========================================================================== */

// 🔗 Google Apps Script Web App URL (stores contact form submissions in a Google Sheet)
const GAS_WEB_APP_URL = "https://script.google.com/macros/s/AKfycbxk7ZlTKgeqXzURtyjiCctc2x4rDeaxwVsFFLm7FR6JiAWQ7yChJwumGaRbaUnSBTP2/exec";

const PROFILE = {
  name: 'Selva N',
  role: 'Full Stack Developer',
  location: 'Chennai, Tamil Nadu, India',
  email: 'selvaebi143@gmail.com',
  phone: '+91 73058 08579',
  github: 'https://github.com/selva-official',
  linkedin: 'https://linkedin.com/in/selva-n',
  resume: 'selvaa.pdf',
};

(() => {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const root = document.documentElement;
  const body = document.body;

  const reducedMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fineMQ = window.matchMedia('(hover: hover) and (pointer: fine)');
  const motionOK = () => !reducedMQ.matches;
  const richPointer = () => fineMQ.matches && motionOK();

  window.__portfolioReady = true;

  /* ── Text splitting ─────────────────────────────────────────────────── */
  function splitChars(el) {
    let i = 0;
    const walk = (node) => {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          for (const ch of child.textContent) {
            if (ch.trim() === '') { frag.appendChild(document.createTextNode(ch)); continue; }
            const span = document.createElement('span');
            span.className = 'char';
            span.style.setProperty('--i', i++);
            span.textContent = ch;
            frag.appendChild(span);
          }
          child.replaceWith(frag);
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          walk(child);
        }
      });
    };
    walk(el);
  }

  function splitWords(el) {
    let i = 0;
    const walk = (node) => {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const word = document.createElement('span');
            word.className = 'word';
            const inner = document.createElement('span');
            inner.style.setProperty('--i', i++);
            inner.textContent = part;
            word.appendChild(inner);
            frag.appendChild(word);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          walk(child);
        }
      });
    };
    walk(el);
  }

  $$('.split-chars').forEach(splitChars);
  $$('.split-words').forEach(splitWords);

  /* ── Intro / page load transition ───────────────────────────────────── */
  const intro = $('#intro');
  const markLoaded = () => {
    if (body.classList.contains('is-loaded')) return;
    body.classList.add('is-loaded');
    if (intro) setTimeout(() => intro.remove(), 1200);
  };
  if (!motionOK()) {
    markLoaded();
  } else {
    const start = performance.now();
    const finish = () => setTimeout(markLoaded, Math.max(0, 750 - (performance.now() - start)));
    if (document.readyState === 'complete') finish();
    else window.addEventListener('load', finish, { once: true });
    setTimeout(markLoaded, 2200); // never block on slow assets
  }

  /* ── Scroll reveal ──────────────────────────────────────────────────── */
  const revealEls = $$('[data-reveal], .split-words');
  if ('IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const delay = parseInt(el.dataset.delay || '0', 10);
        el.style.setProperty('--reveal-delay', `${delay}ms`);
        el.classList.add('is-visible');
        // drop the stagger delay once revealed so hover/filter transitions are immediate
        setTimeout(() => el.style.setProperty('--reveal-delay', '0ms'), delay + 900);
        revealObs.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach((el) => revealObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ── Theme toggle ───────────────────────────────────────────────────── */
  const themeBtn = $('#themeToggle');
  const syncThemeBtn = () => {
    const dark = root.getAttribute('data-theme') === 'dark';
    themeBtn.setAttribute('aria-pressed', String(dark));
    themeBtn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
  };
  const themeMeta = $('meta[name="theme-color"]');
  const setTheme = (next) => {
    root.setAttribute('data-theme', next);
    if (themeMeta) themeMeta.setAttribute('content', next === 'dark' ? '#050816' : '#ffffff');
    document.dispatchEvent(new CustomEvent('themechange'));
    try { localStorage.setItem('theme', next); } catch (e) { /* storage unavailable */ }
    syncThemeBtn();
    requestAnimationFrame(() => { updateTabIndicators(); });
  };
  const toggleTheme = (originEl) => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    if (!document.startViewTransition || !motionOK()) { setTheme(next); return; }
    const r = (originEl || themeBtn).getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const vt = document.startViewTransition(() => setTheme(next));
    vt.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' }
      );
    }).catch(() => {});
  };
  syncThemeBtn();
  if (themeMeta) themeMeta.setAttribute('content', root.getAttribute('data-theme') === 'dark' ? '#050816' : '#ffffff');
  themeBtn.addEventListener('click', () => toggleTheme(themeBtn));

  /* ── Navigation ─────────────────────────────────────────────────────── */
  const nav = $('#nav');
  const navLinks = $$('.nav-links a');
  const navIndicator = $('.nav-indicator');
  const hero = $('#hero');

  function moveIndicator(indicator, target) {
    if (!indicator) return;
    if (!target || !target.offsetParent) { indicator.style.opacity = '0'; return; }
    indicator.style.opacity = '1';
    indicator.style.width = `${target.offsetWidth}px`;
    indicator.style.height = `${target.offsetHeight}px`;
    indicator.style.transform = `translate(${target.offsetLeft}px, ${target.offsetTop}px)`;
  }

  let activeNavLink = null;
  const setActiveNav = (id) => {
    activeNavLink = navLinks.find((a) => a.getAttribute('href') === `#${id}`) || null;
    navLinks.forEach((a) => {
      const on = a === activeNavLink;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    moveIndicator(navIndicator, activeNavLink);
  };

  const sectionObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) setActiveNav(e.target.id); });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach((s) => sectionObs.observe(s));

  // Mobile menu
  const hamburger = $('#hamburger');
  const mobileMenu = $('#mobileMenu');
  $$('.mobile-menu ol a').forEach((a, i) => a.style.setProperty('--i', i));
  let menuOpen = false;
  const openMenu = () => {
    menuOpen = true;
    mobileMenu.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => mobileMenu.classList.add('is-open')));
    hamburger.setAttribute('aria-expanded', 'true');
    hamburger.setAttribute('aria-label', 'Close menu');
    body.classList.add('no-scroll');
    setTimeout(() => { const first = $('a', mobileMenu); if (first) first.focus({ preventScroll: true }); }, 50);
  };
  const closeMenu = (returnFocus = true) => {
    if (!menuOpen) return;
    menuOpen = false;
    mobileMenu.classList.remove('is-open');
    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.setAttribute('aria-label', 'Open menu');
    body.classList.remove('no-scroll');
    setTimeout(() => { if (!menuOpen) mobileMenu.hidden = true; }, motionOK() ? 360 : 0);
    if (returnFocus) hamburger.focus({ preventScroll: true });
  };
  hamburger.addEventListener('click', () => (menuOpen ? closeMenu() : openMenu()));
  $$('a', mobileMenu).forEach((a) => a.addEventListener('click', () => closeMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen) closeMenu(); });
  window.addEventListener('resize', () => { if (menuOpen && innerWidth > 1080) closeMenu(false); });

  /* ── Scroll-linked updates (single rAF loop) ────────────────────────── */
  const progressBar = $('.scroll-progress span');
  const backToTop = $('#backToTop');
  const timeline = $('#timeline');
  const timelineFill = $('.timeline-fill');
  const tlItems = $$('.tl-item');
  let lastSd = -1;
  let timelineNear = true;
  if (timeline && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { timelineNear = e.isIntersecting; if (timelineNear) requestAnimationFrame(onScroll); }, { rootMargin: '200px 0px' }).observe(timeline);
  }
  let ticking = false;

  function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? clamp(y / max, 0, 1) : 0;

    progressBar.style.transform = `scaleX(${p})`;
    backToTop.style.setProperty('--p', p.toFixed(4));
    backToTop.classList.toggle('is-visible', y > innerHeight * 0.6);

    nav.classList.toggle('is-scrolled', y > 20);
    // hero scroll depth: portrait drifts back, text eases away
    if (y < innerHeight * 1.2 || lastSd !== 1) {
      lastSd = clamp(y / (innerHeight * 0.9), 0, 1);
      hero.style.setProperty('--sd', lastSd.toFixed(3));
    }
    if (y < innerHeight * 0.4) setActiveNav('hero');

    // timeline progress (only measured while it is near the viewport)
    if (timeline && timelineNear) {
      const r = timeline.getBoundingClientRect();
      const mid = innerHeight * 0.6;
      const prog = clamp((mid - r.top) / r.height, 0, 1);
      timelineFill.style.setProperty('--progress', prog.toFixed(4));
      tlItems.forEach((item) => {
        const node = item.querySelector('.tl-node');
        item.classList.toggle('is-active', node.getBoundingClientRect().top < mid);
      });
    }

    ticking = false;
  }
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: motionOK() ? 'smooth' : 'auto' });
    $('.nav-logo').focus({ preventScroll: true });
  });

  /* ── Hero: particle network ─────────────────────────────────────────── */
  const canvas = $('#heroCanvas');
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, dpr = 1, points = [], rafId = null, visible = true;
    const mouse = { x: -9999, y: -9999, active: false };

    const build = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width; h = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, innerWidth < 768 ? 1.5 : 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const density = innerWidth < 768 ? 26000 : 15000;
      const count = Math.round(clamp((w * h) / density, 18, innerWidth < 768 ? 40 : 90));
      points = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.6 + 0.6,
      }));
    };

    const LINK = 130;
    let palette;
    const readPalette = () => {
      palette = root.getAttribute('data-theme') === 'dark'
        ? { line: '96,165,250', lineA: 0.35, mouse: '34,211,238', mouseA: 0.55, dot: 'rgba(165,216,255,.85)' }
        : { line: '37,99,235', lineA: 0.28, mouse: '6,182,212', mouseA: 0.5, dot: 'rgba(37,99,235,.55)' };
    };
    readPalette();
    document.addEventListener('themechange', () => { readPalette(); if (!rafId) draw(false); });
    const draw = (step = true) => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        if (step) {
          if (mouse.active) {
            const dx = mouse.x - p.x, dy = mouse.y - p.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < 170 * 170 && d2 > 1) {
              const f = (1 - Math.sqrt(d2) / 170) * 0.02;
              p.vx += dx * f * 0.05; p.vy += dy * f * 0.05;
            }
          }
          p.vx *= 0.995; p.vy *= 0.995;
          const sp = Math.hypot(p.vx, p.vy);
          if (sp < 0.12) { p.vx += (Math.random() - 0.5) * 0.04; p.vy += (Math.random() - 0.5) * 0.04; }
          if (sp > 1.2) { p.vx *= 0.9; p.vy *= 0.9; }
          p.x += p.vx; p.y += p.vy;
          if (p.x < -10) p.x = w + 10; else if (p.x > w + 10) p.x = -10;
          if (p.y < -10) p.y = h + 10; else if (p.y > h + 10) p.y = -10;
        }
        for (let j = i + 1; j < points.length; j++) {
          const q = points[j];
          const dx = p.x - q.x, dy = p.y - q.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < LINK * LINK) {
            const a = (1 - Math.sqrt(d2) / LINK) * palette.lineA;
            ctx.strokeStyle = `rgba(${palette.line},${a.toFixed(3)})`;
            ctx.lineWidth = 0.7;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
        if (mouse.active) {
          const dx = p.x - mouse.x, dy = p.y - mouse.y;
          const d = Math.hypot(dx, dy);
          if (d < 180) {
            ctx.strokeStyle = `rgba(${palette.mouse},${((1 - d / 180) * palette.mouseA).toFixed(3)})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
          }
        }
      }
      for (const p of points) {
        ctx.fillStyle = palette.dot;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
    };

    const loop = () => { draw(true); rafId = requestAnimationFrame(loop); };
    const start = () => { if (!rafId && visible && motionOK() && !document.hidden) rafId = requestAnimationFrame(loop); };
    const stop = () => { if (rafId) cancelAnimationFrame(rafId); rafId = null; };

    build();
    draw(false);
    start();

    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      hero.classList.toggle('is-offscreen', !visible);
      visible ? start() : stop();
    }).observe(hero);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
    reducedMQ.addEventListener?.('change', () => { if (motionOK()) start(); else { stop(); draw(false); } });

    let resizeT;
    window.addEventListener('resize', () => {
      clearTimeout(resizeT);
      resizeT = setTimeout(() => { build(); if (!rafId) draw(false); }, 150);
    });

    const spotlight = $('.hero-spotlight');
    hero.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.active = true;
      spotlight.style.setProperty('--sx', `${mouse.x}px`);
      spotlight.style.setProperty('--sy', `${mouse.y}px`);
    });
    hero.addEventListener('pointerleave', () => { mouse.active = false; });
  }

  /* ── Hero: typed role ───────────────────────────────────────────────── */
  const typedEl = $('#typed');
  const roles = ['Laravel & PHP Developer', 'Java & React Developer', 'REST API Engineer', 'Workflow Automation Builder'];
  if (typedEl && motionOK()) {
    let ri = 0, ci = roles[0].length, deleting = true;
    const tick = () => {
      const word = roles[ri];
      if (deleting) {
        ci--;
        typedEl.textContent = word.slice(0, ci);
        if (ci <= 0) { deleting = false; ri = (ri + 1) % roles.length; }
        setTimeout(tick, 38);
      } else {
        const next = roles[ri];
        ci++;
        typedEl.textContent = next.slice(0, ci);
        if (ci >= next.length) { deleting = true; setTimeout(tick, 2400); }
        else setTimeout(tick, 70);
      }
    };
    setTimeout(tick, 3200);
  }

  /* ── Custom cursor ──────────────────────────────────────────────────── */
  const cursorDot = $('.cursor-dot');
  const cursorRing = $('.cursor-ring');
  if (richPointer() && cursorDot && cursorRing) {
    const pos = { x: innerWidth / 2, y: innerHeight / 2 };
    const ring = { x: pos.x, y: pos.y };
    let cursorRaf = null;
    const render = () => {
      ring.x += (pos.x - ring.x) * 0.2;
      ring.y += (pos.y - ring.y) * 0.2;
      cursorRing.style.transform = `translate3d(${ring.x}px, ${ring.y}px, 0)`;
      if (Math.abs(pos.x - ring.x) > 0.1 || Math.abs(pos.y - ring.y) > 0.1) cursorRaf = requestAnimationFrame(render);
      else cursorRaf = null;
    };
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      root.classList.add('has-cursor');
      root.classList.remove('cursor-hidden');
      pos.x = e.clientX; pos.y = e.clientY;
      cursorDot.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      if (!cursorRaf) cursorRaf = requestAnimationFrame(render);
    }, { passive: true });
    document.addEventListener('pointerleave', () => root.classList.add('cursor-hidden'));
    document.addEventListener('pointerover', (e) => {
      const t = e.target;
      const isText = t.closest('input, textarea');
      const isHover = !isText && t.closest('a, button, [data-tilt], .skill-card, label');
      root.classList.toggle('cursor-text', !!isText);
      root.classList.toggle('cursor-hover', !!isHover);
    });
  }

  /* ── Hero mouse parallax (drives portrait tilt, symbols, glare) ─────── */
  if (richPointer()) {
    let hx = 0, hy = 0, heroRaf = null;
    const applyHero = () => {
      heroRaf = null;
      hero.style.setProperty('--hx', hx.toFixed(3));
      hero.style.setProperty('--hy', hy.toFixed(3));
    };
    hero.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = hero.getBoundingClientRect();
      hx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      hy = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (!heroRaf) heroRaf = requestAnimationFrame(applyHero);
    });
    hero.addEventListener('pointerleave', () => { hx = 0; hy = 0; if (!heroRaf) heroRaf = requestAnimationFrame(applyHero); });
  }

  /* ── Magnetic buttons ───────────────────────────────────────────────── */
  if (richPointer()) {
    $$('[data-magnetic]').forEach((el) => {
      const strength = el.classList.contains('btn') ? 0.28 : 0.4;
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * strength;
        const y = (e.clientY - r.top - r.height / 2) * strength;
        el.style.setProperty('--mx', `${x.toFixed(1)}px`);
        el.style.setProperty('--my', `${y.toFixed(1)}px`);
      });
      el.addEventListener('pointerleave', () => {
        el.style.setProperty('--mx', '0px');
        el.style.setProperty('--my', '0px');
      });
    });
  }

  /* ── 3D tilt ────────────────────────────────────────────────────────── */
  if (richPointer()) {
    $$('[data-tilt]').forEach((el) => {
      const max = parseFloat(el.dataset.tiltMax || '8');
      let raf = null, evt = null;
      const apply = () => {
        raf = null;
        const r = el.getBoundingClientRect();
        const px = (evt.clientX - r.left) / r.width;
        const py = (evt.clientY - r.top) / r.height;
        el.style.setProperty('--ry', `${((px - 0.5) * 2 * max).toFixed(2)}deg`);
        el.style.setProperty('--rx', `${((0.5 - py) * 2 * max).toFixed(2)}deg`);
        el.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
        el.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
      };
      el.addEventListener('pointermove', (e) => { evt = e; if (!raf) raf = requestAnimationFrame(apply); });
      el.addEventListener('pointerleave', () => {
        if (raf) cancelAnimationFrame(raf);
        raf = null;
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* ── Tabs (shared indicator logic) ──────────────────────────────────── */
  const tabGroups = $$('.tabs');
  function updateTabIndicators() {
    tabGroups.forEach((g) => moveIndicator($('.tab-indicator', g), $('.tab.is-active', g)));
    moveIndicator(navIndicator, activeNavLink);
  }
  function activateTab(group, btn) {
    $$('.tab', group).forEach((t) => {
      const on = t === btn;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-pressed', String(on));
    });
    moveIndicator($('.tab-indicator', group), btn);
  }
  window.addEventListener('resize', () => requestAnimationFrame(updateTabIndicators));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(updateTabIndicators);
  window.addEventListener('load', updateTabIndicators);
  updateTabIndicators();

  /* ── Skills ─────────────────────────────────────────────────────────── */
  const skillCards = $$('.skill-card');
  $$('[data-skill-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activateTab(btn.closest('.tabs'), btn);
      const f = btn.dataset.skillFilter;
      skillCards.forEach((c) => c.classList.toggle('is-dimmed', f !== 'all' && c.dataset.layer !== f));
    });
  });
  if (fineMQ.matches) {
    skillCards.forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    });
  }

  /* ── Skills: interactive 3D tech sphere (canvas) ────────────────────── */
  const sphereCanvas = $('#techSphere');
  if (sphereCanvas && sphereCanvas.getContext) {
    const sctx = sphereCanvas.getContext('2d');
    const caption = $('#sphereCaption');
    const defaultCaption = caption.innerHTML;
    const uses = {};
    skillCards.forEach((c) => { uses[$('.skill-name', c).textContent.trim()] = $('.skill-use', c).textContent.trim(); });
    const alias = { HTML5: 'HTML', CSS3: 'CSS' };
    // heavy = core stack (Java and React lead), spread around the sphere
    const techs = [
      ['Java', 3, '#f97316'], ['HTML5', 1, '#f97316'], ['Node.js', 2, '#22c55e'], ['Git', 1, '#ef4444'],
      ['React', 3, '#06b6d4'], ['CSS3', 1, '#3b82f6'], ['MySQL', 2, '#0ea5e9'], ['VS Code', 1, '#2563eb'],
      ['PHP', 3, '#6366f1'], ['Bootstrap', 1, '#8b5cf6'], ['JavaScript', 2, '#eab308'], ['jQuery', 1, '#0ea5e9'],
      ['Laravel', 3, '#ef4444'], ['GitHub', 1, '#64748b'], ['J2EE', 1, '#f97316'], ['Postman', 1, '#f97316'], ['REST API', 1, '#14b8a6'],
    ].map(([name, weight, color], i, arr) => {
      const y = 1 - (2 * (i + 0.5)) / arr.length;
      const r = Math.sqrt(1 - y * y);
      const a = i * 2.399963;
      return { name, weight, color, x: Math.cos(a) * r, y, z: Math.sin(a) * r, box: null, depth: 0 };
    });

    let W = 0, H = 0, R = 0, dpr = 1;
    let rotX = -0.25, rotY = 0, velX = 0, velY = 0;
    let dragging = false, lastPX = 0, lastPY = 0, hovered = null, dark = root.getAttribute('data-theme') === 'dark';
    let sphereVisible = false, sphereRaf = null;

    const size = () => {
      const r = sphereCanvas.getBoundingClientRect();
      W = r.width; H = r.height;
      dpr = Math.min(window.devicePixelRatio || 1, innerWidth < 768 ? 1.5 : 2);
      sphereCanvas.width = Math.round(W * dpr); sphereCanvas.height = Math.round(H * dpr);
      sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      R = Math.min(W, H) * 0.36;
    };

    const ring = (project, pts) => {
      sctx.beginPath();
      pts.forEach((p, i) => { const q = project(p); i ? sctx.lineTo(q.sx, q.sy) : sctx.moveTo(q.sx, q.sy); });
      sctx.stroke();
    };

    const render = () => {
      sctx.clearRect(0, 0, W, H);
      const cy = Math.cos(rotY), sy = Math.sin(rotY), cx = Math.cos(rotX), sx = Math.sin(rotX);
      const project = (p) => {
        const x1 = p.x * cy + p.z * sy, z1 = -p.x * sy + p.z * cy;
        const y2 = p.y * cx - z1 * sx, z2 = p.y * sx + z1 * cx;
        const k = 1 / (1 - z2 * 0.38);
        return { sx: W / 2 + x1 * R * k, sy: H / 2 + y2 * R * k, z: z2, k };
      };
      // faint wireframe globe
      sctx.lineWidth = 1;
      sctx.strokeStyle = dark ? 'rgba(96,165,250,.16)' : 'rgba(37,99,235,.14)';
      [-0.55, 0, 0.55].forEach((lat) => {
        const rr = Math.sqrt(1 - lat * lat);
        ring(project, Array.from({ length: 49 }, (_, i) => ({ x: Math.cos((i / 48) * 6.2832) * rr, y: lat, z: Math.sin((i / 48) * 6.2832) * rr })));
      });
      [0, 0.785, 1.571, 2.356].forEach((lon) => {
        ring(project, Array.from({ length: 49 }, (_, i) => {
          const t = (i / 48) * 6.2832;
          return { x: Math.cos(t) * Math.cos(lon), y: Math.sin(t), z: Math.cos(t) * Math.sin(lon) };
        }));
      });
      // technologies, back to front
      const pts = techs.map((t) => ({ t, ...project(t) })).sort((a, b) => a.z - b.z);
      pts.forEach(({ t, sx: px, sy: py, z, k }) => {
        const front = (z + 1) / 2;
        const fs = (11 + t.weight * 2.6) * (0.72 + 0.5 * k) * (W < 420 ? 0.85 : 1);
        sctx.font = `${t.weight >= 3 ? 700 : 600} ${fs}px Inter, system-ui, sans-serif`;
        const tw = sctx.measureText(t.name).width, ph = fs * 1.9, pw = tw + fs * 1.5;
        t.box = { x: px - pw / 2, y: py - ph / 2, w: pw, h: ph };
        t.depth = z;
        const isHover = hovered === t;
        sctx.globalAlpha = clamp(0.28 + front * 0.8, 0.28, 1);
        sctx.beginPath();
        sctx.roundRect ? sctx.roundRect(t.box.x, t.box.y, pw, ph, ph / 2) : sctx.rect(t.box.x, t.box.y, pw, ph);
        sctx.fillStyle = isHover ? t.color : (dark ? 'rgba(12,20,44,.88)' : 'rgba(255,255,255,.92)');
        if (t.weight >= 3 && front > 0.4) { sctx.shadowColor = t.color; sctx.shadowBlur = 16; }
        sctx.fill();
        sctx.shadowBlur = 0;
        sctx.lineWidth = t.weight >= 3 ? 1.8 : 1;
        sctx.strokeStyle = t.color;
        sctx.stroke();
        sctx.fillStyle = isHover ? '#fff' : (dark ? '#e8eefc' : '#0b1220');
        sctx.textAlign = 'center'; sctx.textBaseline = 'middle';
        sctx.fillText(t.name, px, py + 0.5);
        sctx.globalAlpha = 1;
      });
    };

    const frame = () => {
      if (!dragging) {
        velX *= 0.94; velY *= 0.94;
        rotY += velY + (motionOK() ? (hovered ? 0.0007 : 0.0032) : 0);
        rotX = clamp(rotX + velX, -1.25, 1.25);
      }
      render();
      sphereRaf = (sphereVisible && motionOK() && !document.hidden) ? requestAnimationFrame(frame) : null;
    };
    const kick = () => { if (!sphereRaf) sphereRaf = requestAnimationFrame(frame); };

    const setHover = (t) => {
      if (t === hovered) return;
      hovered = t;
      sphereCanvas.style.cursor = t ? 'pointer' : '';
      if (!t) { caption.innerHTML = defaultCaption; return; }
      const desc = uses[alias[t.name] || t.name];
      caption.textContent = '';
      const b = document.createElement('strong'); b.textContent = t.name;
      caption.append(b, desc ? ` — ${desc}` : '');
      if (!motionOK()) kick();
    };
    const pick = (e) => {
      const r = sphereCanvas.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      return techs.filter((t) => t.box && t.depth > -0.35 && x >= t.box.x && x <= t.box.x + t.box.w && y >= t.box.y && y <= t.box.y + t.box.h)
        .sort((a, b) => b.depth - a.depth)[0] || null;
    };

    sphereCanvas.addEventListener('pointerdown', (e) => {
      dragging = true; lastPX = e.clientX; lastPY = e.clientY; velX = velY = 0;
      sphereCanvas.classList.add('is-dragging');
      sphereCanvas.setPointerCapture(e.pointerId);
      kick();
    });
    sphereCanvas.addEventListener('pointermove', (e) => {
      if (dragging) {
        const dx = e.clientX - lastPX, dy = e.clientY - lastPY;
        lastPX = e.clientX; lastPY = e.clientY;
        velY = dx * 0.006; velX = -dy * 0.006;
        rotY += velY; rotX = clamp(rotX + velX, -1.25, 1.25);
        if (!sphereRaf) render();
      } else if (e.pointerType === 'mouse') {
        setHover(pick(e));
      }
    });
    const endDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      sphereCanvas.classList.remove('is-dragging');
      if (e.pointerType !== 'mouse') setHover(pick(e));
      kick();
    };
    sphereCanvas.addEventListener('pointerup', endDrag);
    sphereCanvas.addEventListener('pointercancel', endDrag);
    sphereCanvas.addEventListener('pointerleave', () => { if (!dragging) setHover(null); });

    size(); render();
    new IntersectionObserver(([e]) => { sphereVisible = e.isIntersecting; if (sphereVisible) kick(); }).observe(sphereCanvas);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
    document.addEventListener('themechange', () => { dark = root.getAttribute('data-theme') === 'dark'; render(); });
    let sphereResizeT;
    window.addEventListener('resize', () => { clearTimeout(sphereResizeT); sphereResizeT = setTimeout(() => { size(); render(); }, 150); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(render);
  }

  /* ── Experience: expandable cards ───────────────────────────────────── */
  $$('.tl-card').forEach((card, i) => {
    const list = $('.tl-points', card);
    const items = $$('li', list);
    const VISIBLE = 2;
    if (items.length <= VISIBLE + 1) return;
    items.slice(VISIBLE).forEach((li) => li.classList.add('is-extra'));
    const more = items.length - VISIBLE;
    list.id = list.id || `tl-points-${i}`;
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'tl-toggle';
    btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', list.id);
    const label = () => {
      const open = card.classList.contains('is-expanded');
      btn.innerHTML = `<span>${open ? 'Show less' : `Show ${more} more responsibilities`}</span><i class="fas fa-chevron-down" aria-hidden="true"></i>`;
      btn.setAttribute('aria-expanded', String(open));
    };
    btn.addEventListener('click', () => { card.classList.toggle('is-expanded'); label(); });
    label();
    list.after(btn);
  });

  /* ── Projects: filter ───────────────────────────────────────────────── */
  const projectCards = $$('.project-card');
  const projectsEmpty = $('#projectsEmpty');
  let filterTimer;
  $$('[data-project-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activateTab(btn.closest('.tabs'), btn);
      const f = btn.dataset.projectFilter;
      const matches = (c) => f === 'all' || c.dataset.tags.split(' ').includes(f);
      clearTimeout(filterTimer);
      const fadeMs = motionOK() ? 260 : 0;
      projectCards.forEach((c) => { if (!matches(c)) c.classList.add('is-filtering'); });
      filterTimer = setTimeout(() => {
        let shown = 0;
        projectCards.forEach((c) => {
          const m = matches(c);
          c.classList.toggle('is-hidden', !m);
          if (m) {
            shown++;
            c.classList.add('is-filtering');
            c.classList.add('is-visible');
            requestAnimationFrame(() => requestAnimationFrame(() => c.classList.remove('is-filtering')));
          }
        });
        projectsEmpty.hidden = shown > 0;
      }, fadeMs);
    });
  });

  /* ── Projects: detail modal ─────────────────────────────────────────── */
  const modal = $('#projectModal');
  const modalTitle = $('#modalTitle');
  const modalMeta = $('#modalMeta');
  const modalBody = $('#modalBody');
  const modalTags = $('#modalTags');
  const modalPreview = $('#modalPreview');
  let lastOpener = null;

  const openProject = (card, opener) => {
    lastOpener = opener;
    modal.style.setProperty('--hue', card.style.getPropertyValue('--hue'));
    modalTitle.textContent = $('.project-name', card).textContent;
    modalMeta.innerHTML = $('.project-meta', card).innerHTML;
    modalTags.innerHTML = $('.tags', card).innerHTML;
    modalBody.replaceChildren($('template.project-details', card).content.cloneNode(true));
    const preview = $('.project-preview', card).cloneNode(true);
    preview.style.setProperty('--hue', card.style.getPropertyValue('--hue'));
    modalPreview.replaceChildren(preview);
    if (typeof modal.showModal === 'function') modal.showModal();
    else modal.setAttribute('open', '');
    body.classList.add('no-scroll');
    $('.modal-close', modal).focus();
  };
  const closeProject = () => {
    if (!modal.open) return;
    const done = () => {
      modal.classList.remove('is-closing');
      if (typeof modal.close === 'function') modal.close(); else modal.removeAttribute('open');
      body.classList.remove('no-scroll');
      if (lastOpener) lastOpener.focus({ preventScroll: true });
    };
    if (motionOK()) { modal.classList.add('is-closing'); setTimeout(done, 280); } else done();
  };
  $$('.project-open').forEach((btn) => btn.addEventListener('click', () => openProject(btn.closest('.project-card'), btn)));
  modal.addEventListener('click', (e) => { if (e.target === modal || e.target.closest('[data-close]')) closeProject(); });
  modal.addEventListener('cancel', (e) => { e.preventDefault(); closeProject(); });
  modal.addEventListener('close', () => body.classList.remove('no-scroll'));

  /* ── Counters ───────────────────────────────────────────────────────── */
  const counters = $$('.stat-num[data-count]');
  if (motionOK() && 'IntersectionObserver' in window) {
    counters.forEach((el) => { el.textContent = '0'; });
    const countObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.dataset.count, 10);
        const t0 = performance.now();
        const dur = 1400;
        const step = (now) => {
          const k = clamp((now - t0) / dur, 0, 1);
          el.textContent = String(Math.round(target * (1 - Math.pow(1 - k, 3))));
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        countObs.unobserve(el);
      });
    }, { threshold: 0.6 });
    counters.forEach((el) => countObs.observe(el));
  }

  /* ── Toast + copy email ─────────────────────────────────────────────── */
  const toast = $('#toast');
  let toastT;
  const showToast = (msg) => {
    toast.innerHTML = `<i class="fas fa-circle-check" aria-hidden="true"></i>${msg}`;
    toast.classList.add('is-visible');
    clearTimeout(toastT);
    toastT = setTimeout(() => toast.classList.remove('is-visible'), 2600);
  };
  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      ta.remove();
      return ok;
    }
  };
  const copyBtn = $('#copyEmail');
  copyBtn.addEventListener('click', async () => {
    const ok = await copyText(copyBtn.dataset.email);
    const label = $('span', copyBtn);
    if (ok) {
      showToast('Email copied to clipboard');
      label.textContent = 'Copied!';
      setTimeout(() => { label.textContent = 'Copy email'; }, 2000);
    } else {
      window.location.href = `mailto:${copyBtn.dataset.email}`;
    }
  });

  /* ── Contact form → Google Sheets ───────────────────────────────────── */
  const form = $('#contactForm');
  const formStatus = $('#formStatus');
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const validateField = (input) => {
    const field = input.closest('.field');
    const err = $('.field-error', field);
    const v = input.value.trim();
    let msg = '';
    if (!v) msg = 'This field is required.';
    else if (input.type === 'email' && !EMAIL_RE.test(v)) msg = 'Please enter a valid email address.';
    field.classList.toggle('has-error', !!msg);
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    err.textContent = msg;
    return !msg;
  };
  const inputs = $$('input, textarea', form);
  inputs.forEach((input) => {
    input.addEventListener('blur', () => { if (input.value) validateField(input); });
    input.addEventListener('input', () => { if (input.closest('.field').classList.contains('has-error')) validateField(input); });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const invalid = inputs.filter((i) => !validateField(i));
    if (invalid.length) { invalid[0].focus(); return; }

    const btn = $('button[type="submit"]', form);
    const original = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin" aria-hidden="true"></i><span>Sending…</span>';
    formStatus.className = 'form-status';
    formStatus.textContent = '';

    const payload = {
      fname: $('#fname').value.trim(),
      lname: $('#lname').value.trim(),
      email: $('#email').value.trim(),
      subject: $('#subject').value.trim(),
      message: $('#message').value.trim(),
    };

    try {
      // text/plain avoids a CORS preflight; no-cors means the response is opaque
      await fetch(GAS_WEB_APP_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(payload),
      });
      form.reset();
      inputs.forEach((i) => i.removeAttribute('aria-invalid'));
      formStatus.classList.add('is-success');
      formStatus.textContent = "Message sent! I'll get back to you soon.";
      showToast('Message sent successfully');
    } catch (err) {
      formStatus.classList.add('is-error');
      formStatus.textContent = `Couldn't send your message. Please try again or email ${PROFILE.email}.`;
    } finally {
      btn.disabled = false;
      btn.innerHTML = original;
    }
  });

  /* ── Developer terminal ─────────────────────────────────────────────── */
  const termScreen = $('#terminalScreen');
  const termOut = $('#terminalOutput');
  const termForm = $('#terminalForm');
  const termInput = $('#terminalInput');

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const text = (sel, ctx) => { const el = $(sel, ctx); return el ? el.textContent.trim().replace(/\s+/g, ' ') : ''; };
  const promptHTML = '<span class="prompt"><span class="p-user">visitor</span><span class="p-at">@</span><span class="p-host">selva</span>:<span class="p-path">~</span>$</span>';

  let lineN = 0;
  const print = (html, cls = '') => {
    const div = document.createElement('div');
    div.style.setProperty('--n', Math.min(lineN++, 24));
    div.className = `t-line t-output ${cls}`.trim();
    div.innerHTML = html;
    termOut.appendChild(div);
  };
  const gap = () => { const d = document.createElement('div'); d.className = 't-gap'; termOut.appendChild(d); };
  const scrollTerm = () => { termScreen.scrollTop = termScreen.scrollHeight; };
  const link = (href, label, ext = true) => `<a href="${esc(href)}"${ext ? ' target="_blank" rel="noopener"' : ''}>${esc(label)}</a>`;

  const SECTIONS = ['about', 'skills', 'experience', 'projects', 'terminal', 'education', 'contact'];

  const COMMANDS = {
    help: {
      desc: 'List available commands',
      run() {
        print('<span class="t-bold">Available commands</span>');
        Object.entries(COMMANDS).forEach(([name, c]) => {
          if (c.hidden) return;
          print(`  <span class="t-accent">${name.padEnd(12)}</span><span class="t-muted">${esc(c.desc)}</span>`);
        });
        print('<span class="t-muted">Tip: ↑/↓ for history · Tab to autocomplete · Ctrl+L to clear</span>');
      },
    },
    about: {
      desc: 'Who I am',
      run() {
        print(`<span class="t-bold">${PROFILE.name}</span> <span class="t-muted">—</span> <span class="t-accent">${PROFILE.role}</span>`);
        print(`<span class="t-muted">📍 ${PROFILE.location}</span>`);
        gap();
        print('I build scalable web applications with Laravel, PHP, Java, React, MySQL and REST');
        print('APIs. Currently a Software Developer at <span class="t-blue">Athulya Senior Care</span>, building');
        print('care management systems, invoice automation and WhatsApp workflow integrations.');
        print('Alongside Laravel and PHP, I currently work with <span class="t-accent">Java</span> and <span class="t-accent">React</span>.');
      },
    },
    skills: {
      desc: 'Technical skills',
      run() {
        const core = $$('.skill-card--core .skill-name').map((n) => n.textContent.trim());
        print(`<span class="t-bold">${'Core'.padEnd(10)}</span> ${core.map((s) => `<span class="t-accent">${esc(s)}</span>`).join(' <span class="t-muted">·</span> ')}`);
        const groups = {};
        skillCards.forEach((c) => {
          const layer = text('.skill-layer', c);
          (groups[layer] = groups[layer] || []).push(text('.skill-name', c));
        });
        Object.entries(groups).forEach(([layer, list]) => {
          print(`<span class="t-blue">${esc(layer.padEnd(10))}</span> ${list.map((s) => `<span class="t-green">${esc(s)}</span>`).join(' <span class="t-muted">·</span> ')}`);
        });
        const also = $$('.marquee-track:not([aria-hidden]) li').map((li) => li.textContent.trim());
        print(`<span class="t-blue">${'Also'.padEnd(10)}</span> <span class="t-muted">${esc(also.join(', '))}</span>`);
      },
    },
    projects: {
      desc: 'Featured projects',
      run() {
        projectCards.forEach((c, i) => {
          const status = text('.status', c);
          const color = status === 'Active' ? 't-green' : status === 'Production' ? 't-blue' : 't-yellow';
          print(`<span class="t-muted">${String(i + 1).padStart(2, '0')}</span> <span class="t-bold">${esc(text('.project-name', c))}</span> <span class="${color}">[${esc(status)}]</span>`);
          print(`   <span class="t-muted">${esc(text('.project-summary', c))}</span>`);
          print(`   <span class="t-accent">${esc($$('.tags li', c).map((li) => li.textContent).join(' · '))}</span>`);
        });
        print('<span class="t-muted">→ type</span> <span class="t-accent">goto projects</span> <span class="t-muted">to open the project cards</span>');
      },
    },
    experience: {
      desc: 'Work experience',
      run() {
        tlItems.forEach((item, i) => {
          if (i) gap();
          print(`<span class="t-bold">${esc(text('.tl-role', item))}</span>`);
          print(`<span class="t-blue">${esc(text('.tl-company', item))}</span> <span class="t-muted">|</span> <span class="t-yellow">${esc(text('.tl-period', item))}</span>`);
          $$('.tl-points li', item).slice(0, 3).forEach((li) => print(`  <span class="t-accent">▹</span> ${esc(li.textContent.trim())}`));
        });
      },
    },
    education: {
      desc: 'Education & certifications',
      run() {
        $$('.edu-card').forEach((c) => {
          print(`<span class="t-bold">${esc(text('h3', c))}</span> <span class="t-muted">— ${esc(text('.edu-where', c))} (${esc(text('.edu-when', c))})</span>`);
        });
        gap();
        print('<span class="t-blue">Certifications</span>');
        $$('.edu-sub .edu-col:first-child .cert-list li').forEach((li) => {
          print(`  <span class="t-accent">▹</span> ${esc(text('span', li))} <span class="t-muted">— ${esc(text('small', li))}</span>`);
        });
      },
    },
    contact: {
      desc: 'How to reach me',
      run() {
        print(`<span class="t-blue">${'Email'.padEnd(10)}</span>${link(`mailto:${PROFILE.email}`, PROFILE.email, false)}`);
        print(`<span class="t-blue">${'LinkedIn'.padEnd(10)}</span>${link(PROFILE.linkedin, PROFILE.linkedin.replace('https://', ''))}`);
        print(`<span class="t-blue">${'GitHub'.padEnd(10)}</span>${link(PROFILE.github, PROFILE.github.replace('https://', ''))}`);
        print(`<span class="t-blue">${'Phone'.padEnd(10)}</span>${link(`tel:${PROFILE.phone.replace(/\s/g, '')}`, PROFILE.phone, false)}`);
      },
    },
    resume: {
      desc: 'Download my resume (PDF)',
      run() {
        const a = document.createElement('a');
        a.href = PROFILE.resume; a.download = ''; document.body.appendChild(a); a.click(); a.remove();
        print(`<span class="t-green">✔</span> Downloading resume… ${link(PROFILE.resume, 'open it directly', false)}`);
      },
    },
    social: {
      desc: 'GitHub & LinkedIn links',
      run() {
        print(`${link(PROFILE.github, 'GitHub')} <span class="t-muted">·</span> ${link(PROFILE.linkedin, 'LinkedIn')}`);
      },
    },
    goto: {
      desc: 'Scroll to a section: goto <section>',
      run(args) {
        const target = (args[0] || '').toLowerCase();
        if (!SECTIONS.includes(target)) {
          print(`<span class="t-muted">usage:</span> goto &lt;${SECTIONS.join('|')}&gt;`);
          return;
        }
        print(`<span class="t-muted">Navigating to</span> <span class="t-accent">#${target}</span>…`);
        const el = document.getElementById(target);
        setTimeout(() => el.scrollIntoView({ behavior: motionOK() ? 'smooth' : 'auto' }), 250);
      },
    },
    theme: {
      desc: 'Toggle light/dark theme',
      run() {
        const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        toggleTheme(termInput);
        print(`<span class="t-muted">Theme set to</span> <span class="t-accent">${next}</span>`);
      },
    },
    whoami: { desc: 'Print current user', hidden: true, run() { print('visitor <span class="t-muted">(welcome! try</span> <span class="t-accent">about</span><span class="t-muted">)</span>'); } },
    date: { desc: 'Show date', hidden: true, run() { print(esc(new Date().toString())); } },
    echo: { desc: 'Echo text', hidden: true, run(args) { print(esc(args.join(' '))); } },
    sudo: { desc: '', hidden: true, run() { print('<span class="t-red">Permission denied:</span> nice try 😄 — but you can always <span class="t-accent">contact</span> me.'); } },
    clear: { desc: 'Clear the terminal', run() { termOut.innerHTML = ''; } },
  };
  COMMANDS.cd = { ...COMMANDS.goto, hidden: true };
  COMMANDS.ls = { desc: '', hidden: true, run() { print(SECTIONS.map((s) => `<span class="t-blue">${s}/</span>`).join('  ')); } };

  const history = [];
  let histIdx = 0;

  const runCommand = (raw) => {
    lineN = 0;
    const input = raw.trim();
    const cmdLine = document.createElement('div');
    cmdLine.className = 't-line t-cmd';
    cmdLine.innerHTML = `${promptHTML} <span class="t-bold">${esc(input)}</span>`;
    termOut.appendChild(cmdLine);
    if (input) {
      history.push(input);
      histIdx = history.length;
      const [name, ...args] = input.split(/\s+/);
      const cmd = COMMANDS[name.toLowerCase()];
      if (cmd) cmd.run(args);
      else print(`<span class="t-red">command not found:</span> ${esc(name)}. Type <span class="t-accent">help</span> for a list of commands.`);
      if (name.toLowerCase() !== 'clear') gap();
    }
    scrollTerm();
  };

  termForm.addEventListener('submit', (e) => {
    e.preventDefault();
    runCommand(termInput.value);
    termInput.value = '';
  });

  termInput.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp') {
      if (!history.length) return;
      e.preventDefault();
      histIdx = Math.max(0, histIdx - 1);
      termInput.value = history[histIdx];
    } else if (e.key === 'ArrowDown') {
      if (!history.length) return;
      e.preventDefault();
      histIdx = Math.min(history.length, histIdx + 1);
      termInput.value = history[histIdx] || '';
    } else if (e.key === 'Tab') {
      const v = termInput.value.trim().toLowerCase();
      if (!v) return;
      e.preventDefault();
      const [first, partialArg] = v.split(/\s+/);
      if ((first === 'goto' || first === 'cd') && partialArg !== undefined) {
        const m = SECTIONS.filter((s) => s.startsWith(partialArg));
        if (m.length === 1) termInput.value = `${first} ${m[0]}`;
        else if (m.length > 1) { runCommand(''); print(m.join('  '), 't-muted'); scrollTerm(); }
        return;
      }
      const matches = Object.keys(COMMANDS).filter((k) => !COMMANDS[k].hidden && k.startsWith(v));
      if (matches.length === 1) termInput.value = `${matches[0]} `;
      else if (matches.length > 1) { print(matches.join('  '), 't-muted'); scrollTerm(); }
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      termOut.innerHTML = '';
    }
  });

  termScreen.addEventListener('click', () => {
    if (!window.getSelection().toString()) termInput.focus({ preventScroll: true });
  });

  // chips type the command out, then run it
  let typing = false;
  const typeAndRun = (cmd) => {
    if (typing) return;
    if (!motionOK()) { runCommand(cmd); return; }
    typing = true;
    termInput.value = '';
    let i = 0;
    const tick = () => {
      termInput.value = cmd.slice(0, ++i);
      if (i < cmd.length) setTimeout(tick, 45);
      else setTimeout(() => { runCommand(cmd); termInput.value = ''; typing = false; }, 220);
    };
    tick();
  };
  $$('.terminal-chips [data-cmd]').forEach((btn) => {
    btn.addEventListener('click', () => {
      typeAndRun(btn.dataset.cmd);
      if (fineMQ.matches) termInput.focus({ preventScroll: true });
    });
  });

  // Welcome banner, typed in when the terminal first scrolls into view
  const banner = [
    () => print('<span class="t-ascii"> ____       _              _   _ \n/ ___|  ___| |_   ____ _  | \\ | |\n\\___ \\ / _ \\ \\ \\ / / _` | |  \\| |\n ___) |  __/ |\\ V / (_| | | |\\  |\n|____/ \\___|_| \\_/ \\__,_| |_| \\_|</span>'),
    () => gap(),
    () => print(`Welcome to <span class="t-accent">selva-portfolio</span> v2.0 <span class="t-muted">— ${PROFILE.role}</span>`),
    () => print('Type <span class="t-accent">help</span> to get started, or try <span class="t-accent">about</span>, <span class="t-accent">skills</span>, <span class="t-accent">projects</span>.'),
    () => gap(),
  ];
  let bannerShown = false;
  const showBanner = () => {
    if (bannerShown) return;
    bannerShown = true;
    if (!motionOK()) { banner.forEach((fn) => fn()); scrollTerm(); return; }
    banner.forEach((fn, i) => setTimeout(() => { fn(); scrollTerm(); }, i * 140));
  };
  new IntersectionObserver(([e], obs) => {
    if (e.isIntersecting) { showBanner(); obs.disconnect(); }
  }, { threshold: 0.3 }).observe(termScreen);

  /* ── Misc ───────────────────────────────────────────────────────────── */
  const year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
