/* Home (Overview) Page Interactions — Cinema Hero + Keynote + 3D Device + 3D Sculpture + Split Curtain */
(function () {
  'use strict';
  const { $, getVar, reducedMotion, onThemeChange, onScroll, initCounters, initSplitCurtain } = window.Showcase;

  /* ── 1. Hero Interactive Dot Field ── */
  const heroDotField = (function () {
    const canvas = $('heroCanvas');
    if (!canvas) return { syncColors: () => {} };
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, dpr = 1;
    const pitch = 24;
    const baseRadius = 2.0;
    const mouse = { x: -9999, y: -9999, active: false };
    const ripples = [];
    let colors = { off: '#2A2A2E', on: '#F5F5F5', sky: '#7EC8F8' };

    function syncColors() {
      colors = {
        off: getVar('--jm-dot-off') || '#2A2A2E',
        on: getVar('--jm-dot-on') || '#F5F5F5',
        sky: getVar('--jm-accent') || '#7EC8F8',
      };
      drawFrame(performance.now());
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawFrame(performance.now());
    }

    function spawnRipple(x, y) {
      ripples.push({ x, y, born: performance.now(), maxR: Math.max(w, h) * 0.56 });
      if (ripples.length > 5) ripples.shift();
    }

    canvas.addEventListener('pointermove', (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = true;
    });
    canvas.addEventListener('pointerleave', () => { mouse.active = false; });
    canvas.addEventListener('pointerdown', (e) => {
      const rect = canvas.getBoundingClientRect();
      spawnRipple(e.clientX - rect.left, e.clientY - rect.top);
    });

    function drawFrame(now) {
      ctx.clearRect(0, 0, w, h);
      const cols = Math.ceil(w / pitch) + 1;
      const rows = Math.ceil(h / pitch) + 1;
      const offX = (w - (cols - 1) * pitch) / 2;
      const offY = (h - (rows - 1) * pitch) / 2;
      for (let i = ripples.length - 1; i >= 0; i--) {
        if (now - ripples[i].born > 1700) ripples.splice(i, 1);
      }

      const ambientT = now * 0.001;
      const light = window.Showcase.isLightMode();

      for (let r = 0; r < rows; r++) {
        const y = offY + r * pitch;
        for (let c = 0; c < cols; c++) {
          const x = offX + c * pitch;
          let skyWeight = 0;
          let onWeight = 0;

          if (!reducedMotion.matches) {
            const wave = Math.sin(c * 0.22 - ambientT) * Math.cos(r * 0.2 + ambientT * 0.65);
            if (wave > 0.76) onWeight = Math.max(onWeight, (wave - 0.76) * 1.1);
          }

          if (mouse.active) {
            const dist = Math.hypot(x - mouse.x, y - mouse.y);
            if (dist < 180) {
              const t = 1 - dist / 180;
              onWeight = Math.max(onWeight, t * t);
              if (dist < 70) skyWeight = Math.max(skyWeight, (1 - dist / 70) * 0.92);
            }
          }

          for (const rp of ripples) {
            const age = (now - rp.born) / 1450;
            const radius = age * rp.maxR;
            const dist = Math.hypot(x - rp.x, y - rp.y);
            const band = Math.abs(dist - radius);
            if (band < 50) skyWeight = Math.max(skyWeight, (1 - band / 50) * (1 - age));
          }

          let fill = colors.off;
          let rad = baseRadius;
          let alpha = light ? 0.30 : 0.42;

          if (skyWeight > 0.1) {
            fill = colors.sky;
            rad = baseRadius + skyWeight * 2.2;
            alpha = 0.42 + skyWeight * 0.56;
          } else if (onWeight > 0.08) {
            fill = colors.on;
            rad = baseRadius + onWeight * 1.2;
            alpha = (light ? 0.14 : 0.18) + onWeight * (light ? 0.28 : 0.52);
          }

          ctx.globalAlpha = alpha;
          ctx.fillStyle = fill;
          ctx.beginPath();
          ctx.arc(x, y, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }

    function loop(now) {
      if (window.scrollY < (h || 900) * 1.3) drawFrame(now);
      if (!reducedMotion.matches) requestAnimationFrame(loop);
    }

    syncColors();
    window.addEventListener('resize', resize);
    resize();

    if (!reducedMotion.matches) {
      setTimeout(() => spawnRipple(w * 0.5, h * 0.22), 260);
      requestAnimationFrame(loop);
    }
    return { syncColors };
  })();

  onThemeChange(() => heroDotField.syncColors());

  /* ── 2. Scroll-Driven Manifesto Highlight ── */
  const manifestoSection = $('manifesto');
  const manifestoPhrases = Array.from(document.querySelectorAll('.sc-manifesto__phrase'));

  onScroll(() => {
    if (manifestoSection && manifestoPhrases.length) {
      const rect = manifestoSection.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = Math.min(1, Math.max(0, (vh * 0.78 - rect.top) / (rect.height * 0.72 + vh * 0.25)));
      const litCount = Math.max(1, Math.ceil(progress * manifestoPhrases.length));
      manifestoPhrases.forEach((ph, idx) => ph.classList.toggle('is-lit', idx < litCount));
    }
  });

  /* ── 3. Init Cinema Videos, 3D Engines, Split Curtain & Counters ── */
  if (window.ShowcaseVideo) {
    window.ShowcaseVideo.initOpeningFilm();
    window.ShowcaseVideo.initKeynoteStage();
    window.ShowcaseVideo.initTheaterModal();
  }
  if (window.Showcase3D) {
    window.Showcase3D.initDeviceStage();
    window.Showcase3D.initDotSculpture('dotSculptureCanvas', 'sculptureMode');
    window.Showcase3D.initMediaParallax();
  }
  initSplitCurtain('splitContainer', 'splitOverlay', 'splitHandle');
  initCounters($('homeSpecs'));
})();
