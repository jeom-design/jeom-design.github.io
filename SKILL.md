---
name: jeom-ui
description: Build or review JEOM UI dot-matrix screens for Web or Android XML Views. Use for JEOM design tokens, widgets, Hangul dot displays and icon integration when the project uses JEOM or the user requests it.
---

# JEOM UI 3.0.0

Use these rules for JEOM UI work. Preserve existing behavior and project conventions. Match the user's language. 기존 프로젝트에서는 요청한 화면부터 적용하고 원래 동작과 접근성을 유지하세요.

## Choose the system / 적용 범위

- Prefer the project's installed JEOM version. Check its API before changing code. For a new integration use [this revision](https://github.com/jeom-design/jeom-ui/tree/9e5f6f77ddb4a063301a7c909a33c921fa12e6dc) and the platform files below.
- For a design-only task, describe layout, spacing, typography, component states and interactions using the tokens below. Skip installation.
- Look up supported names, examples and attributes in [the component catalog](https://jeom-design.github.io/components.json) or [full guide](https://jeom-design.github.io/llms-full.txt). Where an API is unavailable, use an accessible platform control with the same tokens.

## Visual rules / 디자인 규칙

| CSS token | Dark | Light |
|---|---|---|
| `--jm-bg` | #0A0A0B | #F1F1F3 |
| `--jm-surface` | #161618 | #FFFFFF |
| `--jm-text` | #F5F5F5 | #0A0A0B |
| `--jm-control` | #6E6E75 | #88888F |
| `--jm-dot-off` | #2A2A2E | #DEDEE2 |
| `--jm-accent` | #7EC8F8 | #2C94DC |
| `--jm-accent-text` | #7EC8F8 | #0F6CAB |

- Use the 4, 8, 12, 16, 24, 32, 48 px spacing scale. Round cards to 24px, fields to 14px and pills to 999px on the web. Use JEOM styles for Android dimensions.
- Use dot pitches of 3, 4, 6, 8, 10 with a standard diameter of pitch × 0.72. Let JEOM size small icons.
- Use one sky-blue focus per card. Keep inactive control marks visible with `control`. Use `dot-off` for the chart grid. Pair color with a label or shape.
- Reserve dot text for short labels, times and numbers. Use ordinary type for body copy. 도트 한글은 짧은 표시에만 사용하고 긴 설명은 일반 글꼴로 작성하세요.

## Web

Copy [the web files](https://github.com/jeom-design/jeom-ui/tree/9e5f6f77ddb4a063301a7c909a33c921fa12e6dc/web) to a served directory. Adapt these relative URLs to the project. Load the core once, then the optional Hangul data if dot text includes Korean.

```html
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
```

Use `data-theme="dark"`, `"light"` or `"auto"` on the document root. The optional script is `jeom-hangul.js`. Keep the MIT notice, the Hangul OFL notice when applicable, and make `web/licenses.txt` accessible.

For optional sound feedback, load `jeom-sound.js` after `jeom.js` and keep `sound/ogg/` and `sound/wav/` beside it. Offer a labelled `<jm-switch data-jm-sound-toggle aria-label="Sound"></jm-switch>`. Keep sound off by default. Start a loop only when requested and stop it on exit. Use the JEOM brand mark only to identify JEOM UI.

## Android · Kotlin / XML Views

Copy [the Android library module](https://github.com/jeom-design/jeom-ui/tree/9e5f6f77ddb4a063301a7c909a33c921fa12e6dc/android/jeom-ui) into the app project's root as `jeom-ui/`. Check the host project's Android Gradle Plugin and Kotlin versions against the module. Connect it in both Kotlin DSL files.

```kotlin
// settings.gradle.kts
include(":jeom-ui")

// app/build.gradle.kts
dependencies {
    implementation(project(":jeom-ui"))
}
```

```xml
<com.jeom.ui.DotTextView
    xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:layout_width="wrap_content"
    android:layout_height="wrap_content"
    android:text="8214"
    app:jmGrid="true" />
```

Use Android day/night resources and keep the bundled notices available through `com.jeom.ui.R.raw.jeom_licenses`. Confirm the release build retains them. 한글 비트맵을 포함하면 MIT와 SIL OFL 1.1 고지를 함께 유지하세요.

Keep sound opt-in through `DotSound.setEnabled(context, enabled)`. The library includes effects and notifications. For optional ringtones and alarms, copy selected `jeom_ring_*.ogg` and `jeom_alarm_*.ogg` files from [web/sound/ogg/](https://github.com/jeom-design/jeom-ui/tree/9e5f6f77ddb4a063301a7c909a33c921fa12e6dc/web/sound/ogg) to the app’s `res/raw/` folder. Check [the sound guide](https://github.com/jeom-design/jeom-ui/blob/9e5f6f77ddb4a063301a7c909a33c921fa12e6dc/sound/README.md) for setup.

## Verify / 확인

Test the changed states in both themes and at narrow widths. Check labels, focus order, keyboard or TalkBack behavior, error messages and reduced motion. For Android, build the affected module. Report any unverified results.

[JEOM for AI](https://jeom-design.github.io/ai.html) · [시작하기 / Setup](https://jeom-design.github.io/start.html) · [Design tokens](https://jeom-design.github.io/design-tokens.json) · [9e5f6f77](https://github.com/jeom-design/jeom-ui/tree/9e5f6f77ddb4a063301a7c909a33c921fa12e6dc)
