/* Hangul Type Lab, SVG/PNG Exporter, 303 Icon Explorer (ko/en + 11 categories) & Avatar Studio */
(function () {
  'use strict';
  const { $, getVar, copyText } = window.Showcase;
  const { t, isEn, onLangChange } = window.I18N;

  /* ── 1. Hangul & Type Lab ── */
  const labPreview = $('labPreview');
  const labInput = $('labInput');
  const labPitch = $('labPitch');
  const labGrid = $('labGrid');
  const labTone = $('labTone');
  const labCharPicker = $('labCharPicker');

  let labMarkStart = 0;
  let labMarkEnd = 1;
  let labCurrentTone = '';

  function rebuildCharPicker() {
    const chars = Array.from(labInput.value);
    labCharPicker.innerHTML = '';
    if (!chars.length) {
      labCharPicker.innerHTML = `<span class="jm-caption">${t('문구를 입력하면 글자별 강조를 고를 수 있어요', 'Type text above to highlight individual characters')}</span>`;
      return;
    }
    chars.forEach((ch, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sc-char-btn';
      btn.textContent = ch === ' ' ? '␣' : ch;
      const isMarked = labMarkStart !== null && i >= labMarkStart && i <= labMarkEnd;
      btn.setAttribute('aria-pressed', String(isMarked));
      btn.addEventListener('click', () => {
        if (labMarkStart === i && labMarkEnd === i) { labMarkStart = null; labMarkEnd = null; }
        else if (labMarkStart !== null && labMarkEnd === labMarkStart && i > labMarkStart) { labMarkEnd = i; }
        else { labMarkStart = i; labMarkEnd = i; }
        updateTypeLab();
      });
      labCharPicker.appendChild(btn);
    });
  }

  function updateTypeLab() {
    const val = labInput.value || ' ';
    const chars = Array.from(val);
    if (labMarkStart !== null && labMarkStart >= chars.length) { labMarkStart = null; labMarkEnd = null; }
    else if (labMarkEnd !== null && labMarkEnd >= chars.length) { labMarkEnd = chars.length - 1; }

    const p = Number(labPitch.value || 10);
    const hasGrid = labGrid.checked;

    labPreview.setAttribute('value', val);
    labPreview.setAttribute('pitch', p);
    if (hasGrid) labPreview.setAttribute('grid', ''); else labPreview.removeAttribute('grid');
    if (labCurrentTone) labPreview.setAttribute('tone', labCurrentTone); else labPreview.removeAttribute('tone');

    let markAttr = '';
    if (labMarkStart !== null && labCurrentTone !== 'accent') {
      markAttr = labMarkStart === labMarkEnd ? String(labMarkStart) : `${labMarkStart}-${labMarkEnd}`;
      labPreview.setAttribute('mark', markAttr);
    } else labPreview.removeAttribute('mark');

    const info = Jeom.layout(val);
    $('labDotCount').textContent = t(`켜진 점 ${info.dots.length}개`, `${info.dots.length} lit dots`);
    $('labGridDim').textContent = t(`격자 ${info.w} × ${info.h}`, `Grid ${info.w} × ${info.h}`);
    $('labPitchBadge').textContent = `pitch ${p}px`;
    $('labPitchLabel').textContent = `${p}px`;

    const parts = [`value="${val.replace(/"/g, '&quot;')}"`, `pitch="${p}"`];
    if (hasGrid) parts.push('grid');
    if (markAttr) parts.push(`mark="${markAttr}"`);
    if (labCurrentTone) parts.push(`tone="${labCurrentTone}"`);
    const tag = `<jm-text ${parts.join(' ')}></jm-text>`;
    $('labSnippet').innerHTML = `<code>${tag.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code>`;
    $('labSnippet').dataset.raw = tag;
    rebuildCharPicker();
  }

  labInput.addEventListener('input', updateTypeLab);
  labPitch.addEventListener('input', updateTypeLab);
  labGrid.addEventListener('change', updateTypeLab);
  labTone.addEventListener('change', (e) => { labCurrentTone = e.detail.value; updateTypeLab(); });
  $('labClearMark').addEventListener('click', () => { labMarkStart = null; labMarkEnd = null; updateTypeLab(); });
  $('labPresets').addEventListener('click', (e) => {
    const btn = e.target.closest('.jm-chip');
    if (!btn) return;
    labInput.value = btn.dataset.text;
    if (btn.dataset.text === 'JEOM UI 3.0') { labMarkStart = 8; labMarkEnd = 10; }
    else { labMarkStart = 0; labMarkEnd = 1; }
    updateTypeLab();
  });
  $('labCopyCode').addEventListener('click', () => copyText($('labSnippet').dataset.raw, t('HTML 태그를 복사했어요', 'Copied HTML tag')));

  function buildStandaloneSvg(includeBg) {
    const svg = labPreview.querySelector('svg');
    if (!svg) return null;
    const rawW = parseFloat(svg.getAttribute('width')) || 200;
    const rawH = parseFloat(svg.getAttribute('height')) || 80;
    const pad = includeBg ? Math.round(Math.max(24, rawH * 0.35)) : 8;
    const totalW = Math.ceil(rawW + pad * 2);
    const totalH = Math.ceil(rawH + pad * 2);

    const colorMap = {
      'jm-dot-off': getVar('--jm-dot-off') || '#2A2A2E',
      'jm-dot-ctl': getVar('--jm-control') || '#6E6E75',
      'jm-dot-dim': getVar('--jm-dot-dim') || '#3F6A87',
      'jm-dot-on': getVar('--jm-dot-on') || '#F5F5F5',
      'jm-dot-sky': getVar('--jm-accent') || '#7EC8F8',
    };
    const bgHex = getVar('--jm-bg') || '#0A0A0B';
    const paths = Array.from(svg.querySelectorAll('path'))
      .map((p) => {
        const d = p.getAttribute('d');
        if (!d) return '';
        return `<path d="${d}" fill="none" stroke="${colorMap[p.getAttribute('class')] || '#F5F5F5'}" stroke-width="${p.getAttribute('stroke-width')}" stroke-linecap="round"/>`;
      })
      .filter(Boolean)
      .join('');

    const bgRect = includeBg ? `<rect width="${totalW}" height="${totalH}" rx="20" fill="${bgHex}"/>` : '';
    return {
      width: totalW,
      height: totalH,
      markup: `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="${totalH}" viewBox="0 0 ${totalW} ${totalH}">${bgRect}<g transform="translate(${pad} ${pad})">${paths}</g></svg>`,
    };
  }

  function safeFilename(ext) {
    const base = (labInput.value || 'jeom-dot').trim().replace(/[\\/:*?"<>|\s]+/g, '-').slice(0, 24) || 'jeom-dot';
    return `jeom-${base}.${ext}`;
  }

  $('labDownloadSvg').addEventListener('click', () => {
    const built = buildStandaloneSvg(false);
    if (!built) return;
    const url = URL.createObjectURL(new Blob([built.markup], { type: 'image/svg+xml;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = safeFilename('svg'); a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    Jeom.toast(t('SVG 파일을 저장했어요', 'Saved SVG file'), { icon: 'download' });
  });

  $('labDownloadPng').addEventListener('click', () => {
    const built = buildStandaloneSvg(true);
    if (!built) return;
    const scale = 3;
    const img = new Image();
    const url = URL.createObjectURL(new Blob([built.markup], { type: 'image/svg+xml;charset=utf-8' }));
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = built.width * scale;
      canvas.height = built.height * scale;
      const ctx = canvas.getContext('2d');
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0);
      URL.revokeObjectURL(url);
      canvas.toBlob((pngBlob) => {
        if (!pngBlob) return;
        const pUrl = URL.createObjectURL(pngBlob);
        const a = document.createElement('a'); a.href = pUrl; a.download = safeFilename('png'); a.click();
        setTimeout(() => URL.revokeObjectURL(pUrl), 1000);
        Jeom.toast(t('고해상도 PNG(3x)를 저장했어요', 'Saved Hi-Res PNG (3x)'), { icon: 'download' });
      }, 'image/png');
    };
    img.src = url;
  });

  updateTypeLab();

  /* ── 2. 303 Icon Explorer (11 Categories + Korean/English Search) ── */
  const ICON_GROUPS = window.JEOM_ICON_GROUPS || {};

  const CAT_META = {
    '날씨와 자연': { koShort: '자연', enFull: 'Weather & Nature', enShort: 'Nature' },
    '미디어': { koShort: '미디어', enFull: 'Media', enShort: 'Media' },
    '소통': { koShort: '소통', enFull: 'Communication', enShort: 'Social' },
    '기기': { koShort: '기기', enFull: 'Devices', enShort: 'Devices' },
    '장소와 이동': { koShort: '이동', enFull: 'Places & Transit', enShort: 'Transit' },
    '음식': { koShort: '음식', enFull: 'Food', enShort: 'Food' },
    '건강과 운동': { koShort: '건강', enFull: 'Health & Fitness', enShort: 'Health' },
    '생활': { koShort: '생활', enFull: 'Lifestyle', enShort: 'Life' },
    '동작': { koShort: '동작', enFull: 'Actions', enShort: 'Actions' },
    '화살표와 메뉴': { koShort: '메뉴', enFull: 'Arrows & Menu', enShort: 'Menu' },
    '기타': { koShort: '기타', enFull: 'Other', enShort: 'Other' },
    '문서와 보안': { koShort: '보안', enFull: 'Docs & Security', enShort: 'Security' },
  };

  const allIcons = [];
  const iconMeta = {};
  Object.entries(ICON_GROUPS).forEach(([cat, map]) => {
    const enCat = (CAT_META[cat] && CAT_META[cat].enFull) || cat;
    Object.entries(map).forEach(([name, ko]) => {
      if (Jeom.icons[name]) {
        const entry = { name, ko, cat, enCat };
        allIcons.push(entry);
        iconMeta[name] = entry;
      }
    });
  });
  Object.keys(Jeom.icons).forEach((name) => {
    if (!iconMeta[name]) {
      const entry = { name, ko: name, cat: '기타', enCat: 'Other' };
      allIcons.push(entry);
      iconMeta[name] = entry;
    }
  });

  const categories = Array.from(new Set(allIcons.map(icon => icon.cat)));
  let activeCat = categories[0];
  let selectedIcon = 'sun';

  function renderCatTabs() {
    $('iconCats').innerHTML = categories
      .map((c) => {
        const m = CAT_META[c] || { koShort: c, enFull: c, enShort: c };
        const label = isEn() ? m.enShort : m.koShort;
        const full = isEn() ? m.enFull : c;
        const on = c === activeCat;
        return `<button type="button" role="tab" data-cat="${c}" title="${full}" aria-selected="${on}" tabindex="${on ? 0 : -1}">${label}</button>`;
      })
      .join('');
  }

  function selectIcon(name) {
    if (!Jeom.icons[name]) return;
    selectedIcon = name;
    const meta = iconMeta[name] || { ko: name, cat: '', enCat: '' };
    $('inspName').textContent = name;
    $('inspKo').textContent = isEn() ? `${meta.enCat} · ${meta.ko}` : `${meta.ko} · ${meta.cat}`;
    $('inspIcon').setAttribute('name', name);
    $('inspHex').textContent = Jeom.icons[name];
    $('iconGrid').querySelectorAll('.sc-icon-tile').forEach((tile) => {
      tile.classList.toggle('is-selected', tile.dataset.name === name);
    });
    const stage = $('inspStage');
    stage.classList.add('is-pop');
    setTimeout(() => stage.classList.remove('is-pop'), 200);
  }

  function renderIconGrid() {
    const q = ($('iconSearch').value || '').trim().toLowerCase();
    const list = q
      ? allIcons.filter((item) =>
          item.name.toLowerCase().includes(q) ||
          item.ko.toLowerCase().includes(q) ||
          item.cat.toLowerCase().includes(q) ||
          item.enCat.toLowerCase().includes(q)
        )
      : allIcons.filter((item) => item.cat === activeCat);

    $('iconCountBadge').textContent = `${list.length} / ${allIcons.length}`;
    if ($('iconTabLabel')) {
      const catLabel = isEn() ? ((CAT_META[activeCat] && CAT_META[activeCat].enFull) || activeCat) : activeCat;
      $('iconTabLabel').textContent = q
        ? t(`"${$('iconSearch').value.trim()}" 전체 검색 결과 · ${list.length}개`, `Search "${$('iconSearch').value.trim()}" · ${list.length} icons`)
        : t(`${catLabel} · ${list.length}개`, `${catLabel} · ${list.length} icons`);
    }
    $('iconEmpty').hidden = list.length > 0;
    $('iconGrid').innerHTML = list
      .map((it) => {
        const primary = isEn() ? it.name : it.ko;
        const secondary = isEn() ? it.ko : it.name;
        return `<button type="button" class="sc-icon-tile${it.name === selectedIcon ? ' is-selected' : ''}" data-name="${it.name}" aria-label="${it.name} (${it.ko})">
          <jm-icon name="${it.name}" pitch="3"></jm-icon>
          <strong>${primary}</strong>
          <small>${secondary}</small>
        </button>`;
      })
      .join('');
  }

  renderCatTabs();
  renderIconGrid();
  selectIcon('sun');

  $('iconSearch').addEventListener('input', renderIconGrid);
  $('iconCats').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-cat]');
    if (!btn) return;
    activeCat = btn.dataset.cat;
    $('iconSearch').value = '';
    $('iconCats').querySelectorAll('[role="tab"]').forEach((b) => {
      const on = b === btn;
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
    });
    renderIconGrid();
    const first = allIcons.find((it) => it.cat === activeCat);
    if (first) selectIcon(first.name);
  });
  $('iconCats').addEventListener('keydown', (e) => {
    const b = e.target.closest && e.target.closest('[role="tab"]');
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!b || !d) return;
    e.preventDefault();
    const tabs = Array.from($('iconCats').querySelectorAll('[role="tab"]'));
    const next = tabs[(tabs.indexOf(b) + d + tabs.length) % tabs.length];
    next.focus();
    next.click();
  });
  $('iconGrid').addEventListener('click', (e) => {
    const tEl = e.target.closest('.sc-icon-tile');
    if (tEl) selectIcon(tEl.dataset.name);
  });
  $('inspAccent').addEventListener('change', (e) => {
    if (e.target.checked) $('inspIcon').setAttribute('tone', 'accent');
    else $('inspIcon').removeAttribute('tone');
  });
  $('inspCopyHtml').addEventListener('click', () => {
    const tone = $('inspAccent').checked ? ' tone="accent"' : '';
    copyText(
      `<jm-icon name="${selectedIcon}" pitch="3"${tone}></jm-icon>`,
      t(`${iconMeta[selectedIcon].ko} HTML 코드를 복사했어요`, `Copied ${selectedIcon} HTML`)
    );
  });
  $('inspCopyAndroid').addEventListener('click', () => {
    const acc = $('inspAccent').checked ? '\n    app:jmAccent="true"' : '';
    copyText(
      `<com.jeom.ui.DotIconView\n    android:layout_width="wrap_content"\n    android:layout_height="wrap_content"\n    app:jmIcon="${selectedIcon}"${acc} />`,
      t(`${iconMeta[selectedIcon].ko} Android XML을 복사했어요`, `Copied ${selectedIcon} Android XML`)
    );
  });

  /* ── 3. Avatar Generator ── */
  const sampleNamesKo = ['민지', '서준', '도윤', '하린', '지우', '수아', '시우', '연우', 'JEOM', 'Seoul'];
  const sampleNamesEn = ['Minji', 'Seojun', 'Alex', 'Hana', 'Liam', 'Sora', 'Noah', 'Yuna', 'JEOM', 'Seoul'];
  function updateAvatar() {
    $('avatarPreview').setAttribute('name', $('avatarInput').value || '점');
    if ($('avatarAccent').checked) $('avatarPreview').setAttribute('accent', '');
    else $('avatarPreview').removeAttribute('accent');
  }
  $('avatarInput').addEventListener('input', updateAvatar);
  $('avatarAccent').addEventListener('change', updateAvatar);
  $('avatarRandom').addEventListener('click', () => {
    const pool = isEn() ? sampleNamesEn : sampleNamesKo;
    $('avatarInput').value = pool[Math.floor(Math.random() * pool.length)];
    updateAvatar();
  });

  onLangChange(() => {
    updateTypeLab();
    renderCatTabs();
    renderIconGrid();
    selectIcon(selectedIcon);
  });
})();
