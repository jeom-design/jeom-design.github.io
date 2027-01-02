import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { zipFolder } from './zip.mjs';

const repo = 'https://github.com/jeom-design/jeom-ui';
const skillDescription = 'Build or review JEOM UI dot-matrix screens for Web or Android XML Views. Use for JEOM design tokens, widgets, Hangul dot displays and icon integration when the project uses JEOM or the user requests it.';

function guide({ spec, base, revision }, offline = false) {
  const { dark, light, spacing, radius, dotRatio, pitch } = spec.tokens;
  const colorRow = key => `| \`--jm-${key}\` | ${dark[key]} | ${light[key]} |`;
  const source = repo + '/tree/' + revision;
  const web = offline ? 'assets/web/' : source + '/web';
  const android = offline ? 'assets/android/jeom-ui/' : source + '/android/jeom-ui';
  return `# JEOM UI ${spec.version}

Use these rules for JEOM UI work. Preserve existing behavior and project conventions. Match the user's language. 기존 프로젝트에서는 요청한 화면부터 적용하고 원래 동작과 접근성을 유지하세요.

## Choose the system / 적용 범위

- Prefer the project's installed JEOM version. Check its API before changing code. For a new integration use [this revision](${source}) and the platform files below.
- For a design-only task, describe layout, spacing, typography, component states and interactions using the tokens below. Skip installation.
- ${offline ? 'Look up the component ID in [the local specification](references/jeom-ui.json). Check the platform entry for examples, attributes and availability. For broader context choose [한국어](references/ko.txt) or [English](references/en.txt).' : `Look up supported names, examples and attributes in [the component catalog](${base}components.json) or [full guide](${base}llms-full.txt).`} Where an API is unavailable, use an accessible platform control with the same tokens.

## Visual rules / 디자인 규칙

| CSS token | Dark | Light |
|---|---|---|
${['bg', 'surface', 'text', 'control', 'dot-off', 'accent', 'accent-text'].map(colorRow).join('\n')}

- Use the ${spacing.join(', ')} px spacing scale. Round cards to ${radius.card}, fields to ${radius.field} and pills to ${radius.pill} on the web. Use JEOM styles for Android dimensions.
- Use dot pitches of ${pitch.join(', ')} with a standard diameter of pitch × ${dotRatio}. Let JEOM size small icons.
- Use one sky-blue focus per card. Keep inactive control marks visible with \`control\`. Use \`dot-off\` for the chart grid. Pair color with a label or shape.
- Reserve dot text for short labels, times and numbers. Use ordinary type for body copy. 도트 한글은 짧은 표시에만 사용하고 긴 설명은 일반 글꼴로 작성하세요.

## Web

Copy [the web files](${web}) to a served directory. Adapt these relative URLs to the project. Load the core once, then the optional Hangul data if dot text includes Korean.

\`\`\`html
<!doctype html>
<html lang="ko" data-theme="auto">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>오늘의 걸음</title>
  <link rel="stylesheet" href="./web/jeom.css">
</head>
<body class="jm">
  <main class="jm-card">
    <h1>오늘의 걸음</h1>
    <jm-text value="8214" pitch="6" grid aria-label="8,214걸음"></jm-text>
  </main>
  <script src="./web/jeom.js"></script>
</body>
</html>
\`\`\`

Use \`data-theme="dark"\`, \`"light"\` or \`"auto"\` on the document root. The optional script is \`jeom-hangul.js\`. Keep the MIT notice, the Hangul OFL notice when applicable, and make \`web/licenses.txt\` accessible.

For optional sound feedback, load \`jeom-sound.js\` after \`jeom.js\` and keep \`sound/ogg/\` and \`sound/wav/\` beside it. Offer a labelled \`<jm-switch data-jm-sound-toggle aria-label="Sound"></jm-switch>\`. Keep sound off by default. Start a loop only when requested and stop it on exit. Use the JEOM brand mark only to identify JEOM UI.

## Android · Kotlin / XML Views

Copy [the Android library module](${android}) into the app project's root as \`jeom-ui/\`. Check the host project's Android Gradle Plugin and Kotlin versions against the module. Connect it in both Kotlin DSL files.

\`\`\`kotlin
// settings.gradle.kts
include(":jeom-ui")

// app/build.gradle.kts
dependencies {
    implementation(project(":jeom-ui"))
}
\`\`\`

\`\`\`xml
<com.jeom.ui.DotTextView
    xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:layout_width="wrap_content"
    android:layout_height="wrap_content"
    android:text="8214"
    app:jmGrid="true" />
\`\`\`

Use Android day/night resources and keep the bundled notices available through \`com.jeom.ui.R.raw.jeom_licenses\`. Confirm the release build retains them. 한글 비트맵을 포함하면 MIT와 SIL OFL 1.1 고지를 함께 유지하세요.

Keep sound opt-in through \`DotSound.setEnabled(context, enabled)\`. The library includes effects and notifications. For optional ringtones and alarms, copy selected \`jeom_ring_*.ogg\` and \`jeom_alarm_*.ogg\` files from [web/sound/ogg/](${offline ? 'assets/web/sound/ogg/' : source + '/web/sound/ogg'}) to the app’s \`res/raw/\` folder. Check [the sound guide](${offline ? 'assets/sound/README.md' : repo + '/blob/' + revision + '/sound/README.md'}) for setup.

## Verify / 확인

Test the changed states in both themes and at narrow widths. Check labels, focus order, keyboard or TalkBack behavior, error messages and reduced motion. For Android, build the affected module. Report any unverified results.

[JEOM for AI](${base}ai.html) · [시작하기 / Setup](${base}start.html) · [Design tokens](${base}design-tokens.json) · [${revision.slice(0, 8)}](${source})
`;
}

