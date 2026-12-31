# 회의실 예약 서비스

회의실 예약 서비스 예제 코드와, 이 서비스를 대상으로 한 테스트 설계 문서를 함께 담은 저장소입니다.
요구사항, 테스트 시나리오, 테스트 코드, CI까지 하나의 서비스로 이어서 진행합니다.

강의를 따라 하실 때는 [chapters/README.md](chapters/README.md) 의 순서대로 진행합니다.

## 폴더 구조

```
.
├── chapters/          강의 챕터별 할 일과 실습 코드
├── meetingroom/       회의실 예약 서비스 (Kotlin Spring Boot, 화면 포함)
├── e2e/               Playwright E2E 테스트
├── docs/              개념 정리, 설치 가이드, 개발 방식
├── scenarios/         요구사항, 테스트 시나리오, TC 관리 표
├── .github/workflows/ CI (GitHub Actions)
├── playwright.config.ts
└── CLAUDE.md          AI 에이전트용 테스트 가이드
```

## 앱 실행

```bash
cd meetingroom
./gradlew bootRun
```

- 주소: http://localhost:8095
- 예제 계정: kim, lee (비밀번호 1234)
- 자세한 내용: [meetingroom/README.md](meetingroom/README.md)

## 테스트 실행

```bash
npm ci
npx playwright install chromium
npm run test:all
```

| 명령 | 내용 |
|---|---|
| `npm run test:server` | 서버 Unit, Integration 테스트 |
| `npm run test:e2e` | Playwright E2E 테스트, 테스트 전용 서버(8097)를 자동으로 띄움 |
| `npm run report` | 마지막 E2E 결과 리포트 |

기능별 테스트 실행 영상은 [요구사항 문서](scenarios/01-requirements.md#기능별-실행-영상)에 모아 두었습니다.

## 읽는 순서

| 순서 | 문서 | 내용 |
|---|---|---|
| 1 | [docs/01-concepts.md](docs/01-concepts.md) | 용어 정의 |
| 2 | [docs/02-playwright-setup.md](docs/02-playwright-setup.md) | Playwright 설치와 실행 |
| 3 | [docs/03-claude-in-chrome-setup.md](docs/03-claude-in-chrome-setup.md) | Claude in Chrome 설치와 연결 |
| 4 | [docs/04-development-workflow.md](docs/04-development-workflow.md) | 테스트 중심 AI 개발 흐름과 규칙 |
| 5 | [scenarios/01-requirements.md](scenarios/01-requirements.md) | 회의실 예약 서비스 요구사항 |
| 6 | [scenarios/02-requirement-based-tc.md](scenarios/02-requirement-based-tc.md) | 요구사항 기반 TC 도출 |
| 7 | [scenarios/03-ux-dfs-scenarios.md](scenarios/03-ux-dfs-scenarios.md) | UX 기반 ALL Scenario, Depth 기반 DFS 탐색 예제 |
| 8 | [scenarios/04-tc-management.md](scenarios/04-tc-management.md) | TC 관리 표, 요구사항과 테스트 위치 연결 |
