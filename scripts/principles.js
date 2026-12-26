/* Principles & Tokens Page Interactions — JEOM UI 2.0 (6 Rules + control token) */
(function () {
  'use strict';
  const { $, copyText, isLightMode, onThemeChange } = window.Showcase;
  const { t, onLangChange } = window.I18N;

  const ruleSteps = Array.from(document.querySelectorAll('.sc-rule-step'));
  const stagePanels = Array.from(document.querySelectorAll('.sc-stage-panel'));
  const stageDots = Array.from(document.querySelectorAll('#stageDots span'));
  const ruleNames = [
    ['점 지름 비율', 'Dot Diameter Ratio'],
    ['꺼진 점의 미학', 'Unlit Negative Space'],
    ['단 하나의 하늘색', 'Single Sky Blue'],
    ['2.0 control 토큰', '2.0 Control Token'],
    ['빨강 없는 오류', 'Shape-Only Errors'],
    ['도트 × 본문 타이포', 'Dot × Body Hierarchy'],
  ];
  let activeRule = 0;

  if ($('ruleMixed')) $('ruleMixed').indeterminate = true;

  function renderStageFoot() {
    const pair = ruleNames[activeRule];
    $('stageFootText').textContent = t(
      `규칙 ${activeRule + 1} / 6 · ${pair[0]}`,
      `Rule ${activeRule + 1} / 6 · ${pair[1]}`
    );
  }

  function setRule(idx) {
    activeRule = (idx + ruleSteps.length) % ruleSteps.length;
    ruleSteps.forEach((btn, i) => btn.classList.toggle('is-active', i === activeRule));
    stagePanels.forEach((p, i) => p.classList.toggle('is-active', i === activeRule));
    stageDots.forEach((d, i) => d.classList.toggle('is-on', i === activeRule));
    renderStageFoot();
  }

  ruleSteps.forEach((btn) => btn.addEventListener('click', () => setRule(Number(btn.dataset.rule))));
  $('rulePrev').addEventListener('click', () => setRule(activeRule - 1));
  $('ruleNext').addEventListener('click', () => setRule(activeRule + 1));

  const ruleObs = new IntersectionObserver(
    (entries) => {
      if (window.innerWidth <= 1024) return;
      entries.forEach((entry) => { if (entry.isIntersecting) setRule(Number(entry.target.dataset.rule)); });
    },
    { rootMargin: '-38% 0px -45% 0px', threshold: 0.1 }
  );
  ruleSteps.forEach((btn) => ruleObs.observe(btn));

  function updateRatio() {
    const p = parseFloat($('ratioSlider').value);
    const ratio = p < 3 ? 92 : 72;
    const dia = (p * (ratio / 100)).toFixed(2);
    $('ratioIcon').setAttribute('pitch', p);
    $('ratioReadout').textContent = t(
      `pitch ${p.toFixed(1)}px → ${ratio}% (지름 ${dia}px)`,
      `pitch ${p.toFixed(1)}px → ${ratio}% (diameter ${dia}px)`
    );
  }
  $('ratioSlider').addEventListener('input', updateRatio);

  function updateGridHint() {
    const on = $('ruleGridSwitch').checked;
    const txt = $('ruleGridText');
    if (on) txt.setAttribute('grid', ''); else txt.removeAttribute('grid');
    $('ruleGridHint').textContent = on
      ? t('꺼진 점(dot-off)이 전체 100% 중 남은 18%의 여백을 시각화합니다', 'Unlit dots (dot-off) visualize the remaining 18% capacity out of 100%')
      : t('grid를 끄면 빈 격자가 사라지고 켜진 점만 남습니다', 'Turning grid off removes the background matrix, leaving only lit dots');
  }
  $('ruleGridSwitch').addEventListener('change', updateGridHint);

  function syncAccentTiles() {
    $('accentDemo').querySelectorAll('.sc-focus-tile').forEach((tile) => {
      const focused = tile.dataset.focused === 'true';
      const ic = tile.querySelector('jm-icon');
      const cap = tile.querySelector('.jm-caption');
      if (focused) {
        ic.setAttribute('tone', 'accent');
        cap.textContent = t('지금 활성 상태', 'Active now');
      } else {
        ic.removeAttribute('tone');
        cap.textContent = tile.dataset.tile === '3' ? t('잠김', 'Locked') : t('대기 중', 'Standby');
      }
    });
  }

  $('accentDemo').addEventListener('click', (e) => {
    const tile = e.target.closest('.sc-focus-tile');
    if (!tile) return;
    $('accentDemo').querySelectorAll('.sc-focus-tile').forEach((el) => {
      el.dataset.focused = String(el === tile);
    });
    syncAccentTiles();
  });

  const ipv4Re = /^(25[0-5]|2[0-4]\d|1?\d?\d)(\.(25[0-5]|2[0-4]\d|1?\d?\d)){3}$/;
  function validateIp() {
    const input = $('ruleIpInput');
    const ok = ipv4Re.test(input.value.trim());
    input.setAttribute('aria-invalid', String(!ok));
    $('ruleIpIcon').setAttribute('name', ok ? 'check' : 'alert');
    if (ok) $('ruleIpIcon').setAttribute('tone', 'accent');
    else $('ruleIpIcon').removeAttribute('tone');
    $('ruleIpText').textContent = ok
      ? t('올바른 IPv4 주소예요', 'Valid IPv4 address')
      : t('네 자리 숫자를 모두 입력해 주세요 (예: 192.168.0.1)', 'Enter all four octets (e.g. 192.168.0.1)');
  }
  $('ruleIpInput').addEventListener('input', validateIp);
  $('ruleIpWrong').addEventListener('click', () => { $('ruleIpInput').value = '192.168.0'; validateIp(); });
  $('ruleIpValid').addEventListener('click', () => { $('ruleIpInput').value = '192.168.0.24'; validateIp(); });

  const tokenDefs = [
    { key: '--jm-bg', label: 'bg', dark: '#0A0A0B', light: '#F1F1F3' },
    { key: '--jm-surface', label: 'surface', dark: '#161618', light: '#FFFFFF' },
    { key: '--jm-surface-2', label: 'surface-2', dark: '#212124', light: '#EAEAED' },
    { key: '--jm-line', label: 'line', dark: '#2A2A2E', light: '#D9D9DD' },
    { key: '--jm-text', label: 'text', dark: '#F5F5F5', light: '#0A0A0B' },
    { key: '--jm-text-2', label: 'text-2', dark: '#A6A6AD', light: '#55555C' },
    { key: '--jm-dot-off', label: 'dot-off', dark: '#2A2A2E', light: '#DEDEE2' },
    { key: '--jm-control', label: 'control (2.0)', dark: '#6E6E75', light: '#88888F' },
    { key: '--jm-dot-dim', label: 'accent-dim', dark: '#3F6A87', light: '#A9D5F2' },
    { key: '--jm-accent', label: 'accent', dark: '#7EC8F8', light: '#2C94DC' },
    { key: '--jm-accent-text', label: 'accent-text', dark: '#7EC8F8', light: '#0F6CAB' },
  ];

  function renderTokens() {
    const light = isLightMode();
    const tip = t('클릭해 CSS 변수 복사', 'Click to copy CSS variable');
    $('tokenGrid').innerHTML = tokenDefs
      .map((tk) => {
        const hex = light ? tk.light : tk.dark;
        return `<button type="button" class="sc-token" data-copy="var(${tk.key})" data-hex="${hex}" title="${tip}">
          <span class="sc-token__swatch" style="background:${hex}"></span>
          <span><span class="sc-token__name">${tk.label}</span><span class="sc-token__hex">${hex}</span></span>
        </button>`;
      })
      .join('');
  }
  renderTokens();
  renderStageFoot();
  updateRatio();
  updateGridHint();
  validateIp();
  onThemeChange(renderTokens);
  onLangChange(() => {
    renderStageFoot();
    updateRatio();
    updateGridHint();
    syncAccentTiles();
    validateIp();
    renderTokens();
  });

  $('tokenGrid').addEventListener('click', (e) => {
    const card = e.target.closest('.sc-token');
    if (card) {
      copyText(
        `${card.dataset.copy} /* ${card.dataset.hex} */`,
        t(`${card.dataset.hex} 토큰을 복사했어요`, `Copied token ${card.dataset.hex}`)
      );
    }
  });
})();
