/* ═══════════════════════════════════════════════════════════════
   JEOM UI 2.0 — Apple Cinema Video Stage & Theater Modal
   1) Hero Opening Film (smart viewport play/pause, scroll frame shrink,
      glass play/mute/replay controls, live progress bar)
   2) Inline Keynote Film (custom scrubber, 6 live-synced chapters,
      auto audio-conflict prevention)
   3) Global Fullscreen Theater Modal with timestamp deep-linking
   ═══════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  const { $, reducedMotion, onScroll } = root.Showcase;

  function fmtTime(sec) {
    if (!isFinite(sec) || sec < 0) return '00:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  function pauseAllExcept(activeVideo) {
    document.querySelectorAll('video').forEach((v) => {
      if (v !== activeVideo && !v.paused) {
        v.pause();
      }
    });
  }

  /* ───────── 1. HERO OPENING FILM (21s Ambient Cinema) ───────── */
  function initOpeningFilm() {
    const video = $('openingVideo');
    const shell = $('heroFilmShell');
    const playBtn = $('openingPlayBtn');
    const playIcon = $('openingPlayIcon');
    const muteBtn = $('openingMuteBtn');
    const muteLabel = $('openingMuteLabel');
    const replayBtn = $('openingReplayBtn');
    const barFill = $('openingBarFill');
    if (!video || !shell) return;

    let userPaused = reducedMotion.matches;

    function syncPlayUI() {
      const t = root.I18N ? root.I18N.t : (ko) => ko;
      if (playIcon) playIcon.setAttribute('name', video.paused ? 'play' : 'pause');
      if (playBtn) playBtn.setAttribute('aria-label', video.paused ? t('오프닝 영상 재생', 'Play opening film') : t('오프닝 영상 일시정지', 'Pause opening film'));
    }

    function syncMuteUI() {
      const t = root.I18N ? root.I18N.t : (ko) => ko;
      if (muteLabel) muteLabel.textContent = video.muted ? t('소리 켜기', 'Unmute') : t('음소거', 'Mute');
      if (muteBtn) muteBtn.setAttribute('aria-pressed', String(!video.muted));
    }

    if (root.I18N) root.I18N.onLangChange(() => { syncPlayUI(); syncMuteUI(); });

    if (!userPaused) {
      video.muted = true;
      const p = video.play();
      if (p && p.catch) p.catch(() => {});
    } else {
      video.pause();
    }
    syncPlayUI();
    syncMuteUI();

    video.addEventListener('play', syncPlayUI);
    video.addEventListener('pause', syncPlayUI);
    video.addEventListener('timeupdate', () => {
      if (barFill && video.duration) {
        barFill.style.width = `${(video.currentTime / video.duration) * 100}%`;
      }
    });

    if (playBtn) {
      playBtn.addEventListener('click', () => {
        if (video.paused) {
          userPaused = false;
          pauseAllExcept(video);
          video.play().catch(() => {});
        } else {
          userPaused = true;
          video.pause();
        }
      });
    }

    if (muteBtn) {
      muteBtn.addEventListener('click', () => {
        video.muted = !video.muted;
        if (!video.muted && video.paused) {
          userPaused = false;
          pauseAllExcept(video);
          video.play().catch(() => {});
        }
        syncMuteUI();
      });
    }

    if (replayBtn) {
      replayBtn.addEventListener('click', () => {
        userPaused = false;
        pauseAllExcept(video);
        video.currentTime = 0;
        video.play().catch(() => {});
      });
    }

    // Smart viewport pause/resume (Apple battery & focus discipline)
    const visObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const modal = $('filmModal');
            if (!userPaused && (!modal || !modal.open)) {
              video.play().catch(() => {});
            }
          } else if (!video.paused) {
            video.pause();
          }
        });
      },
      { threshold: 0.25 }
    );
    visObs.observe(shell);

    // Apple Keynote Hero-to-Card smooth scroll shrink
    if (!reducedMotion.matches) {
      onScroll(() => {
        const rect = shell.getBoundingClientRect();
        const vh = window.innerHeight;
        // Shrink subtly as the top of the video scrolls past top edge
        const p = Math.max(0, Math.min(1, (-rect.top + 80) / (vh * 0.75)));
        const scale = 1 - p * 0.055;
        const radius = 30 + p * 12;
        shell.style.transform = `scale(${scale.toFixed(4)})`;
        shell.style.borderRadius = `${radius.toFixed(1)}px`;
      });
    }
  }

  /* ───────── 2. INLINE KEYNOTE FILM + 6 LIVE CHAPTERS ───────── */
  function initKeynoteStage() {
    const video = $('keynoteVideo');
    const screen = $('keynoteScreen');
    const bigPlay = $('keynoteBigPlay');
    const playBtn = $('keynotePlayBtn');
    const playIcon = $('keynotePlayIcon');
    const muteBtn = $('keynoteMuteBtn');
    const muteLabel = $('keynoteMuteLabel');
    const scrubber = $('keynoteScrubber');
    const scrubFill = $('keynoteScrubFill');
    const timecode = $('keynoteTimecode');
    const fsBtn = $('keynoteFsBtn');
    const chaptersWrap = $('keynoteChapters');
    if (!video || !screen) return;

    const chapterBtns = chaptersWrap ? Array.from(chaptersWrap.querySelectorAll('.sc-fch')) : [];

    function syncUI() {
      const t = root.I18N ? root.I18N.t : (ko) => ko;
      const playing = !video.paused && !video.ended;
      screen.classList.toggle('is-playing', playing);
      if (playIcon) playIcon.setAttribute('name', playing ? 'pause' : 'play');
      if (muteLabel) muteLabel.textContent = video.muted ? t('소리 켜기', 'Unmute') : t('음소거', 'Mute');
    }
    if (root.I18N) root.I18N.onLangChange(syncUI);

    function togglePlay() {
      if (video.paused || video.ended) {
        pauseAllExcept(video);
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    }

    function seekTo(sec, autoplay) {
      const target = Math.max(0, Math.min(video.duration || 310, sec));
      const doSeek = () => {
        video.currentTime = target;
        if (autoplay) {
          video.muted = false;
          pauseAllExcept(video);
          video.play().catch(() => {});
        }
        syncUI();
      };
      if (video.readyState >= 1) doSeek();
      else {
        video.addEventListener('loadedmetadata', doSeek, { once: true });
        video.load();
      }
    }

    function updateProgress() {
      const cur = video.currentTime || 0;
      const dur = video.duration || 310;
      if (scrubFill) scrubFill.style.width = `${Math.min(100, (cur / dur) * 100)}%`;
      if (timecode) timecode.textContent = `${fmtTime(cur)} / ${fmtTime(dur)}`;

      chapterBtns.forEach((btn) => {
        const s = Number(btn.dataset.start);
        const e = Number(btn.dataset.end);
        const active = cur >= s && cur < e;
        btn.classList.toggle('is-active', active);
        const pct = cur <= s ? 0 : cur >= e ? 100 : ((cur - s) / (e - s)) * 100;
        btn.style.setProperty('--ch-pct', `${pct.toFixed(1)}%`);
      });
    }

    video.addEventListener('play', syncUI);
    video.addEventListener('pause', syncUI);
    video.addEventListener('ended', syncUI);
    video.addEventListener('loadedmetadata', updateProgress);
    video.addEventListener('timeupdate', updateProgress);

    if (bigPlay) bigPlay.addEventListener('click', (e) => { e.stopPropagation(); togglePlay(); });
    if (playBtn) playBtn.addEventListener('click', (e) => { e.stopPropagation(); togglePlay(); });
    screen.addEventListener('click', (e) => {
      if (e.target.closest('.sc-keynote-bar')) return;
      togglePlay();
    });

    if (muteBtn) {
      muteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        video.muted = !video.muted;
        syncUI();
      });
    }

    if (fsBtn) {
      fsBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
        else if (screen.requestFullscreen) screen.requestFullscreen().catch(() => {});
      });
    }

    // Scrubber pointer drag
    if (scrubber) {
      let dragging = false;
      const scrubAt = (clientX) => {
        const rect = scrubber.getBoundingClientRect();
        const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
        if (video.duration) video.currentTime = ratio * video.duration;
        updateProgress();
      };
      scrubber.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        dragging = true;
        scrubber.setPointerCapture(e.pointerId);
        scrubAt(e.clientX);
      });
      scrubber.addEventListener('pointermove', (e) => { if (dragging) scrubAt(e.clientX); });
      scrubber.addEventListener('pointerup', () => { dragging = false; });
      scrubber.addEventListener('pointercancel', () => { dragging = false; });
    }

    // Chapter clicks
    chapterBtns.forEach((btn) => {
      btn.addEventListener('click', () => seekTo(Number(btn.dataset.start), true));
    });

    syncUI();
    updateProgress();
  }

  /* ───────── 3. APPLE THEATER MODAL (<dialog id="filmModal">) ───────── */
  function initTheaterModal() {
    const modal = $('filmModal');
    const video = $('modalKeynoteVideo');
    const closeBtn = $('closeFilmModal');
    const chipsWrap = $('modalChapters');
    if (!modal || !video) return;

    const chips = chipsWrap ? Array.from(chipsWrap.querySelectorAll('.sc-theater__chip')) : [];

    function openAt(sec) {
      pauseAllExcept(video);
      if (!modal.open && modal.showModal) modal.showModal();
      const jumpAndPlay = () => {
        if (typeof sec === 'number' && !isNaN(sec)) video.currentTime = sec;
        video.muted = false;
        video.play().catch(() => {});
      };
      if (video.readyState >= 1) jumpAndPlay();
      else {
        video.addEventListener('loadedmetadata', jumpAndPlay, { once: true });
        video.load();
      }
    }

    function closeModal() {
      video.pause();
      if (modal.open) modal.close();
    }

    document.addEventListener('click', (e) => {
      const trigger = e.target.closest && e.target.closest('[data-open-film]');
      if (!trigger) return;
      e.preventDefault();
      const t = trigger.dataset.filmTime ? Number(trigger.dataset.filmTime) : 0;
      openAt(t);
    });

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('close', () => video.pause());
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        openAt(Number(chip.dataset.start));
      });
    });

    video.addEventListener('timeupdate', () => {
      const cur = video.currentTime || 0;
      chips.forEach((chip) => {
        const s = Number(chip.dataset.start);
        const e = Number(chip.dataset.end);
        chip.classList.toggle('is-active', cur >= s && cur < e);
      });
    });

    // Optional deep-link ?film=<seconds> opens theater modal directly at chapter
    const params = new URLSearchParams(window.location.search);
    if (params.has('film')) {
      const sec = Number(params.get('film'));
      if (!isNaN(sec)) setTimeout(() => openAt(sec), 250);
    }
  }

  root.ShowcaseVideo = {
    initOpeningFilm,
    initKeynoteStage,
    initTheaterModal,
  };
})(window);
