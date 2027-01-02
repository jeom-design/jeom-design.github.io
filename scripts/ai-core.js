/* JEOM for AI | shared by the static documentation builder and browser. */
(function (root, create) {
  'use strict';
  if (typeof module !== 'undefined' && module.exports) module.exports = create;
  else root.JeomAI = create(root.JEOM_SPEC);
})(globalThis, function createAI(spec) {
  'use strict';
  const { version, revision, tokens, components, icons, sounds, base } = spec;
  const source = 'https://github.com/jeom-design/jeom-ui/tree/' + revision;
  const choose = lang => (ko, en) => lang === 'en' ? en : ko;
  const percent = ratio => Math.round(100 * ratio) + '%';
  const themeNames = { dark: 'Dark', light: 'Light', auto: 'Auto' };

  function rules(lang, theme, detailed) {
    const t = choose(lang);
    const palette = name => Object.entries(tokens[name])
      .filter(([key]) => detailed || ['bg', 'surface', 'text', 'text-2', 'accent', 'accent-text', 'control', 'dot-off'].includes(key))
      .map(([key, value]) => key + '=' + value).join(' · ');
    const r = tokens.radius;
    return [
      '## ' + t('디자인 규칙', 'Design rules') + ' · ' + themeNames[theme],
      ...(theme === 'auto' ? [t('시스템 테마가 바뀌면 두 팔레트를 전환하세요.', 'Switch palettes with the system appearance.')] : []),
      ...(theme === 'light' ? [] : ['Dark  / ' + palette('dark')]),
      ...(theme === 'dark' ? [] : ['Light / ' + palette('light')]),
      t('간격', 'Spacing') + ' ' + tokens.spacing.join(' / ') + ' · ' +
        t('모서리', 'Radii') + ' card ' + r.card + ', input ' + r.field + ', button ' + r.pill + '.',
      t('점 지름은 피치의 ', 'Dot diameter is ') + percent(tokens.dotRatio) +
        t('입니다. 꺼진 점은 dot-off, 조작 요소의 비활성 트랙은 control을 씁니다.', ' of pitch. Use dot-off for unlit data points and control for inactive tracks.'),
      t('카드당 한 곳에만 하늘색을 씁니다. 본문은 Geist, Noto Sans KR, 시스템 글꼴 순으로, 도트는 숫자와 짧은 단어에 씁니다.',
        'Use one sky-blue focus per card. Prefer Geist, Noto Sans KR and system fonts for body copy. Reserve dot type for short labels and numbers.'),
      t('점선·체크·문구로 상태를 구분하고 읽을 수 있는 레이블, 키보드 포커스, 동작 줄이기를 지원하세요.',
        'Pair color with shape or text. Provide accessible names, visible keyboard focus and reduced motion.'),
      ...(detailed ? [t('피치 단계', 'Pitch steps') + ' ' + tokens.pitch.join(' / ') + '. ' +
        t('피치가 '+tokens.smallIconThreshold+' 미만인 일반 아이콘의 점 지름 비율은 ', 'For regular icons below pitch '+tokens.smallIconThreshold+' use ') +
        percent(tokens.smallIconRatio) + t(', 채움형은 ', ', or ') + percent(tokens.solidIconRatio) +
        t('입니다. 아이콘은 제공된 렌더러를 사용하세요.', ' for solid icons. Use the shipped icon renderer.')] : [])
    ].join('\n');
  }

  function setup(platform, lang, theme) {
    const t = choose(lang);
    if (platform === 'design') return t(
      '코드 없이 화면 구조, 크기와 간격, 타이포그래피, 구성 요소별 상태와 반응형 동작을 디자인 명세로 작성하세요.',
      'Deliver a design specification with hierarchy, dimensions, spacing, typography, interaction states and responsive layouts. Omit code.');
    if (platform === 'android') return [
      '## Android · Kotlin + XML Views',
      source + '/android/jeom-ui',
      t('모듈을 프로젝트에 복사하세요. API 24+, compileSdk 35, JVM 17. Android 단위는 dp, 텍스트는 sp입니다.',
        'Copy the module into the project. API 24+, compileSdk 35, JVM 17. Use dp for geometry and sp for text.'),
      'settings.gradle.kts → include(":jeom-ui")',
      'app/build.gradle.kts → dependencies { implementation(project(":jeom-ui")) }',
      t('효과음은 사용자가 켤 때만 DotSound.setEnabled(context, true)로 활성화하세요. 벨소리·알람은 web/sound/ogg/에서 필요한 OGG 파일만 앱의 res/raw/로 복사하세요.',
        'Enable feedback with DotSound.setEnabled(context, true) only on user request. Copy selected ringtone or alarm files from web/sound/ogg/ to the app’s res/raw/ directory.'),
      t('레이아웃 루트에 두 네임스페이스를 선언하세요.', 'Declare both namespaces on the layout root.'),
      'xmlns:android="http://schemas.android.com/apk/res/android"',
      'xmlns:app="http://schemas.android.com/apk/res-auto"',
      t('리소스는 @color/jm_bg 형식입니다. 테마는 호스트 앱의 ', 'Use resources like @color/jm_bg. Set the host app to ') +
        ({auto:'DayNight / follow system', dark:'night', light:'day'})[theme] + t(' 설정을 따릅니다.', '.')
    ].join('\n');
    const web = base + 'assets/jeom-ui/web/';
    return [
      '## Web · HTML / CSS / JS',
      t('프로토타입은 다음 순서로 로드하세요. 배포 시에는 동일 버전의 web 폴더를 로컬에 두고 경로를 바꾸세요.',
        'Load these assets in order for a prototype. For production, vendor the same version of web/ and use local paths.'),
      '<!doctype html>',
      '<html lang="' + lang + '" data-theme="' + theme + '">',
      '<head><meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<title>JEOM UI</title>',
      '<link rel="stylesheet" href="' + web + 'jeom.css">',
      '</head><body class="jm">',
      '<main><!-- ' + t('여기에 화면을 구성하세요.', 'Build the screen here.') + ' --></main>',
      '<script src="' + web + 'jeom.js"></script>',
      '<script src="' + web + 'jeom-hangul.js"></script>',
      '</body></html>',
      t('색은 var(--jm-bg)처럼 사용하세요. 한글 도트가 없으면 마지막 스크립트를 생략하세요.',
        'Use CSS variables like var(--jm-bg). Omit the last script when no Hangul dot text is needed.'),
      t('사운드가 필요하면 jeom.js 다음에 아래 스크립트를 넣고 sound/ 폴더를 함께 배포하세요. 기본은 꺼짐입니다. 접근 가능한 이름을 붙인 jm-switch에 data-jm-sound-toggle을 설정하세요.',
        'For optional sound, load this script after jeom.js and keep the sound/ directory beside it. Leave feedback off by default and use a labelled jm-switch with data-jm-sound-toggle.'),
      '<script src="' + web + 'jeom-sound.js"></script>'
    ].join('\n');
  }

  function entry(c, platform, lang) {
    const t = choose(lang);
    const lines = ['### ' + c.id + ' · ' + t(c.ko,c.en), t(c.usageKo,c.usageEn)];
    if (platform !== 'design') {
      for (const key of ['web','android']) {
        if (platform !== 'both' && platform !== key) continue;
        const api = c[key];
        if (!api) continue;
        lines.push((key === 'web' ? 'Web' : 'Android') + ' · ' + (api.name || c.id) +
          (api.attrs.length ? ' (' + api.attrs.join(', ') + ')' : ''));
        for (const field of ['props','events','methods','modifiers']) {
          if (api[field]?.length) lines.push(field + ' → ' + api[field].join(', '));
        }
        lines.push(api.example);
      }
    }
    return lines.join('\n');
  }

  function reference(platform, lang) {
    const t = choose(lang);
    return ['## ' + t('컴포넌트와 사용 예시', 'Components and examples'),
      ...components.filter(c => ['both','design'].includes(platform) || c[platform]).map(c => entry(c, platform, lang)),
      '## ' + t('아이콘', 'Icons') + ' · ' + icons.length + '\n' + icons.join(', '),
      '## ' + t('사운드', 'Sounds') + ' · ' + sounds.length + '\n' + sounds.join(', ') + '\n' +
        t('반복 재생은 명시적 동작으로만 시작하고 종료 시 중지하세요. 소리 없이도 상태를 알 수 있어야 합니다.',
          'Start loops only on explicit interaction and stop them on exit. Communicate every state without relying on sound.')
    ].join('\n\n');
  }

  function prompt({platform='web',lang='ko',theme='auto',mode='quick',project='new',task='',component}={}) {
    const t = choose(lang);
    const full = mode === 'full';
    const item = component && components.find(c=>c.id===component);
    if (component && (!item || (platform !== 'design' && !item[platform]))) throw new Error('Unsupported JEOM component ' + component);
    const design = platform === 'design';
    const target = design ? 'Design Only' : platform === 'web' ? 'Web' : 'Android';
    const request = task.trim();
    const goal = design ? (project === 'existing'
      ? t('기존 화면의 정보 구조와 동작을 유지하세요.', 'Keep the existing information architecture and interactions.')
      : t('새 화면의 레이아웃부터 제안하세요.', 'Propose the layout for a new screen.')) : project === 'existing'
      ? t('기존 프로젝트의 구조, 동작, 데이터와 라우팅을 유지하고 요청한 화면만 수정하세요.',
          'Preserve the existing architecture, behavior, data and routing. Change only the requested screens.')
      : t('새 프로젝트에 필요한 최소한의 구조부터 만드세요.', 'Start a new project with a minimal structure.');
    const sections = [
      '# JEOM UI ' + version + ' · ' + target,
      request ? t('요청\n','Task\n') + request : (item ? t('다음 구성 요소를 적용하세요. ','Apply this component. ') + item.id :
        t('아래 규칙을 이어지는 요청에 적용하세요. 아직 화면을 지정하지 않았다면 무엇을 만들지 먼저 질문하세요.',
          'Use the rules below for the accompanying task. If no screen is specified, ask what to build first.')),
      goal + ' ' + (design ? setup(platform,lang,theme) : t(
        '공식 JEOM UI 구성 요소를 먼저 사용하세요. 없는 API를 만들지 마세요. 소스에 접근할 수 없으면 필요한 파일을 요청하세요.',
        'Prefer official JEOM UI components. Do not invent APIs. If the source is unavailable, ask for the needed files.')),
      rules(lang,theme,full)
    ];
    if (!design) sections.push(setup(platform,lang,theme));
    if (item) sections.push(entry(item,platform,lang));
    else if (full) sections.push(reference(platform,lang));
    else if (!design) {
      const example = components.find(c=>c.id==='jm-ring');
      sections.push(entry(example,platform,lang));
    }
    if(mode==='agent') {
      sections.push('## Agent Setup\n'+(design ? t(
        '현재 프로젝트 지침과 아래 참조 경로를 디자인 검토에만 활용하세요.',
        'Use the existing project instructions and the following references for design review only.') : t(
        '저장소에서 기존 지침과 빌드 명령을 확인하세요. 사용 중인 도구에 맞는 지침만 병합하고 기존 설정은 유지하세요.',
        'Inspect the repository instructions and build commands. Merge only the rules for the active tool, preserving existing settings.')),
        'Codex → '+base+'AGENTS.md\nClaude Code → '+base+'CLAUDE.md\nCursor → '+base+'jeom-ui.mdc\nSkill → '+base+'jeom-ui-skill.zip',
        design ? t('도구별 참조 경로','Tool reference paths') : t('설치가 필요한 경우에만 ZIP의 jeom-ui 폴더를 해당 경로에 풀거나 Cursor 규칙을 저장하세요.',
          'Only if installation is needed, extract the jeom-ui folder from the ZIP or save the Cursor rule at the relevant project path.'),
        'Codex · .agents/skills/jeom-ui/SKILL.md → $jeom-ui\nClaude Code · .claude/skills/jeom-ui/SKILL.md → /jeom-ui\nCursor · .cursor/rules/jeom-ui.mdc → @jeom-ui',
        design ? t('디자인 명세만 작성하고 프로젝트 파일은 변경하지 마세요.','Return only the design specification. Leave project files untouched.')
          : t('프로젝트에 맞춰 검증하고 변경 파일, 테스트 결과와 미확인 항목을 알려 주세요.',
              'Run the relevant project checks and report changed files, test results and remaining gaps.'));
    }
    sections.push(t('코드는 MIT, Galmuri11 Condensed 기반 한글 데이터는 SIL OFL 1.1입니다. 배포물에 해당 저작권과 라이선스 전문을 포함하세요.',
      'Code is MIT. Hangul data derived from Galmuri11 Condensed is SIL OFL 1.1. Preserve the relevant copyright and license texts in distributions.'),
      'JEOM UI · '+source+'\n'+base+'llms.txt\n'+base+'components.json');
    return sections.join('\n\n');
  }

  function fullText(lang) {
    return ['# JEOM UI '+version+' · Web + Android',source,rules(lang,'auto',true),
      setup('web',lang,'auto'),setup('android',lang,'auto'),reference('both',lang),
      '## Licenses\nMIT · '+base+'assets/jeom-ui/mit.txt\nGalmuri11 Condensed · SIL OFL 1.1 · '+base+'assets/jeom-ui/OFL-1.1-Galmuri.txt',
      base+'assets/jeom-ui/web/licenses.txt'].join('\n\n')+'\n';
  }

  async function copy(text, button) {
    const t = choose(window.I18N.getLang());
    let done = false;
    try { await navigator.clipboard.writeText(text); done = true; } catch (_) {
      const box = document.createElement('textarea');
      box.value = text;
      box.style.cssText = 'position:fixed;inset:0 auto auto 0;opacity:0;font-size:16px';
      const parent = document.querySelector('dialog[open]') || document.body;
      const focus = document.activeElement;
      parent.append(box);
      box.select();
      try { done = document.execCommand('copy'); } catch (_) { /* Manual selection below */ }
      box.remove();
      focus?.focus({preventScroll:true});
    }
    if (done) {
      if(button) {
        button.classList.add('ai-copied');
        clearTimeout(button._jeomTimeout);
        button._jeomTimeout=setTimeout(()=>button.classList.remove('ai-copied'),1500);
      }
      Jeom.toast(t('복사했어요','Copied to clipboard'), {icon:'check'});
    } else {
      const dialog=document.createElement('dialog');
      dialog.className='jm-dialog ai-manual';
      const msg=document.createElement('p');
      msg.textContent=t('자동 복사를 사용할 수 없어요. 선택된 내용을 직접 복사하세요.','Clipboard unavailable. Copy the selected text manually.');
      const field=document.createElement('textarea');
      field.value=text;
      field.readOnly=true;
      field.className='jm-input';
      field.setAttribute('aria-label',t('복사할 내용','Copy text'));
      const close=document.createElement('button');
      close.type='button';
      close.className='jm-btn';
      close.textContent=t('닫기','Close');
      close.onclick=()=>dialog.close();
      dialog.onclose=()=>dialog.remove();
      dialog.append(msg,field,close);
      document.body.append(dialog);
      dialog.showModal();
      field.select();
    }
    return done;
  }

  return {spec, prompt, copy, fullText};
});
