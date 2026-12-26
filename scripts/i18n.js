/* ═══════════════════════════════════════════════════════════════
   JEOM UI 2.0 — Bilingual Localization Engine (KO ↔ EN)
   Instant, lossless DOM translation + localStorage ('jeom-lang')
   + ?lang=en|ko query support + MutationObserver for Web Components.
   ═══════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  const STORAGE_KEY = 'jeom-lang';
  const listeners = new Set();
  const origTextMap = new WeakMap();
  const origHtmlMap = new WeakMap();
  const origAttrMap = new WeakMap();

  function detectInitialLang() {
    try {
      const q = new URLSearchParams(window.location.search).get('lang');
      if (q === 'en' || q === 'ko') {
        localStorage.setItem(STORAGE_KEY, q);
        return q;
      }
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'ko') return saved;
    } catch (_) {}
    return document.documentElement.dataset.lang === 'en' ? 'en' : 'ko';
  }

  let currentLang = detectInitialLang();
  document.documentElement.lang = currentLang;
  document.documentElement.dataset.lang = currentLang;

  function getLang() { return currentLang; }
  function isEn() { return currentLang === 'en'; }
  function t(ko, en) { return currentLang === 'en' ? en : ko; }

  /* ── Page Titles & Meta Descriptions ── */
  const PAGE_META = {
    'ai.html': {
      koTitle: 'JEOM for AI — 프롬프트 만들기', enTitle: 'JEOM for AI — Prompt builder',
      koDesc: 'JEOM 디자인을 적용할 프롬프트와 프로젝트 지침을 만드세요.',
      enDesc: 'Create JEOM UI prompts and download project instructions for your coding agent.',
    },
    'index.html': {
      koTitle: 'JEOM UI 2.0 — Every dot counts.',
      enTitle: 'JEOM UI 2.0 — Every dot counts.',
      koDesc: '블랙, 화이트, 그리고 단 하나의 하늘색. Web과 Android를 하나의 도트 언어로 잇는 디자인 시스템 JEOM UI 2.0.',
      enDesc: 'Black, white, and a single shade of sky blue. JEOM UI 2.0 unites Web and Android in one dot-matrix design language.',
    },
    'principles.html': {
      koTitle: '원칙 · 토큰 — JEOM UI 2.0',
      enTitle: 'Principles & Tokens — JEOM UI 2.0',
    },
    'components.html': {
      koTitle: '컴포넌트 — JEOM UI 2.0',
      enTitle: 'Components — JEOM UI 2.0',
    },
    'examples.html': {
      koTitle: '예시 서비스 — JEOM UI 2.0',
      enTitle: 'Example Apps — JEOM UI 2.0',
    },
    'lab.html': {
      koTitle: '한글 랩 · 아이콘 — JEOM UI 2.0',
      enTitle: 'Hangul Lab & Icons — JEOM UI 2.0',
    },
    'start.html': {
      koTitle: '시작하기 — JEOM UI 2.0',
      enTitle: 'Get Started — JEOM UI 2.0',
    },
  };

  /* ── Rich HTML Blocks (elements containing <br>, <code>, <strong>, <a>) ── */
  const HTML_MAP = {
    /* Shared Legal Footer */
    'footer-legal':
      '<p>' +
        'Hangul Dot Bitmap: <a href="https://github.com/quiple/galmuri" target="_blank" rel="noopener">Galmuri11 Condensed</a> (© 2019–2025 Lee Minseo, <a href="assets/jeom-ui/OFL-1.1-Galmuri.txt" target="_blank" rel="noopener">SIL OFL 1.1</a>) · ' +
        'Body Fonts: <a href="https://github.com/vercel/geist-font" target="_blank" rel="noopener">Geist</a> (© 2024 The Geist Project Authors) · <a href="https://github.com/notofonts/noto-cjk" target="_blank" rel="noopener">Noto Sans KR</a> (© 2014–2021 Adobe) — SIL OFL 1.1' +
      '</p>' +
      '<p>' +
        'Android &amp; Google Fonts (Google LLC), Bluetooth (Bluetooth SIG, Inc.), and QR Code (DENSO WAVE INCORPORATED) are trademarks of their respective owners; JEOM UI is not affiliated with or endorsed by them. · ' +
        '<a href="assets/jeom-ui/mit.txt" target="_blank" rel="noopener">MIT License</a> · ' +
        '<a href="https://github.com/jeom-design/jeom-ui/blob/main/THIRD_PARTY_NOTICES.md" target="_blank" rel="noopener">Third-Party Notices</a> · ' +
        '<a href="https://github.com/jeom-design/jeom-ui/blob/main/CONTRIBUTING.md" target="_blank" rel="noopener">Contributing</a>' +
      '</p>',

    /* index.html */
    'home-hero-h1': 'Interfaces crafted<br>from a single dot.',
    'home-keynote-h2': 'Every detail,<br>in one film.',
    'home-device-h2': 'A living dot interface,<br>right in your hand.',
    'home-sculpture-h2': '324 dots breathing<br>in real-time 3D.',

    /* principles.html */
    'prin-hero-h1': 'Six rules.<br>Unshakable order.',
    'prin-hero-lead': 'JEOM UI 2.0 strips away decoration, leaving six mathematical rules and refined color tokens. The new <code style="font-family:var(--sc-mono)">--jm-control</code> token keeps even inactive controls sharp and legible.',
    'prin-tokens-lead': '11 color tokens including the new 2.0 <code style="font-family:var(--sc-mono)">--jm-control</code>. Click any swatch to copy its CSS variable.',

    /* components.html */
    'comp-hero-h1': 'Dot components built<br>to touch and ship.',
    'comp-hero-lead': 'Explore 2.0 comparison charts, sequential dot-illumination motion, date/time/range pickers, and native HTML <code style="font-family:var(--sc-mono)">&lt;form&gt;</code> submission.',
    'comp-dlg-lead': 'Open native <code style="font-family:var(--sc-mono)">&lt;dialog&gt;</code> modals, bottom sheets, and floating toasts.',

    /* examples.html */
    'ex-hero-h1': 'Web &amp; mobile apps<br>built with JEOM UI.',

    /* lab.html */
    'lab-hero-h1': '11,172 Hangul glyphs,<br>134 dot icons.',
    'lab-galmuri-note': '7×11 Hangul 11,172-glyph bitmap source: <a class="sc-inline-link" href="https://github.com/quiple/galmuri" target="_blank" rel="noopener">Galmuri11 Condensed</a> (© 2019–2025 Lee Minseo, <a class="sc-inline-link" href="start.html#licenses">SIL OFL 1.1</a>)',

    /* start.html */
    'start-hero-h1': 'One dot.<br>Two platforms.',
    'start-hero-lead': 'Start by copying a few files—zero dependencies required. Web <code style="font-family:var(--sc-mono)">jeom.js</code> (21 elements) and Android <code style="font-family:var(--sc-mono)">DotCore.kt</code> (25 views) render the exact same 134 icons and dot geometry.',
    'start-web-desc': 'No build step needed. Load <code style="font-family:var(--sc-mono)">jeom.css</code> and <code style="font-family:var(--sc-mono)">jeom.js</code> from <code style="font-family:var(--sc-mono)">jeom-ui/web/</code> and add <code style="font-family:var(--sc-mono)">&lt;body class="jm"&gt;</code>.',
    'start-android-desc': 'Copy <code style="font-family:var(--sc-mono)">jeom-ui/android/jeom-ui</code> into your project and add <code style="font-family:var(--sc-mono)">include(":jeom-ui")</code>. Version 2.0 adds <code style="font-family:var(--sc-mono)">DotCalendarView</code>, <code style="font-family:var(--sc-mono)">DotTimePicker</code>, <code style="font-family:var(--sc-mono)">DotRangeSlider</code>, <code style="font-family:var(--sc-mono)">DotChartView</code>, <code style="font-family:var(--sc-mono)">DotMenu</code>, and <code style="font-family:var(--sc-mono)">DotSheet</code>.',
    'start-build-desc': 'Add a name and a 9-line ASCII art block (<code style="font-family:var(--sc-mono)">#</code> for lit dots) to <code style="font-family:var(--sc-mono)">jeom-ui/tools/icons.txt</code> and run <code style="font-family:var(--sc-mono)">python3 tools/build.py</code> to update Web and Android together.',
    'start-hangul-desc': 'Hangul dot data is cleanly separated into <code style="font-family:var(--sc-mono)">jeom-hangul.js</code> (Web) and <code style="font-family:var(--sc-mono)">jeom_hangul.bin</code> (Android). Omit them when Hangul isn\'t needed to ship under a pure MIT license.',
    'start-lic-lead': 'JEOM UI code, Latin/digit dot glyphs, and icons are under the <strong>MIT License</strong>. Bundled Hangul bitmap data is converted from <strong>Galmuri11 Condensed (SIL OFL 1.1)</strong>. Free for personal and commercial use.',
    'start-mit-scope': 'Web core (<code style="font-family:var(--sc-mono)">jeom.css</code>, <code style="font-family:var(--sc-mono)">jeom.js</code>), 25 Android Kotlin/XML views, 5×7 Latin/digit dot font, 134 9×9 icons, build tools, and documentation',
    'start-ofl-orig': '<strong>Galmuri11 Condensed</strong> (npm <code style="font-family:var(--sc-mono)">galmuri</code> 2.40.3)',
    'start-ofl-files': '<code style="font-family:var(--sc-mono)">web/jeom-hangul.js</code>, <code style="font-family:var(--sc-mono)">android/.../res/raw/jeom_hangul.bin</code>',
    'start-ofl-mod': 'Converted 11,172 Hangul syllables from <code style="font-family:var(--sc-mono)">Galmuri11-Condensed.bdf</code> into 7×11 bitmap data (<code style="font-family:var(--sc-mono)">tools/build.py</code>)',
    'start-ofl-why': '<strong>Why Condensed instead of Regular?</strong><br>The original author states in the <a class="sc-inline-link" href="https://github.com/quiple/galmuri#readme" target="_blank" rel="noopener">README</a> that 2,355 Hangul glyphs in Regular Galmuri11 are not original works, whereas Bold and Condensed consist entirely of original glyphs. JEOM UI strictly uses Condensed for clean provenance.',
    'start-ofl-rules':
      '<li>Both files must remain under <strong>SIL OFL 1.1</strong> even after modification (cannot be relicensed to MIT).</li>' +
      '<li>May be bundled, embedded, or sold with software, but font data may not be sold by itself.</li>' +
      '<li>Do not use the original author\'s name to promote or endorse derivative products.</li>',
    'start-dist-rules':
      '<li><strong>Web:</strong> Preserve the <code style="font-family:var(--sc-mono)">/*! … */</code> header comments in <code style="font-family:var(--sc-mono)">jeom.js</code>, <code style="font-family:var(--sc-mono)">jeom.css</code>, and <code style="font-family:var(--sc-mono)">jeom-hangul.js</code>. If your minifier strips comments, distribute <code style="font-family:var(--sc-mono)">LICENSE</code> and the <code style="font-family:var(--sc-mono)">LICENSES/</code> folder alongside them.</li>' +
      '<li><strong>Android:</strong> Display <code style="font-family:var(--sc-mono)">R.raw.jeom_licenses</code> (<code style="font-family:var(--sc-mono)">jeom_licenses.txt</code>) in your app\'s Open Source Licenses screen. It includes full MIT and SIL OFL 1.1 texts.</li>' +
      '<li><strong>Without Hangul:</strong> Exclude <code style="font-family:var(--sc-mono)">jeom-hangul.js</code> on Web or replace <code style="font-family:var(--sc-mono)">jeom_hangul.bin</code> with an empty file on Android to keep everything 100% MIT.</li>',
    'start-contrib-rules':
      '<li>Submitted code, icons, and documentation are agreed to be published under the <strong>MIT License</strong>.</li>' +
      '<li>Submit only original work or assets you have the right to publish; traced third-party icons, fonts, UIs, or logos are not accepted.</li>' +
      '<li>Document any third-party material\'s source, copyright holder, and license in <code style="font-family:var(--sc-mono)">THIRD_PARTY_NOTICES.md</code>.</li>' +
      '<li>Changes to <code style="font-family:var(--sc-mono)">jeom-hangul.js</code> and <code style="font-family:var(--sc-mono)">jeom_hangul.bin</code> remain under OFL 1.1; add <code style="font-family:var(--sc-mono)">SPDX-License-Identifier: MIT</code> at the top of new source files.</li>',
    'start-tm-p1': '<strong>Android</strong> and <strong>Google Fonts</strong> are trademarks of Google LLC. The <strong>Bluetooth</strong> word mark and logos are trademarks owned by Bluetooth SIG, Inc., and <strong>QR Code</strong> is a registered trademark of DENSO WAVE INCORPORATED. All other names and trademarks belong to their respective owners.',
    'start-tm-p2': 'Icons such as <code style="font-family:var(--sc-mono)">bluetooth</code> and <code style="font-family:var(--sc-mono)">qr</code> are included solely to represent functionality and do not grant trademark rights. JEOM UI is not affiliated with, sponsored by, or endorsed by any of the above companies.',
    'start-web-code':
      '<span class="cm">&lt;!-- JEOM UI 2.0 · Zero Dependencies · Native &lt;form&gt; Support --&gt;</span>\n' +
      '&lt;link rel="stylesheet" href="jeom.css"&gt;\n' +
      '&lt;body class="jm"&gt;\n' +
      '  &lt;jm-ring id="ring" value="<span class="hl" data-sync-val>72</span>" count="40" radius="9" grow&gt;&lt;/jm-ring&gt;\n' +
      '  &lt;jm-text id="pct" value="<span class="hl" data-sync-val>72</span>%" pitch="5.5"&gt;&lt;/jm-text&gt;\n' +
      '  &lt;jm-slider id="slider" name="goal" value="<span class="hl" data-sync-val>72</span>" cols="24"&gt;&lt;/jm-slider&gt;\n\n' +
      '  <span class="cm">&lt;!-- New in 2.0: Date · Time · Range · Comparison Chart --&gt;</span>\n' +
      '  &lt;jm-date name="day" value="2026-12-18"&gt;&lt;/jm-date&gt;\n' +
      '  &lt;jm-range name="temp" value="18,24" min="14" max="28"&gt;&lt;/jm-range&gt;\n\n' +
      '  &lt;script src="jeom.js"&gt;&lt;/script&gt;\n' +
      '  &lt;script src="jeom-hangul.js"&gt;&lt;/script&gt;\n' +
      '&lt;/body&gt;',
    'start-android-code':
      '<span class="cm">&lt;!-- XML Layout (minSdk 24 · 25 Custom Views) --&gt;</span>\n' +
      '&lt;com.jeom.ui.DotRingView\n' +
      '    android:id="@+id/ring"\n' +
      '    app:jmValue="<span class="hl" data-sync-val>72</span>"\n' +
      '    app:jmCount="40" app:jmRadius="9" /&gt;\n' +
      '&lt;com.jeom.ui.DotTextView\n' +
      '    android:id="@+id/percent"\n' +
      '    android:text="<span class="hl" data-sync-val>72</span>%" /&gt;\n\n' +
      '<span class="cm">// Kotlin 2.0 — Pickers, menus &amp; bottom sheets with zero dependencies</span>\n' +
      'calendar.onDateChange = { date -&gt; title.text = date.toString() }\n' +
      'range.onRangeChange = { low, high -&gt; /* 18..24 */ }\n' +
      'DotMenu(this).add("share", "Share") { }.add("trash", "Delete") { }.show(btn)\n' +
      'DotSheet(this).apply { setContentView(R.layout.my_sheet) }.show()',
  };

  /* ── Comprehensive Exact Text-Node Map (KO → EN) ── */
  const TEXT_MAP = {
    /* Navigation & Global Chrome */
    '개요': 'Overview',
    '원칙': 'Principles',
    '원칙 · 토큰': 'Principles & Tokens',
    '컴포넌트': 'Components',
    '예시': 'Examples',
    '예시 서비스': 'Example Apps',
    '한글 랩': 'Hangul Lab',
    '한글 랩 · 아이콘': 'Hangul Lab & Icons',
    '시작하기': 'Get Started',
    '라이선스 · 출처': 'Licenses & Notices',
    '어둡게': 'Dark',
    '밝게': 'Light',
    '자동': 'Auto',

    /* index.html — Hero, Manifesto, Keynote */
    '블랙, 화이트, 그리고 단 하나의 하늘색. Web과 Android를 하나의 도트 언어로 잇는 디자인 시스템.': 'Black, white, and a single shade of sky blue. A dot-matrix design system uniting Web and Android.',
    '키노트 필름 보기 (5:10)': 'Watch Keynote Film (5:10)',
    '한글 랩 체험': 'Try Hangul Lab',
    'JEOM UI 2.0 · 오프닝 필름': 'JEOM UI 2.0 · Opening Film',
    '소리 켜기': 'Unmute',
    '음소거': 'Mute',
    '장식은 덜어내고,': 'Strip away the noise,',
    '꺼진 점까지 함께 그려': 'draw every unlit dot,',
    '단 하나의 하늘색으로': 'and use one sky blue',
    '지금의 상태만 밝힙니다.': 'to illuminate what matters now.',
    '여섯 가지 원칙 살펴보기': 'Explore the six principles',
    '컬러 철학부터 72% 기하학, 2.0 전용 컨트롤 토큰, 순차 점등 모션, 134 아이콘, Web & Android 통합까지. 원하는 챕터를 눌러 바로 감상하세요.': 'From color discipline and 72% geometry to 2.0 control tokens, sequential dot motion, 134 icons, and Web & Android parity—jump straight to any chapter.',
    '시어터': 'Theater',
    '오프닝': 'Opening',
    '컬러 시스템': 'Color System',
    '세 가지 색, 노이즈 제로': 'Three colors, zero noise',
    '72% 점 비율': '72% Dot Ratio',
    '72% 규칙': '72% Rule',
    '꺼진 격자와 단일 강조': 'Unlit grid & single accent',
    '2.0 컨트롤 토큰': '2.0 Control Token',
    '3:1 대비와 점선 오류': '3:1 contrast & dotted errors',
    '순차 점등 모션': 'Sequential Motion',
    '순차 모션': 'Dot Motion',
    '시계·링·비교 차트·파형': 'Clock, rings, charts & waves',
    '새 피커 & 아이콘': 'Pickers & Icons',
    '날짜·시간·아이콘·한글': 'Date, time, icons & Hangul',
    '테마 & 플랫폼': 'Themes & Platforms',
    '다크·라이트 · Web/Android': 'Dark/Light · Web & Android',
    'JEOM UI 2.0 — 공식 소개 영상 (5:10)': 'JEOM UI 2.0 — Official Keynote Film (5:10)',

    /* index.html — 3D Titanium Phone, Sculpture, Split Curtain, Specs, Chapters */
    '오른쪽 3D 티타늄 기기 화면은 정지된 목업이 아닙니다. 슬라이더를 끌고, 음악 파형을 재생하고, 하단 탭을 눌러 JEOM UI 앱을 직접 조작해 보세요.': 'The 3D titanium device isn\'t a static mockup. Drag the slider, play the waveform, and switch bottom tabs to interact with a live JEOM UI app.',
    '실시간 시계 & 집중 링': 'Live Clock & Focus Ring',
    '매초 흐르는 초 미터와 드래그 가능한 원형 도트 링': 'Real-time second meter paired with a draggable dot ring',
    '터치 파형 & 제어 센터': 'Interactive Wave & Controls',
    '하단 탭으로 음악 플레이어와 스마트 기기 스위치 전환': 'Switch between the audio player and smart home controls',
    '모바일 앱 5종 체험하기': 'Explore 5 Mobile Apps',
    '웹 서비스 4종 보기': 'Explore 4 Web Apps',
    '서울 · 지금': 'Seoul · Now',
    '집중 세션': 'Focus Session',
    '슬라이더를 끌어 보세요': 'Drag the slider',
    '밤 산책': 'Night Walk',
    '점과 선 · JEOM Radio': 'Dots & Lines · JEOM Radio',
    '공간 제어': 'Room Controls',
    '거실 조명': 'Living Room Light',
    '가습기': 'Humidifier',
    '방해 금지': 'Do Not Disturb',
    '목표 온도 (°C)': 'Target Temp (°C)',
    '홈': 'Home',
    '음악': 'Music',
    '제어': 'Controls',
    '드래그하여 360° 회전': 'Drag to orbit 360°',
    'JEOM UI의 네 가지 상태(꺼짐 · 흐림 · 켜짐 · 하늘색)만으로 구성된 실시간 3D 매트릭스입니다. 직접 돌려보거나 아래 형태를 눌러 3D 모핑을 확인해 보세요.': 'A real-time 3D matrix built solely from JEOM UI\'s four dot states (off, dim, on, accent). Drag to orbit or switch modes to watch it morph.',
    '구체': 'Sphere',
    '파동': 'Wave',
    '링': 'Ring',
    '한글 도트 랩에서 직접 만들기': 'Create in Hangul Dot Lab',
    '어둠과 빛, 완벽한 대칭.': 'Dark and light, in perfect symmetry.',
    '가운데 핸들을 좌우로 끌어 두 테마의 대비를 직접 확인하세요.': 'Drag the center handle left and right to compare both themes live.',
    '오늘 걸음 & 집중': 'Steps & Focus Today',
    '목표 10,000 · 4회 중 3회': 'Goal 10,000 · 3 of 4 sessions',
    '연결 상태 & 액션': 'Status & Actions',
    '어둠과 빛 어디서나 선명하게': 'Crisp in both dark and light',
    '점선으로 알리는 오류': 'Dotted-border errors',
    '색각에 의존하지 않는 경고 표현': 'Color-blind safe alerts',
    '하늘색 포인트': 'Sky Blue Accent',
    '보조 버튼': 'Secondary',
    '같은 점, 두 개의 플랫폼.': 'One dot, two platforms.',
    'Web Components와 Android Kotlin View가 동일한 글꼴·아이콘·그래프 엔진을 공유합니다.': 'Web Components and Android Kotlin Views share the exact same font, icon, and chart geometry.',
    '의존성 0. 파일 복사만으로 시작.': 'Zero dependencies. Just copy and ship.',
    '76KB Web 코어와 Android API 24+ 25개 네이티브 뷰를 함께 제공합니다.': '76 KB Web core alongside 25 native Android views (API 24+).',
    '설치 가이드': 'Install Guide',
    '외부 의존성': 'Dependencies',
    'Web 2.0 코어': 'Web 2.0 Core',
    '7×11 한글': '7×11 Hangul',
    '9×9 도트 아이콘': '9×9 Dot Icons',
    'Android 지원': 'Android Min SDK',
    '6가지 규칙과 새 control 토큰·다크/라이트 팔레트를 직접 조작해 보세요.': 'Test all 6 design rules, the new control token, and dark/light palettes.',
    '살펴보기': 'Explore',
    '2.0 새 피커(날짜·시간·범위), 비교 그래프, 폼 전송까지 직접 체험하세요.': 'Try new 2.0 pickers, comparison charts, and native form submission.',
    '체험하기': 'Try live',
    '한글 도트 SVG/PNG 저장, 134종 한글·영문 아이콘 탐색과 아바타 생성기.': 'Export Hangul dot SVG/PNG, search 134 icons, and generate avatars.',
    '열어보기': 'Open Lab',
    'Web HTML과 Android Kotlin 실시간 코드 비교 및 빠른 설치.': 'Compare live Web HTML and Android Kotlin code with quick setup.',

    /* principles.html */
    '키노트에서 규칙 설명 보기 (00:40)': 'Watch Rules in Keynote (00:40)',
    '점 지름은 간격의 72%': 'Dot diameter is 72% of pitch',
    '모든 도트는 pitch 대비 72% 지름을 유지해 점 사이의 숨 쉴 틈을 지킵니다. pitch 3 미만의 작은 아이콘만 92%로 키워 시인성을 확보합니다.': 'Every dot maintains a 72% diameter-to-pitch ratio for crisp breathing room. Only small icons under 3px pitch scale up to 92% for legibility.',
    '꺼진 점도 함께 그립니다': 'Draw unlit dots too',
    '켜진 점만 띄우지 않습니다. 꺼진 격자(dot-off)가 배경에 깔려야 전체 목표치와 지금 남은 양이 한눈에 읽힙니다.': 'Never float lit dots alone. Keeping the unlit dot-off grid visible reveals the total capacity and remaining progress at a glance.',
    '하늘색은 카드 하나에 단 한 곳': 'One sky blue per card',
    '강조색이 많아지면 강조가 사라집니다. 하늘색은 카드 안에서 오직 지금 값이나 켜진 상태 한 곳에만 점등됩니다.': 'When everything is highlighted, nothing stands out. Sky blue lights up only one active value or focus point per card.',
    '꺼진 조작 요소도 선명한 control 색으로': 'Keep inactive controls visible with control token',
    '그래프의 빈 점은 dot-off로 유지하되, 누를 수 있는 스위치·체크·라디오는 배경과 3:1 이상 대비되는 전용 control 토큰(#6E6E75 / #88888F)으로 그립니다.': 'Chart grids stay subtle with dot-off, while interactive switches, checkboxes, and radios use the dedicated control token (#6E6E75 / #88888F) for 3:1+ contrast.',
    '오류는 빨강이 아니라 형태로': 'Signal errors by shape, not red',
    '색각 특성에 의존하지 않도록 빨간색을 배제했습니다. 대신 3px 점선 테두리와 경고 아이콘, 분명한 문장으로 알립니다.': 'Red is excluded so errors never rely on color vision. Instead, a 3px dotted border, alert icon, and clear message communicate issues.',
    '도트는 표지판, 읽는 글은 본문 폰트': 'Dots for headlines, sans-serif for reading',
    '5×7 영문·숫자와 7×11 한글 도트는 수치와 짧은 단어에 집중합니다. 문장과 설명은 Geist와 Noto Sans KR이 이어받습니다.': '5×7 Latin/digits and 7×11 Hangul focus on numbers and short labels. Body prose is carried by Geist and Noto Sans KR.',
    '01 · 지름 비율 검사기': '01 · Diameter Ratio Inspector',
    '실시간 아이콘': 'Live Icon',
    '소형 (pitch 2.2 · 92%)': 'Compact (pitch 2.2 · 92%)',
    '3.0 미만으로 내려 92% 자동 보정을 확인하세요': 'Drag below 3.0 to see the 92% optical compensation',
    '02 · 꺼진 격자 비교': '02 · Unlit Grid Comparison',
    'grid 속성': 'grid attribute',
    '03 · 단 하나의 강조점': '03 · Single Focus Point',
    '타일을 눌러 강조점을 옮겨 보세요': 'Click any tile to move the accent',
    '조명': 'Lights',
    '지금 활성 상태': 'Active now',
    '스피커': 'Speaker',
    '대기 중': 'Standby',
    '현관': 'Front Door',
    '잠김': 'Locked',
    '04 · NEW IN 2.0 · control 토큰': '04 · NEW IN 2.0 · control token',
    'WCAG 3:1+ 비활성 대비': 'WCAG 3:1+ inactive contrast',
    '꺼진 스위치도 또렷하게': 'Off switches stay unmistakably clear',
    '체크 ✓': 'Checked ✓',
    '미선택': 'Unchecked',
    '일부 선택': 'Indeterminate',
    '라디오': 'Radio',
    '체크와 라디오에 도트 기호(✓ · 가운데 점)가 더해져 색을 구분하지 못해도 상태를 즉시 읽습니다': 'Checkboxes and radios include dot symbols (✓ and center dot) so states are readable independent of color',
    '05 · 색각 독립 오류 검증': '05 · Color-Independent Validation',
    'IP 주소를 수정해 보세요': 'Edit the IP address below',
    '기기 IPv4 주소': 'Device IPv4 Address',
    '오류 예시': 'Invalid example',
    '정상 주소': 'Valid address',
    '06 · 도트 × 본문 위계': '06 · Dot × Body Hierarchy',
    '오후 3시부터 약한 비가 내려요': 'Light rain expected from 3:00 PM',
    '도트 글자는 시선을 고정하는 앵커 역할을 맡고, 세부 정보와 긴 문장은 본문 글꼴이 선명하게 이어받습니다.': 'Dot typography acts as a visual anchor while Geist and Noto Sans KR carry detailed descriptions with clarity.',
    '영문·숫자 5×7': 'Latin/Digits 5×7',
    '한글 7×11': 'Hangul 7×11',
    '간격 3·4·6·8·10': 'Pitch 3·4·6·8·10',
    '클릭해 바로 쓰는 컬러 토큰.': 'Color tokens ready to copy.',
    '점 간격 5단계. 모든 도트 위젯이 일관된 밀도로 호흡합니다.': 'Five pitch steps keep every dot widget visually balanced.',
    '카드 24px, 입력 필드 14px, 버튼·칩은 완전한 알약 형태.': '24px cards, 14px fields, and full pill buttons and chips.',
    '비활성 조작 요소 전용 control 토큰으로 접근성 대비 보장.': 'Dedicated control token guarantees 3:1+ accessible contrast when off.',
    '다음: 2.0 새 컴포넌트와 위젯 체험하기': 'Next: Explore 2.0 Components & Widgets',

    /* components.html */
    '실시간 데이터 위젯.': 'Live Data Widgets.',
    '비교 그래프 (jm-chart)': 'Comparison Chart (jm-chart)',
    '막대에 마우스를 올리거나 방향키로 요일별 수치를 확인하세요': 'Hover bars or use arrow keys to inspect daily values',
    '값이 바뀔 때 점이 차례대로 켜집니다': 'Dots illuminate sequentially as values change',
    '실시간 시계': 'Live Clock',
    '초 미터': 'Second meter',
    '집중 링 · 계기판': 'Focus Ring & Gauge',
    '계기판': 'Gauge',
    '소리 파형': 'Audio Waveform',
    '파형을 눌러 탐색하세요': 'Click the wave to scrub',
    '점과 선': 'Dots & Lines',
    '도트 습관 달력': 'Dot Habit Calendar',
    '점을 눌러 상태 전환': 'Click any dot to cycle state',
    '일': 'S', '월': 'M', '화': 'T', '수': 'W', '목': 'T', '금': 'F', '토': 'S',
    '이번 달 기록 · 클릭 편집': 'This month · Click to edit',
    '무작위 채우기': 'Randomize',
    '실시간 전광판 (Marquee)': 'Live Marquee',
    '누르면 멈추고 다시 누르면 흐릅니다': 'Click to pause or resume',
    '서울역': 'Seoul Stn',
    '날씨': 'Weather',
    '7×11 한글 + 5×7 영문 자동 정렬': 'Auto-aligned 7×11 Hangul + 5×7 Latin',
    '클릭하여 일시정지': 'Click to pause',
    '인터랙티브 UI 컴포넌트.': 'Interactive UI Components.',
    '2.0 새 컴포넌트': 'New in 2.0',
    '입력 & 컨트롤': 'Inputs & Controls',
    '피드백 & 오버레이': 'Feedback & Overlays',
    '내비게이션 & 콘텐츠': 'Navigation & Content',
    '날짜 피커 (jm-date)': 'Date Picker (jm-date)',
    '시간 · 듀얼 범위 (jm-time · jm-range)': 'Time & Dual Range (jm-time · jm-range)',
    '희망 온도 범위': 'Target Temperature Range',
    '버튼 크기 · 로딩 · 입력 도움말': 'Button Sizes · Loading · Input Help',
    '크게': 'Large',
    '보통': 'Medium',
    '작게': 'Small',
    '저장하기 (Jeom.busy)': 'Save (Jeom.busy)',
    '비활성': 'Disabled',
    '별명 (글자 수 카운터)': 'Nickname (Character Counter)',
    '쓸 수 있는 별명이에요': 'Nickname is available',
    '네이티브 HTML <form> 전송 (FormData · reset)': 'Native HTML <form> Submission (FormData · reset)',
    'name 속성만으로 모든 JEOM UI 2.0 컨트롤이 표준 FormData에 담깁니다': 'Add a name attribute and every JEOM UI 2.0 control submits via standard FormData',
    '알림 (jm-switch)': 'Alerts (jm-switch)',
    '인원 (jm-stepper)': 'Guests (jm-stepper)',
    '별점 (jm-rating)': 'Rating (jm-rating)',
    '소리 (jm-slider)': 'Volume (jm-slider)',
    'FormData 보내기': 'Submit FormData',
    '처음 값으로 (reset)': 'Reset Form',
    '실시간 FormData 출력': 'Live FormData Output',
    '버튼 & 칩': 'Buttons & Chips',
    '저장': 'Save',
    '시작': 'Start',
    '취소': 'Cancel',
    '걸음': 'Steps',
    '수면': 'Sleep',
    '심박': 'Heart Rate',
    '호흡': 'Breathing',
    '스위치 & 2.0 체크 · 라디오': 'Switches & 2.0 Check · Radio',
    '알림 받기': 'Notifications',
    '자동 밝기': 'Auto Brightness',
    '선택됨': 'Checked',
    '최근 순': 'Most recent',
    '이름 순': 'By name',
    '수량 (jm-stepper) & 별점': 'Stepper & Rating',
    'PIN 키패드': 'PIN Keypad',
    '검색 · 선택 · 메모': 'Search · Select · Notes',
    '공간': 'Room',
    '거실': 'Living Room',
    '침실': 'Bedroom',
    '작업실': 'Studio',
    '파일 올리기': 'File Upload',
    '클릭하거나 파일을 올려 주세요': 'Click or drop a file here',
    '포커스 시 점선 테두리가 하늘색으로 변합니다': 'Dotted border turns sky blue on focus',
    '대화상자 · 아래 창 · 알림': 'Dialog · Bottom Sheet · Toast',
    '대화상자 열기': 'Open Dialog',
    '아래 창 열기': 'Open Bottom Sheet',
    '토스트 띄우기': 'Show Toast',
    '메뉴 & 툴팁': 'Menu & Tooltips',
    '더 보기': 'More',
    '공유': 'Share',
    '내려받기': 'Download',
    '지우기': 'Delete',
    '새 글 12': '12 New',
    '초안': 'Draft',
    '보관됨': 'Archived',
    '실시간': 'Live',
    '경고 배너 & 로더': 'Alert Banner & Loader',
    '연결이 끊겼어요': 'Connection lost',
    '와이파이 설정을 확인해 주세요': 'Check your Wi-Fi settings',
    '동기화하는 중': 'Syncing data',
    '5×5 물결 도트 로더': '5×5 wave dot loader',
    '경로 · 쪽 번호 · 단계': 'Breadcrumbs · Pagination · Steps',
    '집': 'Home',
    '2층': '2F',
    '주문': 'Ordered',
    '배송 중': 'In Transit',
    '도착 완료': 'Delivered',
    '접기 (아코디언)': 'Accordion',
    '외부 라이브러리 의존성이 없나요?': 'Are there any external dependencies?',
    '네. Web은 순수 CSS·Web Components, Android는 Kotlin View만으로 동작합니다.': 'None. Web uses pure CSS and Web Components; Android uses native Kotlin Views.',
    '화면 틀(App Shell)도 제공하나요?': 'Does 2.0 include an App Shell layout?',
    '2.0에서 jm-shell, jm-topbar, jm-side, jm-main, jm-foot, jm-appbar 레이아웃이 추가되었습니다.': 'Yes—version 2.0 adds jm-shell, jm-topbar, jm-side, jm-main, jm-foot, and jm-appbar.',
    '대화 & 자리 표시': 'Chat Bubbles & Skeleton',
    '오늘 우산 챙겨야 해?': 'Do I need an umbrella today?',
    '네, 오후 3시부터 비가 와요.': 'Yes, rain starts around 3:00 PM.',
    '생각하는 중': 'Thinking',
    '스파크라인 데이터 표': 'Sparkline Data Table',
    '기기': 'Device',
    '최근 7일 사용량': 'Last 7 Days',
    '상태': 'Status',
    '전력': 'Power',
    '메인 조명': 'Main Light',
    '켜짐': 'On',
    '대기': 'Idle',
    '다음: 실제 웹 서비스 예시 체험하기': 'Next: Explore Live Example Apps',
    '기록을 지울까요?': 'Delete this record?',
    '지운 기록은 되돌릴 수 없어요. ESC나 바깥을 눌러 닫을 수 있습니다.': 'This action cannot be undone. Press ESC or click outside to close.',
    '정렬 기준': 'Sort By',
    '많이 쓴 순': 'Most used',
    '적용': 'Apply',

    /* examples.html */
    '데스크톱 웹 서비스 4종과 모바일 앱 5종을 모두 실제 JEOM UI 2.0 컴포넌트로 직접 조작해 보세요.': 'Interact with 4 desktop web services and 5 mobile apps powered by live JEOM UI 2.0 components.',
    '웹 서비스 (4종)': 'Web Apps (4)',
    '모바일 앱 (5종)': 'Mobile Apps (5)',
    '데스크톱 브라우저 프레임 · 클릭하여 실제 조작': 'Desktop browser frame · Live interactive',
    '스마트 홈 대시보드': 'Smart Home Dashboard',
    '건강 · 집중 트래커': 'Health & Focus Tracker',
    '도트 뮤직 스튜디오': 'Dot Music Studio',
    'AI 어시스턴트 & 예약': 'AI Assistant & Booking',
    '에너지 요약': 'Energy Overview',
    '기기 제어': 'Device Controls',
    '냉난방 · 환기': 'Climate & Air',
    '보안 상태': 'Security',
    '우리집 에너지 대시보드': 'Home Energy Dashboard',
    '스위치를 켜거나 끄면 실시간 소비 전력이 즉시 계산됩니다': 'Toggle switches to recalculate live power consumption instantly',
    '이번 주': 'This Week',
    '지난달': 'Last Month',
    '실시간 전력': 'Live Power',
    '3대 켜짐': '3 active',
    '예상 월 요금 약 34,200원': 'Est. monthly ~$26',
    '실내 온도': 'Indoor Temp',
    '희망 범위 19° – 23°': 'Target range 19° – 23°',
    '공기질 지수': 'Air Quality',
    '좋음': 'Good',
    '요일별 전력 비교': 'Weekly Power Comparison',
    '막대에 마우스를 올려 상세 kWh 확인': 'Hover bars for detailed kWh breakdown',
    '단위: kWh': 'Unit: kWh',
    '연결 기기 현황': 'Connected Devices',
    '위치': 'Room',
    '최근 7일': 'Last 7d',
    '거실 메인등': 'Living Room Light',
    '공기청정기': 'Air Purifier',
    '서재': 'Study',
    '빠른 기기 제어': 'Quick Controls',
    '42W · 자동 밝기': '42W · Auto brightness',
    '침실 가습기': 'Bedroom Humidifier',
    '28W · 습도 48%': '28W · 48% humidity',
    '11W · 저소음': '11W · Quiet mode',
    '아침 환기 예약': 'Morning Ventilation',
    '매일 반복': 'Repeats daily',
    '청정기 필터 수명 8%': 'Purifier filter at 8%',
    '이번 주 안으로 교체를 권장해요': 'Replacement recommended this week',
    '오늘': 'Today',
    '오늘 활동': 'Activity',
    '집중 기록': 'Focus Log',
    '수면 분석': 'Sleep',
    '목표 뱃지': 'Badges',
    '오늘의 활동 & 집중': 'Activity & Focus Today',
    '2026-12-18 기록 · 걸음 8,214 · 집중 82%': '2026-12-18 · 8,214 steps · 82% focus',
    '연속 12일 달성': '12-Day Streak',
    '일일 집중 목표': 'Daily Focus Goal',
    '슬라이더로 오늘 달성률 시뮬레이션': 'Drag the slider to simulate progress',
    '시간대별 걸음': 'Hourly Steps',
    '18시 선택 · 700걸음': '18:00 · 700 steps',
    '안정시 심박 추이': 'Resting Heart Rate',
    '평균 68 BPM · 안정 범위': 'Avg 68 BPM · Optimal',
    '날짜별 기록 조회': 'History by Date',
    '날짜를 눌러 일일 요약 변경': 'Select a date to view daily stats',
    '12월 18일': 'Dec 18',
    '컨디션 지수': 'Readiness Score',
    '회복 매우 양호': 'Excellent recovery',
    '28일 습관': '28-Day Habit',
    '18일': '18d',
    '셀 클릭으로 체크': 'Click cells to toggle',
    '4곡': '4 Tracks',
    '볼륨 72%': 'Volume 72%',
    '마스터 볼륨': 'Master Volume',
    'EQ 필터 대역': 'EQ Band Filter',
    '출력 & 공간 음향': 'Output & Spatial Audio',
    '출력 채널': 'Output Channels',
    '공간 음향 (Spatial)': 'Spatial Audio',
    '무손실 모니터': 'Lossless Monitor',
    'JEOM 어시스턴트': 'JEOM Assistant',
    '일정 조회 · 공간 예약 · 요약': 'Schedule · Booking · Summary',
    '안녕하세요! 스튜디오 회의실 예약이나 오늘 일정 정리를 도와드릴게요.': 'Hi! I can help you book a studio room or summarize your schedule.',
    '내일 저녁 7시에 2명 회의실 예약 가능해?': 'Is a studio room available tomorrow at 7 PM for 2 guests?',
    '네, 12월 18일 19:00 스튜디오 B가 비어 있어요. 오른쪽 카드에서 바로 확정하실 수 있습니다.': 'Yes, Studio B is open on Dec 18 at 19:00. Confirm it directly in the booking card on the right.',
    '답변을 정리하는 중...': 'Preparing response...',
    '오늘 일정 요약': 'Summarize today',
    '서울 날씨': 'Seoul weather',
    '회의실 장비': 'Room equipment',
    '스튜디오 B 실시간 예약': 'Studio B Live Booking',
    'JEOM UI 2.0 네이티브 폼 컨트롤': 'JEOM UI 2.0 Native Form Controls',
    '일정 선택': 'Date & Time',
    '인원 확인': 'Guests',
    '예약 완료': 'Confirmed',
    '참석 인원': 'Guests',
    '10분 전 알림': 'Remind 10 min before',
    '예약 확정하기': 'Confirm Booking',
    '거실 · 21.5°': 'Living Room · 21.5°',
    '메인등': 'Main Light',
    '청정기': 'Purifier',
    '희망 온도': 'Target Temp',
    '에너지': 'Energy',
    '설정': 'Settings',
    'JEOM PAY 잔액': 'JEOM PAY Balance',
    '숨기기': 'Hide',
    '보이기': 'Show',
    '빠른 송금 인증': 'Quick Transfer PIN',
    '35,000원': '₩35,000',
    '결제': 'Pay',
    '소비': 'Spend',
    '보안': 'Security',
    '한강 야간 런': 'Han River Night Run',
    '대기 중 · 5.42 km': 'Standby · 5.42 km',
    '구간 심박': 'Split Heart Rate',
    '달리기 시작': 'Start Run',
    '운동': 'Workout',
    '기록': 'History',
    '재생': 'Play',
    '녹음': 'Record',
    '목록': 'Queue',
    '발권': 'Booked',
    '체크인': 'Check-in',
    '탑승': 'Boarding',
    '7호차 12A · 모바일 탑승권': 'Car 7 Seat 12A · Mobile Pass',
    '탑승 인원': 'Passengers',
    '모바일 체크인 완료하기': 'Complete Mobile Check-in',
    '승차권': 'Pass',
    '경로': 'Route',
    '알림': 'Alerts',
    '기기 화면 테마': 'Phone Screen Theme',
    'Web & Android 2.0 1:1 대응': '1:1 Web & Android 2.0 Parity',
    '스마트 홈 제어': 'Smart Home Control',
    '방 필터 · 실시간 전력 W 계산 · 희망 온도 범위': 'Room filter · Live wattage · Target temp range',
    '간편결제 · 페이': 'Mobile Pay & PIN',
    '잔액 숨김 · 주간 소비 바 · 4자리 PIN 송금 인증': 'Privacy balance · Weekly spend · 4-digit PIN transfer',
    '런닝 트래커': 'Running Tracker',
    '실시간 운동 타이머 · 페이스 계기판 · 구간 심박': 'Live workout timer · Pace gauge · Split heart rate',
    '포켓 뮤직': 'Pocket Audio',
    '트랙 전환 · 전광판 · 터치 탐색 파형 · 볼륨': 'Track switcher · Marquee · Scrubbing wave · Volume',
    '트립 · 모바일 탑승권': 'Trip Boarding Pass',
    '출발 전광판 · 여정 단계 · 9×9 도트 QR 패스 · 원터치 체크인': 'Departure marquee · Journey steps · 9×9 QR pass · 1-tap check-in',
    '원본 화면 틀 (layout.html) 새 창으로 보기': 'Open Official App Shell (layout.html)',
    '다음: 한글 랩과 134종 아이콘 탐색': 'Next: Hangul Lab & 134 Icons',

    /* lab.html */
    '원하는 한글·숫자 문구를 점으로 찍어 SVG·PNG로 저장하고, 9개 카테고리의 134개 아이콘을 한글이나 영문으로 바로 찾아 복사하세요.': 'Render custom Hangul or Latin dot typography, export crisp SVG/PNG, and search all 134 icons across 9 categories in English or Korean.',
    '한글 도트 스튜디오.': 'Hangul Dot Studio.',
    '문구 입력 (한글 · 영문 · 숫자 · 기호)': 'Text Input (Hangul · Latin · Digits · Symbols)',
    '하늘색 강조 글자 (mark)': 'Accent Highlight (mark)',
    '강조 해제': 'Clear mark',
    '점 간격 (pitch)': 'Dot Pitch (pitch)',
    '꺼진 점 격자 (grid)': 'Unlit Dot Grid (grid)',
    '배경에 dot-off 격자 표시': 'Render background dot-off matrix',
    '톤 (tone)': 'Tone (tone)',
    '기본': 'Default',
    '하늘색': 'Sky Blue',
    '흐리게': 'Dim',
    '코드 복사': 'Copy HTML',
    'PNG 저장': 'Save PNG',
    '134종 9×9 아이콘과 아바타.': '134 9×9 Icons & Avatars.',
    '아이콘을 누르면 오른쪽 인스펙터에 확대됩니다': 'Select an icon to inspect on the right',
    '조건에 맞는 아이콘이 없어요': 'No matching icons found',
    '강조색': 'Accent',
    'HTML 복사': 'Copy HTML',
    'Android 복사': 'Copy Android',
    '도트 아바타 생성기': 'Dot Avatar Generator',
    'FNV-1a 해시 기반 7×7 대칭 얼굴': 'FNV-1a hash deterministic 7×7 symmetric face',
    '랜덤 이름': 'Random Name',
    '하늘색 강조 (accent)': 'Sky blue accent',
    '다음: Web & Android 2.0 빠른 시작': 'Next: Web & Android 2.0 Quick Start',

    /* start.html */
    '키노트에서 크로스플랫폼 보기 (04:35)': 'Watch Cross-Platform in Keynote (04:35)',
    '2.0 라이브 연동': '2.0 Live Sync',
    '하나의 상태, 똑같은 결과': 'One state, identical rendering',
    '슬라이더를 움직이면 순차 점등과 함께 오른쪽 Web·Android 코드 값이 실시간 반영됩니다.': 'Drag the slider to watch sequential illumination update both Web and Android code live.',
    '복사': 'Copy',
    'Web 2.0 빠른 시작 & 원본 데모': 'Web 2.0 Quick Start & Official Demos',
    '기본 데모': 'Core Demo',
    '134 아이콘': '134 Icons',
    '화면 틀': 'App Shell',
    'Android 2.0 빠른 시작': 'Android 2.0 Quick Start',
    'Gradle 설정 복사': 'Copy Gradle Config',
    'README 2.0 보기': 'View README 2.0',
    '나만의 9×9 아이콘 추가하기': 'Add Custom 9×9 Icons',
    'build.py 보기': 'View build.py',
    '기여 안내': 'Contributing',
    '7×11 도트 한글 선택 포함': 'Optional 7×11 Hangul Bitmap',
    '라이선스 · 출처 자세히 보기': 'View Licenses & Notices',
    'JEOM 공식 브랜드 로고 팩 (Concept C)': 'Official JEOM Brand Logo Pack (Concept C)',
    '72% 점 지름 비율과 12시 하늘색 포인트를 적용한 Dot-Aperture 심볼 · 워드마크 · 앱 아이콘 · 파비콘': 'Dot-Aperture symbol, outlined wordmark, squircle app icons, and favicons crafted with the 72% dot ratio and 12 o\'clock sky blue accent',
    '앱 아이콘 (Squircle)': 'App Icon (Squircle)',
    '12-도트 심볼 마크': '12-Dot Symbol Mark',
    '12시 단일 하늘색 · 투명 배경 벡터/PNG': 'Single 12 o\'clock sky blue · Transparent SVG & PNG',
    '워드마크 (Outlined)': 'Wordmark (Outlined)',
    '외부 폰트 불필요 · 2048w 투명 PNG': 'No external font required · 2048w transparent PNG',
    '라이선스, 저작자 및 출처.': 'Licenses, Authorship & Notices.',
    'JEOM UI 코어 · 아이콘 · 문서': 'JEOM UI Core · Icons · Docs',
    '저작권자': 'Copyright',
    '라이선스': 'License',
    '적용 대상': 'Scope',
    '이용 범위': 'Permissions',
    '개인·기업 상업적 사용, 수정, 재배포, 사유 소프트웨어 번들 모두 허용 (저작권·허가 고지 유지 조건)': 'Free for personal & commercial use, modification, redistribution, and proprietary bundling (with license notice)',
    'MIT 전문 보기': 'View MIT Text',
    'LICENSE 파일': 'LICENSE File',
    '도트 한글 비트맵 (Bundled)': 'Hangul Dot Bitmap (Bundled)',
    '원본 글꼴': 'Original Font',
    '원저작자': 'Author',
    '출처': 'Source',
    '해당 파일': 'Files',
    '변환 내용': 'Modification',
    'OFL 1.1 전문 보기': 'View OFL 1.1 Text',
    'GitHub 출처': 'GitHub Source',
    '웹 본문 글꼴 출처 (Not Bundled · Google Fonts)': 'Web Body Font Notices (Not Bundled · Google Fonts)',
    '데모 및 소개 페이지가 Google Fonts에서 불러오는 글꼴입니다. 글꼴 파일은 JEOM UI 저장소에 포함되지 않습니다.': 'Loaded from Google Fonts on demo and showcase pages. Font files are not bundled in the JEOM UI repository.',
    '글꼴': 'Font',
    '저작권자 (Copyright)': 'Copyright Holder',
    '공식 출처': 'Official Source',
    'Google Fonts CDN을 사용하면 방문자의 IP 주소가 Google로 전송됩니다. 실제 상용 서비스에서는 글꼴 파일을 직접 호스팅해 사용하는 것을 권장하며, 함께 배포할 경우 각 글꼴의 저작권 문구와 OFL 전문을 포함해야 합니다.': 'Loading fonts from Google Fonts sends visitor IP addresses to Google. For production services, self-hosting is recommended—include each font\'s copyright notice and full OFL text if bundled.',
    '배포 시 오픈소스 고지 가이드': 'Distribution & Notice Guide',
    'Android 통합 고지 보기': 'View Android Combined Notice',
    '기여 및 출처 관리 원칙': 'Contribution & Attribution Policy',
    'CONTRIBUTING.md 전문': 'CONTRIBUTING.md',
    '상표 고지 (Trademarks)': 'Trademarks',
    '오픈소스 라이선스 전문': 'Open Source License Full Text',
    'Android 통합 고지': 'Android Combined Notice',
    '원본 파일 열기': 'Open Raw File',
    '전문 복사': 'Copy Full Text',
    '닫기': 'Close',
  };

  /* ── Attributes Map (placeholder, aria-label, title, data-toast, data-tip, data-msg, data-prompt, data-room) ── */
  const ATTR_MAP = {
    '언어 선택': 'Language',
    '전체 테마': 'Global Theme',
    'JEOM UI 홈': 'JEOM UI Home',
    '페이지 이동': 'Page navigation',
    '메뉴 열기': 'Open menu',
    '하단 링크': 'Footer links',
    '오프닝 다시 보기': 'Replay opening film',
    '오프닝 영상 일시정지': 'Pause opening film',
    '오프닝 영상 재생': 'Play opening film',
    '키노트 필름 재생': 'Play keynote film',
    '재생 또는 일시정지': 'Play or pause',
    '영상 탐색 바': 'Video scrubber',
    '시어터 모드로 크게 보기': 'Open in Theater Mode',
    '전체 화면': 'Fullscreen',
    '영상 창 닫기': 'Close video dialog',
    '이전 규칙': 'Previous rule',
    '다음 규칙': 'Next rule',
    '기기나 장소 찾기': 'Search devices or rooms',
    '남길 메모를 적어 주세요': 'Write a note...',
    '저장했어요': 'Saved',
    '작업을 시작했어요': 'Task started',
    '링크를 공유했어요': 'Link shared',
    '파일을 내려받았어요': 'File downloaded',
    '항목을 지웠어요': 'Item deleted',
    '기록을 지웠어요': 'Record deleted',
    '정렬을 적용했어요': 'Sort applied',
    '검색': 'Search',
    '지금 새로 고침': 'Refresh now',
    '연결 양호': 'Connection healthy',
    '예: 서울 09:41': 'e.g. HELLO 2026',
    '전체 134종 한글·영문 검색 (예: 구름, AI, sparkle, qr)': 'Search all 134 icons in EN/KO (e.g. cloud, AI, sparkle, qr)',
    '이름 입력': 'Enter a name',
    '메시지를 입력하고 Enter를 누르세요': 'Type a message and press Enter',
    '오늘 일정 요약해줘': 'Summarize today\'s schedule',
    '서울 날씨 어때?': 'What\'s the weather in Seoul?',
    '회의실 장비 알려줘': 'What equipment is in the room?',
    '다음 역은 서울역 · 09:41': 'NEXT STOP SEOUL STN · 09:41',
    '오늘 맑음 18° · 바람 약함': 'CLEAR 18° · LIGHT WIND',
    '거실 · 21.5°': 'Living Room · 21.5°',
    '침실 · 20.0°': 'Bedroom · 20.0°',
    '서재 · 22.0°': 'Study · 22.0°',
    '파형을 눌러 재생 위치 탐색': 'Click waveform to seek',
    '거실 조명': 'Living Room Light',
    '가습기': 'Humidifier',
    '방해 금지': 'Do Not Disturb',
  };

  const WEEK_EN = { '일': 'Sun', '월': 'Mon', '화': 'Tue', '수': 'Wed', '목': 'Thu', '금': 'Fri', '토': 'Sat' };
  const CHART_KEY_EN = { '이번': 'Current', '지난번': 'Previous' };
  const ATTRS_TO_TRANSLATE = ['placeholder', 'aria-label', 'title', 'data-toast', 'data-tip', 'data-msg', 'data-prompt', 'data-room'];

  function normalizeWs(s) {
    return s.replace(/\s+/g, ' ').trim();
  }

  function applyRichHtml(rootEl, lang) {
    rootEl.querySelectorAll('[data-i18n-html]').forEach((el) => {
      const key = el.getAttribute('data-i18n-html');
      if (!origHtmlMap.has(el)) origHtmlMap.set(el, el.innerHTML);
      if (lang === 'en' && HTML_MAP[key]) {
        // Preserve synced slider numbers inside start.html code blocks
        const synced = el.querySelector('[data-sync-val]');
        const curVal = synced ? synced.textContent : null;
        el.innerHTML = HTML_MAP[key];
        if (curVal !== null) {
          el.querySelectorAll('[data-sync-val]').forEach((s) => { s.textContent = curVal; });
        }
      } else {
        const synced = el.querySelector('[data-sync-val]');
        const curVal = synced ? synced.textContent : null;
        el.innerHTML = origHtmlMap.get(el);
        if (curVal !== null) {
          el.querySelectorAll('[data-sync-val]').forEach((s) => { s.textContent = curVal; });
        }
      }
    });
  }

  function applyTextNodes(rootEl, lang) {
    const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        const tag = parent.tagName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'PRE' || tag === 'CODE') return NodeFilter.FILTER_REJECT;
        if (parent.closest('[data-i18n-html]')) return NodeFilter.FILTER_REJECT;
        if (parent.closest('[data-i18n-skip]')) return NodeFilter.FILTER_REJECT;
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    const nodes = [];
    let cur;
    while ((cur = walker.nextNode())) nodes.push(cur);

    nodes.forEach((node) => {
      if (lang === 'en') {
        const raw = origTextMap.has(node) ? origTextMap.get(node) : node.nodeValue;
        const norm = normalizeWs(raw);
        if (TEXT_MAP[norm]) {
          if (!origTextMap.has(node)) origTextMap.set(node, raw);
          const lead = raw.match(/^\s*/)[0];
          const trail = raw.match(/\s*$/)[0];
          node.nodeValue = lead + TEXT_MAP[norm] + trail;
        }
      } else if (origTextMap.has(node)) {
        node.nodeValue = origTextMap.get(node);
      }
    });
  }

  function applyAttributes(rootEl, lang) {
    rootEl.querySelectorAll('*').forEach((el) => {
      ATTRS_TO_TRANSLATE.forEach((attr) => {
        if (!el.hasAttribute(attr)) return;
        let map = origAttrMap.get(el);
        if (!map) { map = {}; origAttrMap.set(el, map); }
        const orig = attr in map ? map[attr] : el.getAttribute(attr);
        if (lang === 'en') {
          const translated = ATTR_MAP[orig] || TEXT_MAP[orig];
          if (translated) {
            if (!(attr in map)) map[attr] = orig;
            el.setAttribute(attr, translated);
          }
        } else if (attr in map) {
          el.setAttribute(attr, map[attr]);
        }
      });
    });
  }

  /* Localize internal labels rendered by official jeom.js (without modifying jeom.js) */
  function localizeJeomWidgets(lang) {
    // 1) jm-chart labels attribute & legend key
    document.querySelectorAll('jm-chart').forEach((ch) => {
      let map = origAttrMap.get(ch);
      if (!map) { map = {}; origAttrMap.set(ch, map); }
      const origLabels = 'labels' in map ? map.labels : ch.getAttribute('labels');
      if (origLabels === '월,화,수,목,금,토,일') {
        if (!('labels' in map)) map.labels = origLabels;
        const target = lang === 'en' ? 'Mon,Tue,Wed,Thu,Fri,Sat,Sun' : origLabels;
        if (ch.getAttribute('labels') !== target) ch.setAttribute('labels', target);
      }
      ch.querySelectorAll('.jm-chart__key span').forEach((sp) => {
        if (!origTextMap.has(sp)) origTextMap.set(sp, sp.textContent);
        const orig = origTextMap.get(sp);
        sp.textContent = lang === 'en' ? (CHART_KEY_EN[orig] || orig) : orig;
      });
    });

    // 2) jm-date weekday spans
    document.querySelectorAll('jm-date .jm-date__grid > span').forEach((sp) => {
      if (!origTextMap.has(sp)) origTextMap.set(sp, sp.textContent);
      const orig = origTextMap.get(sp);
      sp.textContent = lang === 'en' ? (WEEK_EN[orig] || orig) : orig;
    });

    // 3) Marquee & Trip dot banners that have data-en-val
    document.querySelectorAll('[data-en-val]').forEach((el) => {
      let map = origAttrMap.get(el);
      if (!map) { map = {}; origAttrMap.set(el, map); }
      if (!('value' in map)) map.value = el.getAttribute('value') || '';
      const target = lang === 'en' ? el.getAttribute('data-en-val') : map.value;
      if (el.getAttribute('value') !== target) {
        el.setAttribute('value', target);
      }
    });
  }

  function applyPageMeta(lang) {
    const file = (window.location.pathname.split('/').pop() || 'index.html') || 'index.html';
    const meta = PAGE_META[file] || PAGE_META['index.html'];
    if (meta) {
      document.title = lang === 'en' ? meta.enTitle : meta.koTitle;
      const descEl = document.querySelector('meta[name="description"]');
      if (descEl && meta.enDesc) {
        descEl.setAttribute('content', lang === 'en' ? meta.enDesc : meta.koDesc);
      }
    }
  }

  function syncLangSwitch(lang) {
    const seg = document.getElementById('globalLang');
    if (!seg) return;
    seg.querySelectorAll('[role="radio"]').forEach((btn) => {
      const on = btn.value === lang;
      btn.setAttribute('aria-checked', String(on));
      btn.tabIndex = on ? 0 : -1;
    });
  }

  function applyAll(lang) {
    applyPageMeta(lang);
    applyRichHtml(document.body, lang);
    applyTextNodes(document.body, lang);
    applyAttributes(document.body, lang);
    localizeJeomWidgets(lang);
    syncLangSwitch(lang);
  }

  function setLang(next) {
    if (next !== 'ko' && next !== 'en') return;
    currentLang = next;
    document.documentElement.lang = next;
    document.documentElement.dataset.lang = next;
    try { localStorage.setItem(STORAGE_KEY, next); } catch (_) {}
    applyAll(next);
    listeners.forEach((fn) => { try { fn(next); } catch (_) {} });
  }

  function initWidgetObservers() {
    // Keep jm-date weekday headers & jm-chart legend/tooltip localized after month change or hover
    const obs = new MutationObserver(() => {
      if (currentLang !== 'en') return;
      document.querySelectorAll('jm-date .jm-date__grid > span').forEach((sp) => {
        if (WEEK_EN[sp.textContent]) {
          if (!origTextMap.has(sp)) origTextMap.set(sp, sp.textContent);
          sp.textContent = WEEK_EN[sp.textContent];
        }
      });
      document.querySelectorAll('jm-chart .jm-chart__key span').forEach((sp) => {
        if (CHART_KEY_EN[sp.textContent]) {
          if (!origTextMap.has(sp)) origTextMap.set(sp, sp.textContent);
          sp.textContent = CHART_KEY_EN[sp.textContent];
        }
      });
      document.querySelectorAll('jm-chart .jm-chart__tip span').forEach((sp) => {
        if (sp.textContent && sp.textContent.includes('지난번 ')) {
          sp.textContent = sp.textContent.replace('지난번 ', 'Prev ');
        }
      });
    });
    document.querySelectorAll('jm-date, jm-chart').forEach((el) => {
      obs.observe(el, { childList: true, subtree: true, characterData: true });
    });
  }

  function boot() {
    const seg = document.getElementById('globalLang');
    if (seg) {
      seg.addEventListener('change', (e) => {
        if (e.detail && (e.detail.value === 'ko' || e.detail.value === 'en')) {
          setLang(e.detail.value);
        }
      });
    }
    initWidgetObservers();
    syncLangSwitch(currentLang);
    if (currentLang === 'en') {
      applyAll('en');
      // Re-run once after custom elements upgrade/render their initial DOM
      requestAnimationFrame(() => localizeJeomWidgets('en'));
    }
  }

  if (document.body) {
    boot();
  } else {
    document.addEventListener('DOMContentLoaded', boot);
  }

  root.I18N = {
    getLang,
    isEn,
    t,
    setLang,
    onLangChange: (fn) => listeners.add(fn),
    refresh: () => applyAll(currentLang),
  };
})(window);
