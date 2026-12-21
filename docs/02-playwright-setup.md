# Playwright 설치 가이드

Node.js 기반 Playwright Test 설치와 실행 방법입니다.
2026-12-10 기준 공식 문서 내용으로 작성했습니다.

- 출처
  - https://playwright.dev/docs/intro
  - https://playwright.dev/docs/running-tests
  - https://playwright.dev/docs/codegen-intro

## 준비 환경

| 항목 | 요구 사항 |
|---|---|
| Node.js | 22.x, 24.x, 26.x 최신 버전 |
| Windows | Windows 11 이상, Windows Server 2019 이상, WSL |
| macOS | macOS 14 (Sonoma) 이상 |
| Linux | Debian 12, 13, Ubuntu 22.04, 24.04, 26.04 (x86-64, arm64) |

- Node.js 버전 확인

```bash
node -v
```

## 설치

### 1. 프로젝트 폴더에서 설치 명령 실행

```bash
npm init playwright@latest
```

- 새 프로젝트를 만들거나 기존 프로젝트에 Playwright를 추가
- yarn: `yarn create playwright`
- pnpm: `pnpm create playwright`

### 2. 설치 중 질문 답변

| 질문 | 기본값 | 이 저장소에서 고를 값 |
|---|---|---|
| TypeScript 또는 JavaScript | TypeScript | TypeScript |
| 테스트 폴더 이름 | `tests` (이미 있으면 `e2e`) | `e2e` |
| GitHub Actions 워크플로 추가 | 기본값 안내 없음 | 예 (Section 04에서 사용) |
| Playwright 브라우저 설치 | 예 | 예 |

- 나중에 다시 실행해도 기존 테스트는 덮어쓰지 않음

### 3. 생성되는 파일

```
playwright.config.ts      테스트 설정
package.json
package-lock.json         (yarn.lock, pnpm-lock.yaml)
e2e/example.spec.ts       예제 테스트
.github/workflows/        GitHub Actions 워크플로 (추가를 골랐을 때)
```

- 브라우저 실행 파일도 함께 내려받음

### 4. 설치 확인

```bash
npx playwright --version
npx playwright test
```

## 실행 명령

| 목적 | 명령 |
|---|---|
| 전체 테스트 실행 (화면 없이) | `npx playwright test` |
| 브라우저 화면을 띄워 실행 | `npx playwright test --headed` |
| 파일 하나만 실행 | `npx playwright test e2e/reservation.spec.ts` |
| 테스트 이름으로 실행 | `npx playwright test -g "예약 취소"` |
| 브라우저 하나만 실행 | `npx playwright test --project=chromium` |
| UI 모드 | `npx playwright test --ui` |
| 디버그 (Inspector) | `npx playwright test --debug` |
| HTML 리포트 보기 | `npx playwright show-report` |

## 업데이트

```bash
npm install -D @playwright/test@latest
npx playwright install --with-deps
```

- `--with-deps`는 브라우저와 함께 운영체제 의존 패키지도 설치

## 코드 생성기 (Codegen)

```bash
npx playwright codegen http://localhost:8095
```

- 브라우저에서 직접 누른 동작을 테스트 코드로 기록
- 주소는 생략 가능, 열린 브라우저에서 직접 입력 가능
- 생성된 코드는 그대로 쓰지 않고 Locator와 Assertion을 다듬어 사용
  - 다듬는 기준은 [04-development-workflow.md](04-development-workflow.md)의 테스트 작성 규칙

## 회의실 예약 서비스에 연결

- Playwright는 저장소 맨 위에 설치하고, 테스트는 `e2e/` 폴더에 둠
- 실제 설정: [../playwright.config.ts](../playwright.config.ts)

| 설정 | 값 | 이유 |
|---|---|---|
| `webServer` | 테스트 전용 서버를 8097 포트로 실행 | 실행마다 빈 DB, 개발용 8095 서버와 겹치지 않음 |
| `--app.now` | `2026-12-10T09:00:00` | 이용 전 상태를 매번 같게 재현 |
| `--app.test-clock` | `true` | 요청 헤더 `X-Test-Now` 로 그 요청의 시각을 바꿔 이용 중, 이용 완료 화면을 만듦 |
| `projects` | `setup` 다음에 `chromium` | 한 번 로그인한 상태(`playwright/.auth/kim.json`)를 모든 테스트가 재사용 |
| `trace` | `on-first-retry` | 재시도할 때 단계별 기록을 남김 |

- `webServer`, `trace` 세부 옵션 공식 문서
  - https://playwright.dev/docs/test-webserver
  - https://playwright.dev/docs/trace-viewer
- 로그인 상태 재사용 공식 문서
  - https://playwright.dev/docs/auth