// Only package the distributable runtime files. Exclude build products, IDE
// settings, local configuration and any untracked folders at the project root.
function addRuntime(files, uiDir) {
  function include(relative) {
    const data = readFileSync(join(uiDir, relative));
    const path = 'assets/' + relative;
    if (/\.(bin|ogg|wav)$/.test(relative)) return files.set(path, data);
    let text = data.toString('utf8').replace(/\r\n/g, '\n');
    // Keep the license link usable when reading the brand guide offline.
    if (relative === 'brand/README.md') {
      text = text.replace('[README의 라이선스](../README.md#라이선스)', '[라이선스 전문](../web/licenses.txt)');
    }
    files.set(path, text);
  }
  for (const name of ['LICENSE', 'LICENSES/OFL-1.1-Galmuri.txt', 'THIRD_PARTY_NOTICES.md',
      'web/jeom.css', 'web/jeom.js', 'web/jeom-hangul.js', 'web/jeom-sound.js', 'web/licenses.txt',
      'brand/README.md','LICENSES/Apache-2.0-Gradle.txt','sound/README.md',
      'android/jeom-ui/build.gradle.kts']) include(name);

  function walk(folder) {
    for (const entry of readdirSync(join(uiDir, folder), { withFileTypes: true })) {
      const relative = folder + '/' + entry.name;
      if (entry.isDirectory() && !entry.name.startsWith('.')) walk(relative);
      if (entry.isFile() && /(?:\.kt|\.xml|\/jeom_licenses\.txt|\/jeom_hangul\.bin|\/jeom_[a-z0-9_]+\.(?:wav|ogg))$/.test(relative)) include(relative);
    }
  }
  walk('android/jeom-ui/src/main');
  walk('web/sound');
}

export function buildKit(options) {
  const { spec, revision, fullEn, fullKo } = options;
  const body = guide(options);
  const metadata = `---\nname: jeom-ui\ndescription: ${skillDescription}\n---\n\n`;
  const cursor = `---\ndescription: ${skillDescription}\nalwaysApply: false\n---\n\n`;
  const skill = new Map([
    ['SKILL.md', metadata + guide(options, true)],
    ['references/jeom-ui.json', JSON.stringify({ ...spec, revision }, null, 2) + '\n'],
    ['references/en.txt', fullEn],
    ['references/ko.txt', fullKo],
  ]);
  addRuntime(skill, options.uiDir);
  return new Map([
    ['AGENTS.md', body],
    ['CLAUDE.md', body],
    ['SKILL.md', metadata + body],
    ['jeom-ui.mdc', cursor + body],
    ['jeom-ui-skill.zip', zipFolder('jeom-ui', skill)],
  ]);
}
