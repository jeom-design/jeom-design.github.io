/* ═══════════════════════════════════════════════════════════════
   JEOM UI 3.0 — Shared Core Utilities across All Pages
   Persistent theme (localStorage + Circular View Transition),
   scroll progress, reveal guard, pointer spotlight, spec counters.
   ═══════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const themeListeners = new Set();

  function $(id) { return document.getElementById(id); }

  function getVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  function isLightMode() {
    const t = document.documentElement.dataset.theme;
    if (t === 'light') return true;
    if (t === 'auto') return window.matchMedia('(prefers-color-scheme: light)').matches;
    return false;
  }

  function copyText(text, msg) {
    const label = msg || (root.I18N ? root.I18N.t('복사했어요', 'Copied') : '복사했어요');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => Jeom.toast(label, { icon: 'check' }),
        () => fallbackCopy(text, label)
      );
    } else {
      fallbackCopy(text, label);
    }
  }

  function fallbackCopy(text, msg) {
    const label = msg || (root.I18N ? root.I18N.t('복사했어요', 'Copied') : '복사했어요');
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (_) {}
    ta.remove();
    Jeom.toast(label, { icon: 'check' });
  }

  /* ── Persistent Theme Switch with Circular View Transition ── */
  const globalTheme = $('globalTheme');
  let lastClick = { x: window.innerWidth * 0.88, y: 29 };

  function syncThemeRadio(val) {
    if (!globalTheme) return;
    globalTheme.querySelectorAll('[role="radio"]').forEach((btn) => {
      const on = btn.value === val;
      btn.setAttribute('aria-checked', String(on));
      btn.tabIndex = on ? 0 : -1;
    });
  }

  const initialTheme = document.documentElement.dataset.theme || 'dark';
  syncThemeRadio(initialTheme);

  function syncBrandFavicons() {
    const mode = isLightMode() ? 'light' : 'dark';
    const svg = $('brandFaviconSvg');
    const f32 = $('brandFavicon32');
    const f16 = $('brandFavicon16');
    const touch = $('brandTouchIcon');
    if (svg) svg.href = `assets/brand/svg/jeom-app-icon-${mode}.svg`;
    if (f32) f32.href = `assets/brand/favicons/favicon-${mode}-32.png`;
    if (f16) f16.href = `assets/brand/favicons/favicon-${mode}-16.png`;
    if (touch) touch.href = `assets/brand/app-icons/apple-touch-icon-${mode}-180.png`;
  }
  syncBrandFavicons();
  window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', syncBrandFavicons);

  function applyTheme(next) {
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('jeom-theme', next); } catch (_) {}
    syncBrandFavicons();
    themeListeners.forEach((fn) => fn(next));
  }

  if (globalTheme) {
    globalTheme.addEventListener('pointerdown', (e) => {
      lastClick = { x: e.clientX, y: e.clientY };
    });
    globalTheme.addEventListener('change', (e) => {
      const next = e.detail.value;
      if (!document.startViewTransition || reducedMotion.matches) {
        applyTheme(next);
        return;
      }
      const x = lastClick.x;
      const y = lastClick.y;
      const maxR = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );
      document.documentElement.style.setProperty('--vt-x', `${x}px`);
      document.documentElement.style.setProperty('--vt-y', `${y}px`);
      document.documentElement.style.setProperty('--vt-r', `${maxR}px`);
      document.documentElement.classList.add('is-vt-theme');
      const vt = document.startViewTransition(() => applyTheme(next));
      vt.ready.catch(() => {});
      vt.finished.catch(() => {}).finally(() => document.documentElement.classList.remove('is-vt-theme'));
    });
  }

  /* ── Scroll Progress, Nav Glass, Reveal Safety Guard ── */
  const siteNav = $('siteNav');
  const scrollProgress = $('scrollProgress');
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  const scrollCallbacks = new Set();

  function forceRevealVisible() {
    const vh = window.innerHeight;
    for (const el of revealEls) {
      if (el.classList.contains('is-visible')) continue;
      if (el.getBoundingClientRect().top < vh * 0.96) el.classList.add('is-visible');
    }
  }

  let ticking = false;
  function flushScroll() {
    ticking = false;
    const y = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollProgress) {
      const pct = maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0;
      scrollProgress.style.transform = `scaleX(${pct})`;
    }
    if (siteNav && !siteNav.classList.contains('is-subpage')) {
      siteNav.classList.toggle('is-scrolled', y > 24);
    }
    forceRevealVisible();
    scrollCallbacks.forEach((fn) => fn(y));
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(flushScroll);
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', forceRevealVisible, { passive: true });

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.05, rootMargin: '0px 0px -20px 0px' }
  );
  revealEls.forEach((el) => revealObserver.observe(el));
  flushScroll();

  /* ── Pointer Spotlight Sheen ── */
  if (!reducedMotion.matches) {
    document.querySelectorAll('.sc-spotlight').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        card.style.setProperty('--my', `${e.clientY - rect.top}px`);
        card.style.setProperty('--spot-alpha', '1');
      });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--spot-alpha', '0');
      });
    });
  }

  /* ── Global data-toast trigger ── */
  document.addEventListener('click', (e) => {
    const btn = e.target.closest && e.target.closest('[data-toast]');
    if (btn) Jeom.toast(btn.dataset.toast, { icon: 'check' });
  });

  /* ── Animated Spec Counters ── */
  function initCounters(container) {
    if (!container || reducedMotion.matches) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          obs.disconnect();
          const vals = Array.from(container.querySelectorAll('[data-count-to]'));
          const start = performance.now();
          const duration = 950;
          function animate(now) {
            const t = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            vals.forEach((el) => {
              const target = Number(el.dataset.countTo);
              const prefix = el.dataset.countPrefix || '';
              const suffix = el.dataset.countSuffix || '';
              const cur = Math.round(target * eased);
              const formatted = el.dataset.countComma ? cur.toLocaleString() : String(cur);
              el.textContent = `${prefix}${formatted}${suffix}`;
            });
            if (t < 1) requestAnimationFrame(animate);
          }
          requestAnimationFrame(animate);
        });
      },
      { threshold: 0.3 }
    );
    obs.observe(container);
  }

  /* ── Split Curtain Controller (reusable) ── */
  function initSplitCurtain(containerId, overlayId, handleId) {
    const container = $(containerId);
    const overlay = $(overlayId);
    const handle = $(handleId);
    if (!container || !overlay || !handle) return;

    let pct = 50;
    let dragging = false;
    let touched = false;
    let peekRaf = 0;

    function setSplit(next) {
      pct = Math.max(8, Math.min(92, next));
      overlay.style.clipPath = `inset(0 0 0 ${pct}%)`;
      handle.style.left = `${pct}%`;
      handle.setAttribute('aria-valuenow', String(Math.round(pct)));
    }
    setSplit(50);

    function cancelPeek() {
      touched = true;
      cancelAnimationFrame(peekRaf);
    }

    function fromX(clientX) {
      const rect = container.getBoundingClientRect();
      setSplit(((clientX - rect.left) / rect.width) * 100);
    }

    handle.addEventListener('pointerdown', (e) => {
      cancelPeek();
      dragging = true;
      handle.setPointerCapture(e.pointerId);
      fromX(e.clientX);
    });
    container.addEventListener('pointerdown', (e) => {
      if (e.target.closest('#' + handleId)) return;
      cancelPeek();
      dragging = true;
      fromX(e.clientX);
    });
    window.addEventListener('pointermove', (e) => { if (dragging) fromX(e.clientX); });
    window.addEventListener('pointerup', () => { dragging = false; });
    window.addEventListener('pointercancel', () => { dragging = false; });

    handle.addEventListener('keydown', (e) => {
      cancelPeek();
      const step = e.shiftKey ? 10 : 3;
      if (e.key === 'ArrowLeft') { e.preventDefault(); setSplit(pct - step); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); setSplit(pct + step); }
      else if (e.key === 'Home') { e.preventDefault(); setSplit(8); }
      else if (e.key === 'End') { e.preventDefault(); setSplit(92); }
    });

    if (!reducedMotion.matches) {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting || touched) return;
            obs.disconnect();
            const start = performance.now();
            const duration = 2000;
            function tick(now) {
              if (touched) return;
              const t = Math.min(1, (now - start) / duration);
              const offset = Math.sin(t * Math.PI * 2) * 16 * Math.sin(t * Math.PI);
              setSplit(50 - offset);
              if (t < 1) peekRaf = requestAnimationFrame(tick);
              else setSplit(50);
            }
            peekRaf = requestAnimationFrame(tick);
          });
        },
        { threshold: 0.45 }
      );
      obs.observe(container);
    }
  }

  root.Showcase = {
    $,
    getVar,
    isLightMode,
    copyText,
    reducedMotion,
    onThemeChange: (fn) => themeListeners.add(fn),
    onScroll: (fn) => scrollCallbacks.add(fn),
    initCounters,
    initSplitCurtain,
  };
})(window);
