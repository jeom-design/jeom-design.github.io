/* Get Started (Web & Android) Page Interactions — JEOM UI 3.0 */
(function () {
  'use strict';
  const { $, copyText } = window.Showcase;
  const { t, onLangChange } = window.I18N;

  const guideText = [...document.querySelectorAll('[data-guide-en]')].map(el => [el, el.textContent]);
  function localizeGuides() {
    for (const [el, ko] of guideText) el.textContent = t(ko, el.dataset.guideEn);
  }
  localizeGuides();
  onLangChange(localizeGuides);

  const guides = [...document.querySelectorAll('.guide-card video')];
  for (const video of guides) {
    const buttons = [...video.closest('.guide-card').querySelectorAll('[data-at]')];
    video.addEventListener('play', () => {
      if (!video.paused) guides.forEach(other => { if (other !== video) other.pause(); });
    });
    video.addEventListener('timeupdate', () => {
      const chapter = buttons.filter(btn => Number(btn.dataset.at) <= video.currentTime).pop();
      for (const btn of buttons) {
        if (btn === chapter && !video.ended) btn.setAttribute('aria-current', 'time');
        else btn.removeAttribute('aria-current');
      }
    });
    for (const btn of buttons) {
      btn.addEventListener('click', () => {
        // Setting currentTime before metadata arrives sets the initial playback position.
        video.currentTime = Number(btn.dataset.at);
        video.play().catch(error => {
          if (error.name !== 'AbortError') Jeom.toast(t('영상의 재생 버튼을 눌러 주세요.', 'Use the video’s play button.'));
        });
      });
    }
  }

  $('platSlider').addEventListener('input', (e) => {
    const v = e.target.value;
    $('platSpeed').value = v;
    document.querySelectorAll('[data-sync-val]').forEach((el) => { el.textContent = v; });
  });

  function setCodeLanguage(lang) {
    $('codeLang').textContent = lang;
    $('codeSpeedLabel').textContent = t('속도', 'Speed');
    $('platSpeed').setAttribute('aria-label', t('속도', 'Speed'));
  }
  setCodeLanguage(window.I18N.getLang());
  onLangChange(setCodeLanguage);

  $('copyPlatformCode').addEventListener('click', () => {
    const isAndroid = $('codeTabAndroid').getAttribute('aria-selected') === 'true';
    const raw = (isAndroid ? $('androidCodeBlock') : $('webCodeBlock')).textContent;
    copyText(
      raw,
      isAndroid
        ? t('Android 3.0 코드를 복사했어요', 'Copied Android 3.0 code')
        : t('Web 3.0 코드를 복사했어요', 'Copied Web 3.0 code')
    );
  });

  $('copyGradleBtn').addEventListener('click', () => {
    const snippet = '// settings.gradle.kts\ninclude(":jeom-ui")\n\n// app/build.gradle.kts\ndependencies {\n    implementation(project(":jeom-ui"))\n}';
    copyText(snippet, t('Gradle 설정을 복사했어요', 'Copied Gradle config'));
  });

  /* ── License Full-Text Modal Viewer ── */
  const licenseModal = $('licenseModal');
  const licenseText = $('licenseModalText');
  const licenseMeta = $('licenseModalMeta');
  const licenseRawLink = $('licenseModalRawLink');
  const licenseTabs = $('licenseModalTabs');

  const LICENSES = {
    mit: {
      path: 'assets/jeom-ui/mit.txt',
      metaKo: 'JEOM UI 코어 · 아이콘 · 사운드 — Copyright (c) 2026 JEOM UI contributors (MIT License)',
      metaEn: 'JEOM UI Core · Icons · Sounds — Copyright (c) 2026 JEOM UI contributors (MIT License)',
      fallback: 'MIT License\n\nCopyright (c) 2026 JEOM UI contributors\n\nSee assets/jeom-ui/mit.txt for full text.',
    },
    ofl: {
      path: 'assets/jeom-ui/OFL-1.1-Galmuri.txt',
      metaKo: '도트 한글 데이터 (Galmuri11 Condensed 수정본) — Copyright (c) 2019–2025 Lee Minseo (SIL OFL 1.1)',
      metaEn: 'Hangul Dot Bitmap (Modified Galmuri11 Condensed) — Copyright (c) 2019–2025 Lee Minseo (SIL OFL 1.1)',
      fallback: 'Copyright (c) 2019–2025 Lee Minseo (quiple@quiple.dev)\nSIL Open Font License Version 1.1\n\nSee assets/jeom-ui/OFL-1.1-Galmuri.txt for full text.',
    },
    android: {
      path: 'assets/jeom-ui/jeom_licenses.txt',
      metaKo: 'Android 앱 오픈소스 라이선스 통합 고지 (R.raw.jeom_licenses — MIT + SIL OFL 1.1)',
      metaEn: 'Android Combined Open Source Notice (R.raw.jeom_licenses — MIT + SIL OFL 1.1)',
      fallback: 'See assets/jeom-ui/jeom_licenses.txt for full text.',
    },
  };

  const licenseCache = {};
  let activeLic = 'mit';

  function syncLicenseMeta() {
    const item = LICENSES[activeLic] || LICENSES.mit;
    if (licenseMeta) licenseMeta.textContent = t(item.metaKo, item.metaEn);
  }

  async function loadLicense(key) {
    const item = LICENSES[key] || LICENSES.mit;
    activeLic = key in LICENSES ? key : 'mit';
    syncLicenseMeta();
    licenseRawLink.href = item.path;

    if (licenseTabs) {
      licenseTabs.querySelectorAll('[role="tab"]').forEach((btn) => {
        const on = btn.dataset.lic === activeLic;
        btn.setAttribute('aria-selected', String(on));
        btn.tabIndex = on ? 0 : -1;
      });
    }

    if (licenseCache[activeLic]) {
      licenseText.textContent = licenseCache[activeLic];
      licenseText.scrollTop = 0;
      return;
    }

    licenseText.textContent = t('불러오는 중...', 'Loading...');
    try {
      const res = await fetch(item.path);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const txt = await res.text();
      licenseCache[activeLic] = txt.trim();
      if (activeLic === key) {
        licenseText.textContent = licenseCache[activeLic];
        licenseText.scrollTop = 0;
      }
    } catch (err) {
      licenseText.textContent = item.fallback;
    }
  }

  document.querySelectorAll('[data-open-license]').forEach((btn) => {
    btn.addEventListener('click', () => {
      loadLicense(btn.dataset.openLicense);
      if (licenseModal && typeof licenseModal.showModal === 'function') {
        licenseModal.showModal();
      }
    });
  });

  if (licenseTabs) {
    licenseTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('[role="tab"][data-lic]');
      if (btn) loadLicense(btn.dataset.lic);
    });
    licenseTabs.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      requestAnimationFrame(() => {
        const selected = licenseTabs.querySelector('[role="tab"][aria-selected="true"]');
        if (selected && selected.dataset.lic) loadLicense(selected.dataset.lic);
      });
    });
  }

  const copyLicBtn = $('licenseModalCopy');
  if (copyLicBtn) {
    copyLicBtn.addEventListener('click', () => {
      copyText(licenseText.textContent, t('라이선스 전문을 복사했어요', 'Copied full license text'));
    });
  }

  onLangChange(syncLicenseMeta);
})();
