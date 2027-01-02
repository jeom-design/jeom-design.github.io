# JEOM for AI 동기화

사이트 루트에서 Node.js 22 이상과 Git으로 실행합니다. 별도 npm 패키지는 필요 없습니다.
두 저장소는 같은 상위 폴더에 둡니다. 다른 경로를 쓴다면 `../jeom-ui`를 바꾸세요.

```sh
node tools/build-ai.mjs ../jeom-ui
node tools/build-ai.mjs ../jeom-ui --check
node --test tools/ai.test.cjs
```

- 소스는 [jeom-ui](https://github.com/jeom-design/jeom-ui)의 깨끗한 체크아웃입니다. 생성물에는 커밋 해시가 기록됩니다.
- `spec.mjs`는 Web CSS와 JS, Android 리소스와 Kotlin, 아이콘 원본을 읽고 양쪽의 일치 여부를 검사합니다. 컴포넌트 설명과 예제는 `spec-data.mjs`에서 관리합니다. 새 태그나 Android 뷰를 추가했다면 해당 파일에도 예제를 추가하세요.
- `scripts/ai-core.js`는 브라우저와 전체 명세의 공통 생성기입니다. `kit.mjs`는 다운로드할 프로젝트 지침과 오프라인 스킬 ZIP을 만듭니다. 루트의 AGENTS.md, CLAUDE.md, SKILL.md, jeom-ui.mdc는 배포용 생성물입니다.
- 생성 대상은 `scripts/ai-data.js`, `scripts/icon-groups.js`, `llms*.txt`, `components.json`, `design-tokens.json`, 위 지침 파일과 `jeom-ui-skill.zip`, `assets/jeom-ui/`의 웹 배포본 및 라이선스입니다. `--check`는 파일을 쓰지 않고 차이가 있으면 실패합니다.
- 사운드를 변경하면 웹의 OGG와 WAV를 함께 갱신합니다. 효과음과 알림은 Android 모듈의 OGG도 갱신합니다. 벨소리와 알람은 `web/sound/ogg/`에서 필요한 파일을 골라 앱의 `res/raw/`에 복사합니다.

GitHub Actions의 **Sync JEOM for AI**는 매일 한국 시각 03시 27분에 실행하도록 예약되어 있습니다. 생성기 변경 시에도 실행되며, 수동 실행은 Actions에서 main 브랜치의 Run workflow를 선택합니다. 검증이 성공하고 변경된 생성물이 있을 때만 main에 커밋한 뒤 GitHub Pages 빌드를 요청합니다. 명세가 맞지 않아 실패했다면 Actions 로그에 표시된 소스와 예제를 비교하고 수정한 후 다시 실행하세요.
