/* Component prompts share the JEOM for AI generator and its source-derived examples. */
(() => {
  'use strict';
  const ai = window.JeomAI;
  const lead = document.querySelector('.sc-page-hero__inner .sc-lead');
  if (!lead || !ai?.spec?.components?.length) return;

  const { t, getLang, onLangChange } = window.I18N;
  const components = ai.spec.components;
  const byId = new Map(components.map(c => [c.id, c]));
  const label = c => c[getLang()];
  const apiName = (c, platform) => platform === 'android' ? c.android.name : c.id;
  const makePrompt = (c, platform) => ai.prompt({
    component: c.id, platform, lang: getLang(), theme: 'auto', mode: 'quick', project: 'existing'
  });
  const catalog = document.createElement('section');
  catalog.id = 'component-ai';
  catalog.dataset.i18nSkip = '';
  catalog.setAttribute('aria-labelledby', 'caiHeading');
  catalog.innerHTML = `
    <div class="cai-heading">
      <h2 class="jm-subtitle" id="caiHeading"><jm-icon name="sparkle" pitch="2" aria-hidden="true"></jm-icon> JEOM for AI</h2>
      <div class="jm-seg sc-seg-compact" id="caiPlatform" role="radiogroup">
        <button type="button" role="radio" value="web" aria-checked="true">Web</button>
        <button type="button" role="radio" value="android" aria-checked="false" tabindex="-1">Android</button>
      </div>
    </div>
    <div class="cai-body">
      <div class="cai-sidebar">
        <label class="jm-search">
          <jm-icon name="search" pitch="2" aria-hidden="true"></jm-icon>
          <input class="jm-input" type="search" id="caiSearch" autocomplete="off" aria-controls="caiResults">
        </label>
        <div id="caiResults" role="radiogroup"></div>
      </div>
      <div class="cai-details">
        <div role="status">
          <h3 class="jm-subtitle" id="caiName"></h3>
          <p class="jm-caption" id="caiDescription"></p>
        </div>
        <div id="caiExample">
          <div class="jm-seg sc-seg-compact" id="caiPreview" role="radiogroup">
            <button type="button" role="radio" value="code" aria-checked="true"></button>
            <button type="button" role="radio" value="prompt" aria-checked="false" tabindex="-1"></button>
          </div>
          <pre tabindex="0" id="caiContent" dir="ltr"></pre>
          <div class="cai-actions">
            <button type="button" class="jm-btn jm-btn--sm jm-btn--line" id="caiCopyCode"></button>
            <button type="button" class="jm-btn jm-btn--sm jm-btn--accent" id="caiCopyPrompt"></button>
          </div>
        </div>
      </div>
    </div>`;
  lead.after(catalog);
  const el = id => catalog.querySelector('#cai' + id);
  const search = el('Search');
  const results = el('Results');
  let platform = 'web';
  let preview = 'code';
  let selected = byId.get('jm-ring') || components[0];

  function renderPreview() {
    const api = selected?.[platform];
    el('Name').textContent = selected ? label(selected) : t('검색 결과가 없습니다.', 'No matching components.');
    el('Example').hidden = !api;
    if (!api) {
      el('Content').textContent = '';
      el('Description').textContent = !selected
        ? t('다른 이름이나 태그를 입력해 보세요.', 'Try another name or tag.')
        : platform === 'android'
          ? t('이 컴포넌트는 Web에서만 사용할 수 있습니다.', 'This component is available on Web only.')
          : t('이 컴포넌트는 Android에서만 사용할 수 있습니다.', 'This component is available on Android only.');
      return;
    }
    el('Description').textContent = t(selected.usageKo, selected.usageEn);
    el('Content').textContent = preview === 'code' ? api.example : makePrompt(selected, platform);
    el('Content').scrollTop = 0;
    el('Content').setAttribute('aria-label', label(selected) + ' · ' +
      (preview === 'code' ? t('코드', 'Code') : t('AI 프롬프트', 'AI prompt')));
  }

  function renderResults() {
    const query = search.value.trim().toLowerCase();
    const choices = components.filter(c =>
      [c.id, c.en, c.ko, c.android?.name, c.web?.name].join(' ').toLowerCase().includes(query));
    if (!choices.includes(selected)) selected = choices.find(c => c[platform]) || choices[0];
    results.replaceChildren();
    for (const c of choices) {
      const row = document.createElement('label');
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'caiChoice';
      radio.value = c.id;
      radio.checked = c === selected;
      const name = document.createElement('span');
      name.textContent = label(c);
      const hint = document.createElement('code');
      hint.textContent = c[platform] ? apiName(c, platform) : c.web ? 'Web' : 'Android';
      row.append(radio, name, hint);
      results.append(row);
    }
    const row = results.querySelector('input:checked')?.parentElement;
    if (row) results.scrollTop = row.offsetTop - (results.clientHeight - row.offsetHeight) / 2;
    renderPreview();
  }

  search.addEventListener('input', renderResults);
  results.addEventListener('change', e => {
    selected = byId.get(e.target.value);
    renderPreview();
  });
  el('Preview').addEventListener('change', e => {
    preview = e.detail.value;
    renderPreview();
  });
  el('CopyCode').addEventListener('click', e => ai.copy(selected[platform].example, e.currentTarget));
  el('CopyPrompt').addEventListener('click', e => ai.copy(makePrompt(selected, platform), e.currentTarget));

  // Match the demos by stable hooks instead of their order or localized headings.
  const demos = [
    ['#bentoChart', 'chart'],
    ['#motionVal', 'text bars meter'],
    ['#bentoClock', 'text meter'],
    ['#bentoDialMode', 'ring gauge slider'],
    ['#bentoWave', 'wave avatar'],
    ['#bentoHeat', 'heat'],
    ['#bentoMarquee', 'marquee'],
    ['#pgDate', 'date'],
    ['#pgTime', 'time range'],
    ['#pgBusyBtn', 'btn input'],
    ['#pgForm', 'switch stepper rating slider'],
    ['#pgChips', 'btn chip icon'],
    ['#pgMixed', 'switch check radio'],
    ['#pgRate', 'rating stepper'],
    ['#pgPin', 'pin'],
    ['#pgRoom', 'search input'],
    ['#pgFile', 'drop'],
    ['#demoToastBtn', 'dialog sheet toast'],
    ['#pgPanel2 .jm-menu', 'menu tooltip badge'],
    ['#pgPanel2 .jm-banner', 'banner loader'],
    ['#pgPages', 'pages path steps'],
    ['#pgPanel3 .jm-fold', 'fold'],
    ['#pgPanel3 .jm-bubble', 'bubble skel loader'],
    ['#pgPanel3 .jm-table', 'table bars']
  ];

  const controls = [];
  for (const [hook, ids] of demos) {
    const target = document.querySelector(hook);
    const card = target?.closest('.sc-bento__card, .sc-pg-grid > .jm-card');
    const choices = ids.split(' ').map(id => byId.get('jm-' + id)).filter(Boolean);
    if (!card || !choices.length) continue;
    const bar = document.createElement('div');
    bar.className = 'cai-demo';
    bar.dataset.i18nSkip = '';
    const picker = document.createElement('select');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'jm-btn jm-btn--sm jm-btn--line';
    for (const key of ['web', 'android']) {
      const platformName = key === 'web' ? 'Web' : 'Android';
      for (const c of choices.filter(c => c[key])) {
        const option = new Option(platformName + ' · ' + c.id, key + '/' + c.id);
        option.title = apiName(c, key);
        picker.append(option);
      }
    }
    function nameAction() {
      const option = picker.selectedOptions[0];
      button.disabled = !option;
      if (option) button.setAttribute('aria-label', t('AI 프롬프트 복사', 'Copy AI prompt') + ' · ' + option.text);
    }
    picker.addEventListener('change', nameAction);
    button.addEventListener('click', () => {
      const [key, id] = picker.value.split('/');
      ai.copy(makePrompt(byId.get(id), key), button);
    });
    if (hook === '#bentoDialMode') target.addEventListener('change', e => {
      const key = picker.value.split('/')[0];
      const id = 'jm-' + e.detail.value;
      picker.value = (byId.get(id)?.[key] ? key : 'web') + '/' + id;
      nameAction();
    });
    bar.append(picker, button);
    card.append(bar);
    controls.push({ picker, button, nameAction });
  }

  el('Platform').addEventListener('change', e => {
    platform = e.detail.value;
    renderResults();
    for (const { picker, nameAction } of controls) {
      const id = picker.value.split('/')[1];
      if (byId.get(id)?.[platform]) picker.value = platform + '/' + id;
      nameAction();
    }
  });

  function translate() {
    search.placeholder = t('컴포넌트 ' + components.length + '개 검색', 'Search ' + components.length + ' components');
    search.setAttribute('aria-label', t('이름 또는 태그로 컴포넌트 검색', 'Search components by name or tag'));
    results.setAttribute('aria-label', t('컴포넌트 목록', 'Components'));
    el('Platform').setAttribute('aria-label', t('대상 플랫폼', 'Target platform'));
    el('Preview').setAttribute('aria-label', t('미리보기', 'Preview'));
    el('Preview').querySelector('[value="code"]').textContent = t('코드', 'Code');
    el('Preview').querySelector('[value="prompt"]').textContent = t('AI 프롬프트', 'AI prompt');
    el('CopyCode').textContent = t('코드 복사', 'Copy code');
    el('CopyPrompt').textContent = t('AI 프롬프트 복사', 'Copy AI prompt');
    for (const { picker, button, nameAction } of controls) {
      picker.setAttribute('aria-label', t('프롬프트에 넣을 플랫폼과 컴포넌트', 'Platform and component for the prompt'));
      button.textContent = t('AI 복사', 'Copy AI');
      button.title = t('선택한 컴포넌트의 AI 프롬프트 복사', 'Copy an AI prompt for this component');
      nameAction();
    }
    renderResults();
  }
  translate();
  onLangChange(translate);
})();
