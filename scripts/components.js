/* Components & Live Widgets Page Interactions — JEOM UI 2.0 */
(function () {
  'use strict';
  const { $ } = window.Showcase;
  const { t, isEn, onLangChange } = window.I18N;

  /* ── 2.0 Sequential Motion Demo ── */
  const rand = (n) => Math.floor(Math.random() * n);
  $('motionGo').addEventListener('click', () => {
    $('motionVal').value = String(1000 + rand(9000));
    $('motionBars').values = Array.from({ length: 24 }, () => 1 + rand(8));
    $('motionBars').mark = rand(24);
    $('motionMeter').value = 10 + rand(90);
  });

  /* ── Clock ── */
  function tickClock() {
    const now = new Date();
    $('bentoClock').value = now.toTimeString().slice(0, 5);
    $('bentoSec').value = now.getSeconds();
    $('bentoSecNum').textContent = String(now.getSeconds()).padStart(2, '0') + t('초', 's');
    $('bentoDate').textContent = now.toLocaleDateString(isEn() ? 'en-US' : 'ko-KR', { month: 'long', day: 'numeric', weekday: 'long' });
  }
  tickClock();
  setInterval(tickClock, 1000);

  /* ── Ring / Gauge ── */
  $('bentoDialMode').addEventListener('change', (e) => {
    const isGauge = e.detail.value === 'gauge';
    $('bentoRing').hidden = isGauge;
    $('bentoGauge').hidden = !isGauge;
    $('bentoDialStack').classList.toggle('is-gauge', isGauge);
  });
  $('bentoDialSlider').addEventListener('input', (e) => {
    const v = e.target.value;
    $('bentoRing').value = v;
    $('bentoGauge').value = v;
    $('bentoDialText').value = v + '%';
  });

  /* ── Wave Player ── */
  const waveData = Array.from({ length: 34 }, (_, i) =>
    +(.18 + .78 * Math.abs(Math.sin(i * 0.52) * Math.cos(i * 0.23 + 0.5))).toFixed(2)
  );
  const bentoWave = $('bentoWave');
  bentoWave.values = waveData;
  let wavePlayed = 14;
  let wavePlaying = false;
  let waveTimer = null;

  function renderWaveTime() {
    const totalSec = 210;
    const curSec = Math.round((wavePlayed / (waveData.length - 1)) * totalSec);
    const fmt = (s) => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    $('bentoWaveTime').textContent = `${fmt(curSec)} / ${fmt(totalSec)}`;
    bentoWave.played = wavePlayed;
  }
  renderWaveTime();

  $('bentoPlayBtn').addEventListener('click', () => {
    wavePlaying = !wavePlaying;
    $('bentoPlayIcon').setAttribute('name', wavePlaying ? 'pause' : 'play');
    clearInterval(waveTimer);
    if (wavePlaying) {
      waveTimer = setInterval(() => {
        wavePlayed = (wavePlayed + 1) % waveData.length;
        renderWaveTime();
      }, 240);
    }
  });
  $('bentoWaveWrap').addEventListener('click', (e) => {
    const svg = bentoWave.querySelector('svg');
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    wavePlayed = Math.round(Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)) * (waveData.length - 1));
    renderWaveTime();
  });

  /* ── Heat Calendar ── */
  let heatValues = [
    -1, -1, 1, 2, 2, 0, 1,
     2,  2, 1, 2, 0, 1, 2,
     1,  2, 2, 2, 1, 0, 1,
     2,  1, 2, 2, 2, 0, 0,
     0,  0, 0, 0, -1, -1, -1
  ];
  let lastHeatPick = null;
  const bentoHeat = $('bentoHeat');
  function syncHeat() {
    bentoHeat.values = heatValues;
    const cnt = heatValues.filter((v) => v > 0).length;
    $('bentoHeatCount').textContent = t(`${cnt}일 기록`, `${cnt} days logged`);
    if (lastHeatPick !== null) {
      const statesKo = ['꺼짐', '흐림', '켜짐'];
      const statesEn = ['Off', 'Dim', 'On'];
      $('bentoHeatHint').textContent = t(
        `${lastHeatPick - 1}일 상태: ${statesKo[heatValues[lastHeatPick]]}`,
        `Day ${lastHeatPick - 1}: ${statesEn[heatValues[lastHeatPick]]}`
      );
    }
  }
  syncHeat();

  $('bentoHeatWrap').addEventListener('click', (e) => {
    const svg = bentoHeat.querySelector('svg');
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const cols = 7;
    const rows = Math.ceil(heatValues.length / cols);
    const idx = Math.floor(((e.clientY - rect.top) / rect.height) * rows) * cols + Math.floor(((e.clientX - rect.left) / rect.width) * cols);
    if (idx >= 0 && idx < heatValues.length && heatValues[idx] >= 0) {
      heatValues[idx] = (heatValues[idx] + 1) % 3;
      bentoHeat.mark = idx;
      lastHeatPick = idx;
      syncHeat();
    }
  });
  $('bentoHeatReset').addEventListener('click', () => {
    heatValues = heatValues.map((v) => (v < 0 ? -1 : Math.floor(Math.random() * 3)));
    lastHeatPick = null;
    $('bentoHeatHint').textContent = t('이번 달 기록 · 클릭 편집', 'This month · Click to edit');
    syncHeat();
  });

  /* ── Marquee ── */
  $('marqueePresets').addEventListener('click', (e) => {
    const btn = e.target.closest('.jm-chip');
    if (!btn) return;
    $('marqueePresets').querySelectorAll('.jm-chip').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    $('bentoMarquee').value = btn.dataset.msg;
  });

  /* ── NEW IN 2.0 Playground Controls ── */
  $('pgDate').addEventListener('change', (e) => {
    $('pgDateOut').textContent = e.target.value;
    Jeom.toast(t(`날짜 선택: ${e.target.value}`, `Date selected: ${e.target.value}`), { icon: 'calendar' });
  });
  $('pgRange').addEventListener('input', (e) => {
    $('pgRangeText').value = e.target.value.replace(',', '-') + '°';
  });
  $('pgBusyBtn').addEventListener('click', (e) => {
    const b = e.currentTarget;
    Jeom.busy(b, true);
    setTimeout(() => {
      Jeom.busy(b, false);
      Jeom.toast(t('저장했어요', 'Saved'), { icon: 'check' });
    }, 1500);
  });
  $('pgNick').addEventListener('input', (e) => {
    $('pgNickCount').textContent = `${e.target.value.length} / 12`;
  });

  const pgForm = $('pgForm');
  const showFormData = () => {
    $('pgFormOut').textContent = [...new FormData(pgForm)].map(([k, v]) => `${k} = ${v}`).join('\n');
  };
  pgForm.addEventListener('submit', (e) => {
    e.preventDefault();
    showFormData();
    Jeom.toast(t('FormData를 전송했어요', 'FormData submitted'), { icon: 'send' });
  });
  pgForm.addEventListener('change', showFormData);
  pgForm.addEventListener('input', showFormData);
  pgForm.addEventListener('reset', () => setTimeout(showFormData, 20));
  showFormData();

  /* ── Classic Playground Controls ── */
  if ($('pgMixed')) $('pgMixed').indeterminate = true;

  $('pgChips').addEventListener('click', (e) => {
    const chip = e.target.closest('.jm-chip');
    if (chip) chip.setAttribute('aria-pressed', String(chip.getAttribute('aria-pressed') !== 'true'));
  });
  function syncRatingText() {
    const v = $('pgRate').value || 4;
    $('pgRateText').textContent = t(`5점 중 ${v}점`, `${v} of 5 stars`);
  }
  syncRatingText();
  $('pgRate').addEventListener('change', syncRatingText);

  const pgKeys = $('pgKeys');
  pgKeys.innerHTML = [...'123456789', 'back', '0', 'check']
    .map((k) => {
      const label = { back: t('지우기', 'Backspace'), check: t('확인', 'Confirm') }[k] || k;
      const inner = k.length > 1
        ? `<jm-icon name="${k}" pitch="2.2"></jm-icon>`
        : `<jm-text value="${k}" pitch="3.4" aria-hidden="true"></jm-text>`;
      return `<button type="button" data-k="${k}" aria-label="${label}">${inner}</button>`;
    })
    .join('');

  let pinCount = 0;
  pgKeys.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const k = btn.dataset.k;
    if (k === 'back') pinCount = Math.max(0, pinCount - 1);
    else if (k === 'check') {
      Jeom.toast(
        pinCount === 4
          ? t('비밀번호 4자리 확인 완료', '4-digit PIN verified')
          : t('4자리를 모두 입력해 주세요', 'Enter all 4 digits'),
        { icon: pinCount === 4 ? 'check' : 'alert' }
      );
      pinCount = 0;
    } else pinCount = Math.min(4, pinCount + 1);
    $('pgPin').value = pinCount;
  });

  $('pgFile').addEventListener('change', (e) => { if (e.target.files[0]) $('pgFileName').textContent = e.target.files[0].name; });
  $('demoToastBtn').addEventListener('click', () => Jeom.toast(t('변경 사항을 저장했어요', 'Changes saved'), { icon: 'check' }));

  let currentPage = 2;
  $('pgPages').addEventListener('click', (e) => {
    const link = e.target.closest('a[data-page]');
    if (!link) return;
    e.preventDefault();
    const p = link.dataset.page;
    currentPage = p === 'prev' ? Math.max(1, currentPage - 1) : p === 'next' ? Math.min(3, currentPage + 1) : Number(p);
    $('pgPages').querySelectorAll('a[data-page]').forEach((a) => {
      if (Number(a.dataset.page) === currentPage) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  });

  onLangChange(() => {
    tickClock();
    syncHeat();
    syncRatingText();
    const activeChip = $('marqueePresets').querySelector('.jm-chip[aria-pressed="true"]');
    if (activeChip) $('bentoMarquee').value = activeChip.dataset.msg;
  });
})();
