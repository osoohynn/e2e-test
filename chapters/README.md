# 챕터별 실습 안내

강의 슬라이드 순서대로 챕터마다 할 일과 실습 코드를 정리했습니다.
모든 챕터는 회의실 예약 서비스 하나를 이어서 다룹니다.

| 챕터 | 슬라이드 | 할 일 | 실습 결과물 |
|---|---|---|---|
| [00 준비](00-setup/README.md) | Intro | 앱 실행, 예제 계정으로 로그인 | 실행 중인 앱 |
| [1-1 테스트의 기본 개념](1-1-test-basics/README.md) | Section 01 | 같은 규칙을 Unit, Integration, E2E 로 확인 | 테스트 실행 결과 |
| [1-2 AI 기반 개발 워크플로](1-2-ai-workflow/README.md) | Section 01 | 전체 흐름과 역할 나누기 | 흐름 정리 |
| [2-1 요구사항 기반 시나리오](2-1-requirement-scenarios/README.md) | Section 02 | 요구사항 문장 분석, TC 작성, AI 로 누락 찾기 | FR-03 TC 표 |
| [2-2 UX 기반 ALL Scenario](2-2-ux-all-scenario/README.md) | Section 02 | 인터랙션 요소, DFS 탐색 | 등록 팝업 시나리오 |
| [2-3 시나리오 관리](2-3-scenario-management/README.md) | Section 02 | 요구사항 매핑, 우선순위, 검증 방식 | TC 관리 표 |
| [3-1 테스트 주도 개발](3-1-tdd/README.md) | Section 03 | 실패하는 테스트 먼저, AI 로 구현 | FR-09 취소 안내 |
| [3-2 Playwright](3-2-playwright/README.md) | Section 03 | 설정, Locator, Assertion, 로그인 재사용, 모듈화, 디버깅 | `e2e/` 테스트 |
| [3-3 Claude in Chrome](3-3-claude-in-chrome/README.md) | Section 03 | 탐색적 테스트, 발견한 문제를 회귀 테스트로 | 탐색 기록 |
| [3-4 테스트 코드 품질](3-4-test-quality/README.md) | Section 03 | 리뷰 기준, Flaky, AI 테스트 의심하기 | 리뷰 결과 |
| [4-1 로컬 통합 테스트](4-1-local-test/README.md) | Section 04 | 전체 실행, 실패 원인 구분 | 실패 분류 |
| [4-2 CI 기반 자동화](4-2-ci/README.md) | Section 04 | GitHub Actions, 병합 제한 | PR 검사 |
| [4-3 AI 기반 코드 리뷰](4-3-ai-code-review/README.md) | Section 04 | 리뷰 관점, 반영 판단 | 리뷰 등급 표 |
| [4-4 테스트 유지보수](4-4-test-maintenance/README.md) | Section 04 | 요구사항 변경, 테스트 가이드 | 바뀐 TC, `CLAUDE.md` |

## 전체 테스트 실행

```bash
npm ci
npx playwright install chromium
npm run test:all
```

- `test:server`: 서버 Unit, Integration 테스트 (`meetingroom/`)
- `test:e2e`: Playwright E2E 테스트 (`e2e/`)
- `report`: 마지막 E2E 결과 리포트 열기
