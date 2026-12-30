/* ═══════════════════════════════════════════════════════════════
   JEOM UI 3.0 — Interactive 3D Engine
   1) 60fps 3D Dot Matrix Sculpture (Sphere / Wave / Torus morphing + 360° drag inertia)
   2) Scroll-Driven 3D Titanium Phone Stage with Live Interactive JEOM UI App
   3) Cinematic Studio Media Scroll Parallax
   ═══════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  const { $, getVar, isLightMode, reducedMotion, onThemeChange, onScroll } = root.Showcase;

  /* ───────── 1. INTERACTIVE 3D DOT SCULPTURE ───────── */
  function initDotSculpture(canvasId, modeGroupId) {
    const canvas = $(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const modeGroup = $(modeGroupId);

    const COUNT = 324; // 18 x 18
    const GRID = 18;
    const pts = [];
    for (let i = 0; i < COUNT; i++) {
      pts.push({ x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0, role: 'off', idx: i });
    }

    let mode = 'sphere';
    let w = 0, h = 0, dpr = 1;
    let rotX = 0.28, rotY = 0.4;
    let velX = 0, velY = 0.0045;
    let dragging = false, lastX = 0, lastY = 0;
    let colors = { off: '#2A2A2E', dim: '#3F6A87', on: '#F5F5F5', sky: '#7EC8F8' };

    function syncColors() {
      colors = {
        off: getVar('--jm-dot-off') || '#2A2A2E',
        dim: getVar('--jm-dot-dim') || '#3F6A87',
        on: getVar('--jm-dot-on') || '#F5F5F5',
        sky: getVar('--jm-accent') || '#7EC8F8',
      };
    }

    function computeTargets(t) {
      const golden = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < COUNT; i++) {
        const p = pts[i];
        if (mode === 'sphere') {
          const y = 1 - (i / (COUNT - 1)) * 2;
          const r = Math.sqrt(Math.max(0, 1 - y * y));
          const theta = golden * i;
          const R = 1.05;
          p.tx = Math.cos(theta) * r * R;
          p.ty = y * R;
          p.tz = Math.sin(theta) * r * R;
          const band = Math.abs(y - Math.sin(t * 0.9) * 0.25);
          const orbitAng = (theta - t * 1.8) % (Math.PI * 2);
          const normAng = Math.abs(((orbitAng + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
          if (band < 0.09 && normAng < 0.42) p.role = 'sky';
          else if (band < 0.16 && normAng < 0.95) p.role = 'dim';
          else if (band < 0.26 || Math.abs(y) > 0.86) p.role = 'on';
          else p.role = 'off';
        } else if (mode === 'wave') {
          const gx = (i % GRID) / (GRID - 1) - 0.5;
          const gz = Math.floor(i / GRID) / (GRID - 1) - 0.5;
          const dist = Math.hypot(gx, gz);
          const wy = Math.sin(dist * 9.5 - t * 2.4) * 0.34 * Math.exp(-dist * 1.15);
          p.tx = gx * 2.35;
          p.ty = wy;
          p.tz = gz * 2.35;
          if (wy > 0.21) p.role = 'sky';
          else if (wy > 0.09) p.role = 'on';
          else if (wy > -0.02) p.role = 'dim';
          else p.role = 'off';
        } else {
          // torus (3D ring)
          const u = ((i % 36) / 36) * Math.PI * 2;
          const v = (Math.floor(i / 36) / 9) * Math.PI * 2;
          const R = 0.86, r = 0.30;
          p.tx = (R + r * Math.cos(v)) * Math.cos(u);
          p.ty = r * Math.sin(v);
          p.tz = (R + r * Math.cos(v)) * Math.sin(u);
          const phase = ((u - t * 1.4) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
          if (phase < 0.35) p.role = 'sky';
          else if (phase < 1.05) p.role = 'dim';
          else if (phase < 3.6) p.role = 'on';
          else p.role = 'off';
        }
      }
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    canvas.addEventListener('pointerdown', (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      velY = dx * 0.008;
      velX = dy * 0.008;
      rotY += velY;
      rotX = Math.max(-1.2, Math.min(1.2, rotX + velX));
    });
    const endDrag = () => { dragging = false; };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);

    if (modeGroup) {
      modeGroup.addEventListener('change', (e) => {
        mode = e.detail.value;
        velY += 0.025;
      });
    }

    // Initialize positions immediately
    computeTargets(0);
    pts.forEach((p) => { p.x = p.tx; p.y = p.ty; p.z = p.tz; });

    function render(now) {
      const t = now * 0.001;
      computeTargets(t);

      if (!dragging) {
        rotY += velY;
        rotX = Math.max(-1.1, Math.min(1.1, rotX + velX));
        velY = velY * 0.94 + 0.0038 * 0.06;
        velX *= 0.92;
      }

      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX), sinX = Math.sin(rotX);
      const scale = Math.min(w, h) * 0.36;
      const cx = w * 0.5;
      const cy = h * 0.5;
      const fov = 3.2;
      const light = isLightMode();

      const projected = new Array(COUNT);
      for (let i = 0; i < COUNT; i++) {
        const p = pts[i];
        p.x += (p.tx - p.x) * 0.11;
        p.y += (p.ty - p.y) * 0.11;
        p.z += (p.tz - p.z) * 0.11;

        // Rotate Y then X
        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.x * sinY + p.z * cosY;
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = p.y * sinX + z1 * cosX;

        const persp = fov / (fov + z2 + 1.4);
        projected[i] = {
          sx: cx + x1 * scale * persp,
          sy: cy + y2 * scale * persp,
          z: z2,
          persp,
          role: p.role,
        };
      }

      projected.sort((a, b) => b.z - a.z);

      ctx.clearRect(0, 0, w, h);

      // Subtle core halo
      const halo = ctx.createRadialGradient(cx, cy, 4, cx, cy, scale * 1.15);
      halo.addColorStop(0, light ? 'rgba(44,148,220,0.08)' : 'rgba(126,200,248,0.10)');
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < COUNT; i++) {
        const d = projected[i];
        const depthFade = Math.max(0.16, Math.min(1, (1.35 - d.z) / 2.2));
        const baseR = d.role === 'sky' ? 4.3 : d.role === 'on' ? 3.5 : d.role === 'dim' ? 3.0 : 2.3;
        const r = Math.max(1.1, baseR * d.persp * (scale / 145));

        if (d.role === 'sky') {
          ctx.save();
          ctx.globalAlpha = depthFade * 0.35;
          ctx.fillStyle = colors.sky;
          ctx.beginPath();
          ctx.arc(d.sx, d.sy, r * 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        ctx.globalAlpha = d.role === 'off' ? depthFade * 0.55 : depthFade;
        ctx.fillStyle = colors[d.role];
        ctx.beginPath();
        ctx.arc(d.sx, d.sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function loop(now) {
      const rect = canvas.getBoundingClientRect();
      if (rect.bottom > -120 && rect.top < window.innerHeight + 120) {
        render(now);
      }
      if (!reducedMotion.matches) requestAnimationFrame(loop);
    }

    syncColors();
    onThemeChange(() => { syncColors(); render(performance.now()); });
    window.addEventListener('resize', () => { resize(); render(performance.now()); });
    resize();
    render(performance.now());
    if (!reducedMotion.matches) requestAnimationFrame(loop);
  }

  /* ───────── 2. SCROLL-DRIVEN 3D TITANIUM PHONE STAGE ───────── */
  function initDeviceStage() {
    const stage = $('deviceStage');
    const phone = $('titaniumPhone');
    const glare = $('phoneGlare');
    if (!stage || !phone) return;

    let scrollRx = 18;
    let scrollRy = -8;
    let scrollScale = 0.92;
    let hoverRx = 0;
    let hoverRy = 0;

    function applyTransform() {
      if (reducedMotion.matches) {
        phone.style.transform = 'none';
        return;
      }
      const rx = scrollRx + hoverRx;
      const ry = scrollRy + hoverRy;
      phone.style.transform = `perspective(1400px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${scrollScale.toFixed(4)})`;
    }

    onScroll(() => {
      const rect = stage.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when entering bottom, 1 when centered
      const progress = Math.max(0, Math.min(1, (vh * 0.92 - rect.top) / (vh * 0.72)));
      const eased = 1 - Math.pow(1 - progress, 3);
      scrollRx = (1 - eased) * 20;
      scrollRy = (1 - eased) * -10;
      scrollScale = 0.91 + eased * 0.09;
      applyTransform();
    });

    stage.addEventListener('pointermove', (e) => {
      if (reducedMotion.matches) return;
      const rect = phone.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));
      hoverRy = nx * 5.5;
      hoverRx = -ny * 4.5;
      if (glare) {
        const px = ((e.clientX - rect.left) / rect.width) * 100;
        const py = ((e.clientY - rect.top) / rect.height) * 100;
        glare.style.background = `radial-gradient(circle at ${px.toFixed(1)}% ${py.toFixed(1)}%, rgba(255,255,255,0.16), transparent 56%)`;
      }
      applyTransform();
    });

    stage.addEventListener('pointerleave', () => {
      hoverRx = 0;
      hoverRy = 0;
      if (glare) glare.style.background = '';
      applyTransform();
    });

    applyTransform();

    // Live interactive JEOM UI app inside the 3D phone
    const pClock = $('phoneClock');
    const pStatusTime = $('phoneStatusTime');
    const pSec = $('phoneSec');
    function tickPhone() {
      const now = new Date();
      const hm = now.toTimeString().slice(0, 5);
      if (pClock) pClock.value = hm;
      if (pStatusTime) pStatusTime.textContent = hm;
      if (pSec) pSec.value = now.getSeconds();
    }
    tickPhone();
    setInterval(tickPhone, 1000);

    // Phone inner tab navigation
    const pNav = $('phoneNav');
    if (pNav) {
      const links = Array.from(pNav.querySelectorAll('a[data-phone-tab]'));
      links.forEach((a) => {
        a.addEventListener('click', (e) => {
          e.preventDefault();
          const target = a.dataset.phoneTab;
          links.forEach((l) => {
            if (l === a) l.setAttribute('aria-current', 'page');
            else l.removeAttribute('aria-current');
          });
          document.querySelectorAll('[data-phone-view]').forEach((v) => {
            v.hidden = v.dataset.phoneView !== target;
          });
        });
      });
    }

    // Phone ring slider
    const pSlider = $('phoneRingSlider');
    if (pSlider) {
      pSlider.addEventListener('input', (e) => {
        $('phoneRing').value = e.target.value;
        $('phoneRingText').value = e.target.value + '%';
      });
    }

    // Phone wave player
    const pWave = $('phoneWave');
    if (pWave) {
      const wData = Array.from({ length: 24 }, (_, i) => +(.2 + .76 * Math.abs(Math.sin(i * 0.62) * Math.cos(i * 0.25 + 0.4))).toFixed(2));
      pWave.values = wData;
      let played = 10, playing = false, timer = null;
      pWave.played = played;

      $('phonePlayBtn').addEventListener('click', () => {
        playing = !playing;
        $('phonePlayIcon').setAttribute('name', playing ? 'pause' : 'play');
        clearInterval(timer);
        if (playing) {
          timer = setInterval(() => {
            played = (played + 1) % wData.length;
            pWave.played = played;
          }, 230);
        }
      });

      pWave.addEventListener('click', (e) => {
        const svg = pWave.querySelector('svg');
        if (!svg) return;
        const rect = svg.getBoundingClientRect();
        played = Math.round(Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)) * (wData.length - 1));
        pWave.played = played;
      });
    }

    // Phone switches feedback
    const phoneCtrl = $('phoneControls');
    if (phoneCtrl) {
      phoneCtrl.addEventListener('change', (e) => {
        const sw = e.target.closest('jm-switch');
        if (!sw) return;
        const t = root.I18N ? root.I18N.t : (ko) => ko;
        const lbl = sw.getAttribute('aria-label') || t('설정', 'Setting');
        Jeom.toast(`${lbl} ${sw.checked ? t('켜짐', 'On') : t('꺼짐', 'Off')}`, { icon: sw.checked ? 'check' : 'moon' });
      });
    }
  }

  /* ───────── 3. CINEMATIC MEDIA PARALLAX ───────── */
  function initMediaParallax() {
    const imgs = Array.from(document.querySelectorAll('.sc-media-frame img'));
    if (!imgs.length || reducedMotion.matches) return;
    onScroll(() => {
      const vh = window.innerHeight;
      imgs.forEach((img) => {
        const rect = img.parentElement.getBoundingClientRect();
        if (rect.bottom < -100 || rect.top > vh + 100) return;
        const progress = Math.max(0, Math.min(1, (vh - rect.top) / (vh + rect.height)));
        const scale = 1.09 - progress * 0.08;
        const ty = (progress - 0.5) * 28;
        img.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
      });
    });
  }

  root.Showcase3D = {
    initDotSculpture,
    initDeviceStage,
    initMediaParallax,
  };
})(window);
