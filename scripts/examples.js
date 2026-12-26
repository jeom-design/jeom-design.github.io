/* Live Interactive Example Web Services & 5 Mobile Apps — JEOM UI 2.0 */
(function () {
  'use strict';
  const { $ } = window.Showcase;
  const { t, isEn, onLangChange } = window.I18N;

  /* ── Browser Address Bar Sync on App Switch ── */
  $('exTabs').addEventListener('click', (e) => {
    const tab = e.target.closest('[role="tab"]');
    if (tab && tab.dataset.url) $('exUrl').textContent = tab.dataset.url;
  });

  /* ───────── APP 1: SMART HOME DASHBOARD ───────── */
  const homeSwitches = $('homeSwitches');
  function recalcHomeWatts() {
    let total = 0;
    let active = 0;
    homeSwitches.querySelectorAll('jm-switch').forEach((sw) => {
      const w = Number(sw.dataset.watt || 0);
      const cell = $(sw.dataset.row);
      if (sw.checked) {
        total += w;
        active++;
        if (cell) cell.textContent = `${w}W`;
      } else {
        if (cell) cell.textContent = '0W';
      }
    });
    $('homeLiveWatt').value = `${total}W`;
    $('homeActiveCount').textContent = t(`${active}대 켜짐`, `${active} active`);
  }
  homeSwitches.addEventListener('change', recalcHomeWatts);

  function syncHomeRangeLabel() {
    const [lo, hi] = ($('homeRange').value || '19,23').split(',');
    $('homeRangeText').value = `${lo}-${hi}°`;
    $('homeRangeLabel').textContent = t(`희망 범위 ${lo}° – ${hi}°`, `Target range ${lo}° – ${hi}°`);
  }
  $('homeRange').addEventListener('input', syncHomeRangeLabel);

  $('homeChartPeriod').addEventListener('change', (e) => {
    const chart = $('exHomeChart');
    if (e.detail.value === 'week') {
      chart.setAttribute('values', '3.2,4.1,2.8,5.6,4.4,6.8,5.1');
      chart.setAttribute('compare', '4,3.6,3.9,4.8,5,5.9,6.2');
    } else {
      chart.setAttribute('values', '4.8,3.9,4.5,5.2,6.1,5.4,4.9');
      chart.setAttribute('compare', '4.2,4.4,4.1,4.9,5.5,5.8,5.1');
    }
  });

  document.querySelectorAll('[data-home-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-home-nav]').forEach((b) => {
        if (b === btn) b.setAttribute('aria-current', 'page');
        else b.removeAttribute('aria-current');
      });
      Jeom.toast(t(`${btn.textContent.trim()} 보기`, `Viewing ${btn.textContent.trim()}`), { icon: 'check', time: 1600 });
    });
  });

  /* ───────── APP 2: HEALTH & FOCUS TRACKER ───────── */
  $('healthSlider').addEventListener('input', (e) => {
    const v = e.target.value;
    $('healthRing').value = v;
    $('healthRingVal').value = `${v}%`;
    $('healthRingCenter').value = `${v}%`;
  });

  const healthBarVals = [0, 0, 0, 0, 0, 0, 1, 3, 5, 2, 1, 2, 6, 4, 1, 2, 1, 3, 7, 5, 2, 1, 0, 0];
  let selectedHourIdx = 18;
  function syncHealthBarCaption() {
    const hh = String(selectedHourIdx).padStart(2, '0');
    const st = (healthBarVals[selectedHourIdx] * 100).toLocaleString();
    $('healthBarCaption').textContent = t(`${hh}시 선택 · ${st}걸음`, `${hh}:00 · ${st} steps`);
  }
  $('healthBarsWrap').addEventListener('click', (e) => {
    const svg = $('healthBars').querySelector('svg');
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    selectedHourIdx = Math.max(0, Math.min(23, Math.floor(((e.clientX - rect.left) / rect.width) * 24)));
    $('healthBars').mark = selectedHourIdx;
    syncHealthBarCaption();
  });

  let healthDateState = { d: '2026-12-18', m: 12, day: 18, steps: 8214, focus: 82 };
  const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function syncHealthDateText() {
    const { d, m, day, steps, focus } = healthDateState;
    $('healthSelectedDay').textContent = t(`${m}월 ${day}일`, `${MONTHS_EN[m - 1] || 'Dec'} ${day}`);
    $('healthDateSummary').textContent = t(
      `${d} 기록 · 걸음 ${steps.toLocaleString()} · 집중 ${focus}%`,
      `${d} · ${steps.toLocaleString()} steps · ${focus}% focus`
    );
  }
  $('healthDate').addEventListener('change', (e) => {
    const d = e.target.value;
    const m = Number(d.split('-')[1] || 12);
    const dayNum = Number(d.split('-')[2] || 18);
    const steps = 5400 + ((dayNum * 733) % 5200);
    const focus = 58 + ((dayNum * 19) % 40);
    const score = 68 + ((dayNum * 13) % 28);
    healthDateState = { d, m, day: dayNum, steps, focus };
    syncHealthDateText();
    $('healthStepsBig').value = String(steps);
    $('healthRing').value = focus;
    $('healthRingVal').value = `${focus}%`;
    $('healthRingCenter').value = `${focus}%`;
    $('healthSlider').value = focus;
    $('healthGauge').value = score;
    $('healthGaugeText').value = String(score);
  });

  let healthHeatVals = [
    1, 2, 2, 0, 1, 2, 2,
    2, 1, 2, 2, 1, 0, 2,
    1, 2, 2, 1, 2, 2, 1,
    2, 2, 2, 1, 0, 1, 2
  ];
  const healthHeat = $('healthHeat');
  function syncHealthHeat() {
    healthHeat.values = healthHeatVals;
    const cnt = healthHeatVals.filter((v) => v > 0).length;
    $('healthHeatCount').textContent = t(`${cnt}일`, `${cnt}d`);
  }
  syncHealthHeat();
  $('healthHeatWrap').addEventListener('click', (e) => {
    const svg = healthHeat.querySelector('svg');
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const idx = Math.floor(((e.clientY - rect.top) / rect.height) * 4) * 7 + Math.floor(((e.clientX - rect.left) / rect.width) * 7);
    if (idx >= 0 && idx < healthHeatVals.length) {
      healthHeatVals[idx] = (healthHeatVals[idx] + 1) % 3;
      healthHeat.mark = idx;
      syncHealthHeat();
    }
  });

  /* ───────── APP 3: DOT MUSIC STUDIO ───────── */
  const tracks = [
    { titleKo: '밤 산책', titleEn: 'Night Walk', artistKo: '점과 선', artistEn: 'Dots & Lines', bpm: '118 BPM', dur: 210, seed: 0.52, rating: 5 },
    { titleKo: '09:41 서울', titleEn: '09:41 Seoul', artistKo: 'Matrix Club', artistEn: 'Matrix Club', bpm: '124 BPM', dur: 252, seed: 0.71, rating: 4 },
    { titleKo: '72% Precision', titleEn: '72% Precision', artistKo: 'Mono Lab', artistEn: 'Mono Lab', bpm: '110 BPM', dur: 178, seed: 0.38, rating: 5 },
    { titleKo: 'Sky Blue Pulse', titleEn: 'Sky Blue Pulse', artistKo: 'Dot Ensemble', artistEn: 'Dot Ensemble', bpm: '128 BPM', dur: 225, seed: 0.89, rating: 4 },
  ];
  let trackIdx = 0;
  let studioPlayed = 14;
  let studioPlaying = false;
  let studioTimer = null;
  let studioWaveData = [];

  const fmtMin = (s) => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');

  function makeWave(seed) {
    return Array.from({ length: 36 }, (_, i) => +(.16 + .8 * Math.abs(Math.sin(i * seed) * Math.cos(i * 0.27 + seed))).toFixed(2));
  }

  function renderTrackList() {
    $('studioTrackList').innerHTML = tracks
      .map((tr, i) => {
        const title = t(tr.titleKo, tr.titleEn);
        const artist = t(tr.artistKo, tr.artistEn);
        return `<button type="button" class="sc-track-item${i === trackIdx ? ' is-active' : ''}" data-track="${i}">
          <jm-avatar name="${tr.titleKo}"${i === trackIdx ? ' accent' : ''} pitch="4.2"></jm-avatar>
          <div style="flex:1;min-width:0">
            <div class="jm-label" style="font-size:14px">${title}</div>
            <div class="jm-caption" style="font-size:12px">${artist} · ${fmtMin(tr.dur)}</div>
          </div>
        </button>`;
      })
      .join('');
  }

  function syncStudioTime() {
    const tr = tracks[trackIdx];
    const cur = Math.round((studioPlayed / (studioWaveData.length - 1)) * tr.dur);
    $('studioTime').textContent = `${fmtMin(cur)} / ${fmtMin(tr.dur)}`;
    $('studioWave').played = studioPlayed;
  }

  function syncStudioTrackText() {
    const tr = tracks[trackIdx];
    const title = t(tr.titleKo, tr.titleEn);
    const artist = t(tr.artistKo, tr.artistEn);
    $('studioTitle').textContent = title;
    $('studioArtist').textContent = `${artist} · ${tr.bpm} · 24-bit Lossless`;
    $('studioMarquee').value = `NOW PLAYING · ${title} · ${artist}`;
    $('studioVolText').textContent = t(`볼륨 ${$('studioVol').value || 72}%`, `Volume ${$('studioVol').value || 72}%`);
    renderTrackList();
  }

  function loadTrack(idx, autoPlay) {
    trackIdx = (idx + tracks.length) % tracks.length;
    const tr = tracks[trackIdx];
    $('studioAvatar').setAttribute('name', tr.titleKo);
    $('studioRating').value = tr.rating;
    studioWaveData = makeWave(tr.seed);
    $('studioWave').values = studioWaveData;
    studioPlayed = 10;
    syncStudioTrackText();
    syncStudioTime();
    if (autoPlay && !studioPlaying) toggleStudioPlay();
  }

  function toggleStudioPlay() {
    studioPlaying = !studioPlaying;
    $('studioPlayIcon').setAttribute('name', studioPlaying ? 'pause' : 'play');
    clearInterval(studioTimer);
    if (studioPlaying) {
      studioTimer = setInterval(() => {
        studioPlayed = (studioPlayed + 1) % studioWaveData.length;
        syncStudioTime();
      }, 220);
    }
  }

  loadTrack(0, false);
  $('studioTrackList').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-track]');
    if (btn) loadTrack(Number(btn.dataset.track), true);
  });
  $('studioPlay').addEventListener('click', toggleStudioPlay);
  $('studioPrev').addEventListener('click', () => loadTrack(trackIdx - 1, studioPlaying));
  $('studioNext').addEventListener('click', () => loadTrack(trackIdx + 1, studioPlaying));
  $('studioWaveWrap').addEventListener('click', (e) => {
    const svg = $('studioWave').querySelector('svg');
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    studioPlayed = Math.round(Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)) * (studioWaveData.length - 1));
    syncStudioTime();
  });
  $('studioVol').addEventListener('input', (e) => {
    $('studioVolText').textContent = t(`볼륨 ${e.target.value}%`, `Volume ${e.target.value}%`);
  });
  $('studioEq').addEventListener('input', (e) => {
    const [lo, hi] = e.target.value.split(',').map((n) => Number(n) * 10);
    $('studioEqText').value = `${lo}-${hi}`;
  });

  /* ───────── APP 4: AI ASSISTANT & BOOKING ───────── */
  const aiLog = $('aiChatLog');
  const aiThinking = $('aiThinking');

  function appendBubble(text, isMe) {
    const div = document.createElement('div');
    div.className = isMe ? 'jm-bubble jm-bubble--me' : 'jm-bubble';
    div.textContent = text;
    aiLog.appendChild(div);
    aiLog.scrollTop = aiLog.scrollHeight;
  }

  function sendPrompt(q) {
    const text = q.trim();
    if (!text) return;
    appendBubble(text, true);
    aiThinking.hidden = false;
    const low = text.toLowerCase();
    setTimeout(() => {
      aiThinking.hidden = true;
      let reply = t(
        '요청하신 내용을 반영했어요. 오른쪽 예약 카드에서 세부 일정을 조정하실 수 있습니다.',
        'Got it! You can fine-tune the date, time, and guest count in the booking card on the right.'
      );
      if (text.includes('일정') || low.includes('schedule') || low.includes('today')) {
        reply = t(
          '오늘 남은 일정은 14:00 디자인 리뷰, 17:30 JEOM UI 2.0 배포 점검 총 2건입니다.',
          'You have 2 remaining events today: 14:00 Design Review and 17:30 JEOM UI 2.0 Release Check.'
        );
      } else if (text.includes('날씨') || low.includes('weather')) {
        reply = t(
          '현재 서울은 7°C이며 오후 3시부터 약한 비(강수확률 70%)가 예보되어 있어요.',
          'Seoul is currently 7°C with light rain (70% chance) expected starting at 3:00 PM.'
        );
      } else if (text.includes('장비') || low.includes('equipment') || low.includes('room')) {
        reply = t(
          '스튜디오 B에는 4K 디스플레이, 도트 타이머, 무선 마이크 2대가 준비되어 있습니다.',
          'Studio B is equipped with a 4K display, dot matrix timer, and 2 wireless microphones.'
        );
      }
      appendBubble(reply, false);
    }, 650);
  }

  $('aiChatForm').addEventListener('submit', (e) => {
    e.preventDefault();
    sendPrompt($('aiChatInput').value);
    $('aiChatInput').value = '';
  });
  $('aiQuickChips').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-prompt]');
    if (btn) sendPrompt(btn.dataset.prompt);
  });

  $('aiBookForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = $('aiBookBtn');
    const fd = new FormData($('aiBookForm'));
    Jeom.busy(btn, true);
    setTimeout(() => {
      Jeom.busy(btn, false);
      const steps = $('aiSteps').querySelectorAll('li');
      steps[0].className = 'done';
      steps[1].className = 'done';
      steps[1].removeAttribute('aria-current');
      steps[2].setAttribute('aria-current', 'step');
      const summary = t(
        `예약 확정: ${fd.get('date')} ${fd.get('time')} · ${fd.get('guests')}명 (스튜디오 B)`,
        `Booking confirmed: ${fd.get('date')} ${fd.get('time')} · ${fd.get('guests')} guests (Studio B)`
      );
      appendBubble(summary, false);
      Jeom.toast(t('스튜디오 B 예약이 확정되었어요', 'Studio B booking confirmed'), { icon: 'check' });
    }, 900);
  });

  /* ══════════════════════════════════════════════════
     PLATFORM SWITCHER (WEB 4 APPS ↔ MOBILE 5 APPS)
     ══════════════════════════════════════════════════ */
  const platSeg = $('exPlatformSeg');
  let platformMode = 'web';
  function syncPlatformHint() {
    $('exPlatformHint').textContent = platformMode === 'mobile'
      ? t('3D 티타늄 스마트폰 프레임 · 5종 모바일 앱 직접 조작', '3D Titanium Phone · 5 live interactive mobile apps')
      : t('데스크톱 브라우저 프레임 · 클릭하여 실제 조작', 'Desktop browser frame · Live interactive');
  }
  function setPlatformView(mode) {
    platformMode = mode;
    const isMob = mode === 'mobile';
    $('exWebView').hidden = isMob;
    $('exMobileView').hidden = !isMob;
    syncPlatformHint();
    platSeg.querySelectorAll('[role="radio"]').forEach((b) => {
      const on = b.value === mode;
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on ? 0 : -1;
    });
  }
  platSeg.addEventListener('change', (e) => setPlatformView(e.detail.value));

  // Support deep link: examples.html?view=mobile
  const params = new URLSearchParams(window.location.search);
  if (params.get('view') === 'mobile') setPlatformView('mobile');

  // Phone internal clock & independent dark/light theme
  function tickPhoneClock() {
    if ($('exPhoneClock')) $('exPhoneClock').textContent = new Date().toTimeString().slice(0, 5);
  }
  tickPhoneClock();
  setInterval(tickPhoneClock, 15000);

  $('exPhoneTheme').addEventListener('change', (e) => {
    $('exPhoneScreen').classList.toggle('sc-phone-screen--light', e.detail.value === 'light');
  });

  // 5 Mobile Apps Selector & Metadata
  const MAPP_META = {
    mhome: {
      tag: 'MOBILE APP 01 / 05',
      titleKo: 'JEOM HOME — 스마트 홈',
      titleEn: 'JEOM HOME — Smart Home',
      descKo: '방별 칩 필터와 2.0 control 토큰 스위치, 듀얼 핸들 온도 범위 슬라이더를 한 손 조작에 맞춰 배치한 모바일 IoT 앱입니다.',
      descEn: 'A one-handed mobile IoT app combining room filter chips, 2.0 control-token switches, and a dual-handle temperature range slider.',
      badges: ['jm-chip', 'jm-switch', 'jm-range', 'jm-nav'],
    },
    mpay: {
      tag: 'MOBILE APP 02 / 05',
      titleKo: 'JEOM PAY — 간편결제 · PIN',
      titleEn: 'JEOM PAY — Mobile Pay & PIN',
      descKo: '잔액 도트 표시, 주간 지출 바 차트, 3×3 도트 PIN 키패드를 결합한 금융·송금 보안 화면입니다.',
      descEn: 'A mobile fintech flow pairing a dot-matrix balance readout, weekly spend bars, and a live 4-digit dot PIN keypad.',
      badges: ['jm-text', 'jm-bars', 'jm-pin', 'jm-nav'],
    },
    mrun: {
      tag: 'MOBILE APP 03 / 05',
      titleKo: 'JEOM RUN — 런닝 트래커',
      titleEn: 'JEOM RUN — Running Tracker',
      descKo: '실시간 페이스 계기판과 타이머, 구간 심박 라인 차트를 한눈에 확인하는 야외 러닝 트래커입니다.',
      descEn: 'An outdoor running tracker featuring a live pace arc gauge, ticking workout timer, and split heart-rate line chart.',
      badges: ['jm-gauge', 'jm-text', 'jm-line', 'jm-btn--sm'],
    },
    maudio: {
      tag: 'MOBILE APP 04 / 05',
      titleKo: 'JEOM AUDIO — 포켓 뮤직',
      titleEn: 'JEOM AUDIO — Pocket Audio',
      descKo: '7×7 도트 앨범 아트, 흐르는 곡명 전광판, 터치 탐색 파형과 볼륨 슬라이더를 담은 모바일 오디오 앱입니다.',
      descEn: 'A pocket music player with deterministic 7×7 dot album art, scrolling marquee, scrubbable waveform, and volume slider.',
      badges: ['jm-avatar', 'jm-marquee', 'jm-wave', 'jm-slider', 'jm-rating'],
    },
    mtrip: {
      tag: 'MOBILE APP 05 / 05',
      titleKo: 'JEOM TRIP — 모바일 탑승권',
      titleEn: 'JEOM TRIP — Mobile Boarding Pass',
      descKo: '출발 전광판, 여정 진행 단계, 9×9 도트 QR 코드, 인원 스테퍼와 원터치 체크인을 결합한 교통 패스 앱입니다.',
      descEn: 'A transit pass app combining a departure marquee, journey stepper, 9×9 dot QR code, passenger stepper, and one-tap check-in.',
      badges: ['jm-marquee', 'jm-steps', 'jm-icon (qr)', 'jm-stepper', 'Jeom.busy'],
    },
  };

  let activeMApp = 'mhome';
  function syncMobileMeta() {
    const meta = MAPP_META[activeMApp];
    if (!meta) return;
    $('mInfoTag').textContent = meta.tag;
    $('mInfoTitle').textContent = t(meta.titleKo, meta.titleEn);
    $('mInfoDesc').textContent = t(meta.descKo, meta.descEn);
    $('mInfoBadges').innerHTML = meta.badges.map((b) => `<span class="jm-badge">${b}</span>`).join('');
  }

  $('mAppCards').addEventListener('click', (e) => {
    const card = e.target.closest('[data-select-mapp]');
    if (!card) return;
    activeMApp = card.dataset.selectMapp;
    $('mAppCards').querySelectorAll('[data-select-mapp]').forEach((c) => c.classList.toggle('is-active', c === card));
    document.querySelectorAll('[data-mapp]').forEach((pane) => { pane.hidden = pane.dataset.mapp !== activeMApp; });
    syncMobileMeta();
  });

  // Prevent dead hash jump on decorative phone bottom nav
  document.querySelectorAll('#exPhoneScreen .sc-phone-nav a').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const nav = a.closest('.sc-phone-nav');
      nav.querySelectorAll('a').forEach((l) => {
        if (l === a) l.setAttribute('aria-current', 'page');
        else l.removeAttribute('aria-current');
      });
    });
  });

  /* ── Mobile App 1: Smart Home ── */
  $('mHomeRooms').addEventListener('click', (e) => {
    const b = e.target.closest('.jm-chip');
    if (!b) return;
    $('mHomeRooms').querySelectorAll('.jm-chip').forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
    $('mHomeRoomTitle').textContent = b.dataset.room;
  });
  $('mHomeSwitches').addEventListener('change', () => {
    let w = 0;
    $('mHomeSwitches').querySelectorAll('jm-switch').forEach((s) => { if (s.checked) w += Number(s.dataset.w || 0); });
    $('mHomeWattBadge').textContent = `${w}W`;
  });
  $('mHomeRange').addEventListener('input', (e) => {
    $('mHomeRangeTxt').value = e.target.value.replace(',', '-') + '°';
  });

  /* ── Mobile App 2: JEOM PAY (Balance toggle + Live 4-digit PIN) ── */
  let payBalance = 482000;
  let payHidden = false;
  function renderPayBalance() {
    $('mPayBalance').value = payHidden ? '---,---' : payBalance.toLocaleString();
    $('mPayEyeBtn').textContent = payHidden ? t('보이기', 'Show') : t('숨기기', 'Hide');
  }
  $('mPayEyeBtn').addEventListener('click', () => { payHidden = !payHidden; renderPayBalance(); });

  const mPayKeys = $('mPayKeys');
  mPayKeys.innerHTML = [...'123456789', 'back', '0', 'check']
    .map((k) => {
      const lbl = { back: t('지우기', 'Backspace'), check: t('송금 확인', 'Confirm transfer') }[k] || k;
      const inner = k.length > 1 ? `<jm-icon name="${k}" pitch="2"></jm-icon>` : `<jm-text value="${k}" pitch="3" aria-hidden="true"></jm-text>`;
      return `<button type="button" data-k="${k}" aria-label="${lbl}">${inner}</button>`;
    })
    .join('');

  let mPin = 0;
  mPayKeys.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const k = btn.dataset.k;
    if (k === 'back') mPin = Math.max(0, mPin - 1);
    else if (k === 'check') {
      if (mPin === 4) {
        payBalance = Math.max(0, payBalance - 35000);
        renderPayBalance();
        Jeom.toast(t('35,000원 송금을 완료했어요', 'Transfer of ₩35,000 complete'), { icon: 'check' });
      } else {
        Jeom.toast(t('비밀번호 4자리를 입력해 주세요', 'Enter all 4 PIN digits'), { icon: 'alert' });
      }
      mPin = 0;
    } else mPin = Math.min(4, mPin + 1);
    $('mPayPin').value = mPin;
  });

  /* ── Mobile App 3: JEOM RUN (Live Running Timer) ── */
  let runSec = 28 * 60 + 14;
  let runDist = 5.42;
  let runKcal = 342;
  let runActive = false;
  let runTimerId = null;

  function syncRunUI() {
    const m = Math.floor(runSec / 60);
    const s = runSec % 60;
    $('mRunTimer').value = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    $('mRunDist').textContent = runDist.toFixed(2);
    $('mRunKcal').textContent = String(Math.round(runKcal));
    $('mRunBpm').textContent = String(146 + (runSec % 7));
    $('mRunGauge').value = Math.min(100, Math.round((runDist / 8) * 100));
    $('mRunStatus').textContent = `${runActive ? t('측정 중', 'Running') : t('대기 중', 'Standby')} · ${runDist.toFixed(2)} km`;
    $('mRunBadge').textContent = runActive ? 'RUNNING' : 'READY';
    $('mRunStartIcon').setAttribute('name', runActive ? 'pause' : 'play');
    $('mRunStartTxt').textContent = runActive ? t('일시정지', 'Pause') : t('달리기 시작', 'Start Run');
  }

  $('mRunStartBtn').addEventListener('click', () => {
    runActive = !runActive;
    clearInterval(runTimerId);
    if (runActive) {
      runTimerId = setInterval(() => {
        runSec++;
        runDist += 0.01;
        runKcal += 0.6;
        syncRunUI();
      }, 1000);
    }
    syncRunUI();
  });
  $('mRunResetBtn').addEventListener('click', () => {
    runActive = false;
    clearInterval(runTimerId);
    runSec = 0; runDist = 0; runKcal = 0;
    syncRunUI();
  });

  /* ── Mobile App 4: JEOM AUDIO (Pocket Music) ── */
  const mTracks = [
    { titleKo: '밤 산책', titleEn: 'Night Walk', artistKo: '점과 선 · Lossless', artistEn: 'Dots & Lines · Lossless', mqKo: '밤 산책 · 점과 선 · 118 BPM', mqEn: 'NIGHT WALK · DOTS & LINES · 118 BPM', seed: 0.55 },
    { titleKo: '09:41 서울', titleEn: '09:41 Seoul', artistKo: 'Matrix Club · 24-bit', artistEn: 'Matrix Club · 24-bit', mqKo: '09:41 서울 · Matrix Club · 124 BPM', mqEn: '09:41 SEOUL · MATRIX CLUB · 124 BPM', seed: 0.78 },
    { titleKo: 'Sky Blue Pulse', titleEn: 'Sky Blue Pulse', artistKo: 'Dot Ensemble · Hi-Res', artistEn: 'Dot Ensemble · Hi-Res', mqKo: 'Sky Blue Pulse · Dot Ensemble', mqEn: 'SKY BLUE PULSE · DOT ENSEMBLE', seed: 0.42 },
  ];
  let mAudioIdx = 0;
  let mAudioPlayed = 10;
  let mAudioPlaying = false;
  let mAudioTimer = null;
  let mAudioWaveData = [];

  function syncMobileTrackText() {
    const tr = mTracks[mAudioIdx];
    $('mAudioTitle').textContent = t(tr.titleKo, tr.titleEn);
    $('mAudioArtist').textContent = t(tr.artistKo, tr.artistEn);
    $('mAudioMarquee').value = t(tr.mqKo, tr.mqEn);
  }

  function loadMobileTrack(i, playNow) {
    mAudioIdx = (i + mTracks.length) % mTracks.length;
    const tr = mTracks[mAudioIdx];
    $('mAudioArt').setAttribute('name', tr.titleKo);
    syncMobileTrackText();
    mAudioWaveData = Array.from({ length: 24 }, (_, k) => +(.18 + .78 * Math.abs(Math.sin(k * tr.seed) * Math.cos(k * 0.25 + tr.seed))).toFixed(2));
    $('mAudioWave').values = mAudioWaveData;
    mAudioPlayed = 8;
    $('mAudioWave').played = mAudioPlayed;
    if (playNow && !mAudioPlaying) toggleMobileAudio();
  }
  function toggleMobileAudio() {
    mAudioPlaying = !mAudioPlaying;
    $('mAudioPlayIcon').setAttribute('name', mAudioPlaying ? 'pause' : 'play');
    clearInterval(mAudioTimer);
    if (mAudioPlaying) {
      mAudioTimer = setInterval(() => {
        mAudioPlayed = (mAudioPlayed + 1) % mAudioWaveData.length;
        $('mAudioWave').played = mAudioPlayed;
      }, 240);
    }
  }
  loadMobileTrack(0, false);
  $('mAudioPlay').addEventListener('click', toggleMobileAudio);
  $('mAudioPrev').addEventListener('click', () => loadMobileTrack(mAudioIdx - 1, mAudioPlaying));
  $('mAudioNext').addEventListener('click', () => loadMobileTrack(mAudioIdx + 1, mAudioPlaying));
  $('mAudioWaveWrap').addEventListener('click', (e) => {
    const svg = $('mAudioWave').querySelector('svg');
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    mAudioPlayed = Math.round(Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)) * (mAudioWaveData.length - 1));
    $('mAudioWave').played = mAudioPlayed;
  });

  /* ── Mobile App 5: JEOM TRIP (Boarding Pass Check-in) ── */
  let tripCheckedIn = false;
  function syncTripUI() {
    if (!tripCheckedIn) return;
    $('mTripBadge').textContent = t('탑승 준비 완료', 'Ready to Board');
    $('mTripCheckinBtn').textContent = t('체크인 완료됨', 'Checked In');
  }
  $('mTripCheckinBtn').addEventListener('click', (e) => {
    const btn = e.currentTarget;
    Jeom.busy(btn, true);
    setTimeout(() => {
      Jeom.busy(btn, false);
      tripCheckedIn = true;
      const steps = $('mTripSteps').querySelectorAll('li');
      steps[0].className = 'done';
      steps[1].className = 'done';
      steps[1].removeAttribute('aria-current');
      steps[2].setAttribute('aria-current', 'step');
      syncTripUI();
      const qty = $('mTripQty').value;
      Jeom.toast(t(`KTX 019 (${qty}명) 체크인을 마쳤어요`, `Checked in for KTX 019 (${qty} passenger${qty > 1 ? 's' : ''})`), { icon: 'check' });
    }, 850);
  });

  // Initial sync for EN deep-link or stored lang + dynamic re-sync on toggle
  function syncAllLang() {
    recalcHomeWatts();
    syncHomeRangeLabel();
    syncHealthBarCaption();
    syncHealthDateText();
    syncHealthHeat();
    syncStudioTrackText();
    syncPlatformHint();
    syncMobileMeta();
    renderPayBalance();
    syncRunUI();
    syncMobileTrackText();
    syncTripUI();
    const activeRoom = $('mHomeRooms').querySelector('.jm-chip[aria-pressed="true"]');
    if (activeRoom) $('mHomeRoomTitle').textContent = activeRoom.dataset.room;
  }
  if (isEn()) syncAllLang();
  onLangChange(syncAllLang);
})();
