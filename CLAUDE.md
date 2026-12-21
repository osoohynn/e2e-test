# Project Test Guide

AI 에이전트가 이 저장소에서 작업할 때 따르는 규칙입니다.
강의 4-4 테스트 유지보수에서 만드는 결과물입니다.

## 저장소
- `meetingroom/`: 회의실 예약 서비스 (Kotlin Spring Boot, 화면 포함)
- `e2e/`: Playwright E2E 테스트
- `scenarios/`: 요구사항과 TC 문서, 테스트의 기대 결과는 여기서 가져옴
- `chapters/`: 강의 챕터별 실습 안내

## Test Strategy
- 비즈니스 규칙은 Unit 테스트로 검증한다
- API 의 권한과 상태 검증은 Integration 테스트로 검증한다
- 주요 사용자 흐름은 E2E 테스트로 검증한다
- 발견한 결함은 가능한 경우 회귀 테스트로 등록한다

## Test Convention
- 테스트 이름은 `TC-번호 기대 결과 문장` 으로 쓴다
- 테스트 사이 실행 순서에 의존하지 않는다
- 테스트마다 필요한 데이터를 `e2e/support/data.ts` 로 직접 만든다
- 고정 대기 시간(`waitForTimeout`)을 사용하지 않는다
- Locator 는 `getByRole`, `getByTestId` 순서로 고르고 CSS 선택자는 피한다
- 클릭으로 끝내지 않고 사용자에게 보이는 결과를 `expect` 로 확인한다
- 현재 시각에 따라 바뀌는 화면은 `X-Test-Now` 헤더로 시각을 정한다

## AI Agent Rules
- 기능 구현 전에 요구사항 문서와 관련 TC 를 확인한다
- 테스트 실패 원인을 먼저 분석하고 기능 결함, 테스트 결함, 환경 문제로 분류한다
- 테스트 통과를 목적으로 검증 조건을 완화하지 않는다
- 요구사항이 바뀐 경우에만 기대 결과를 바꾸고, 요구사항 문서도 함께 고친다
- 기존 기능에 대한 영향을 검토한다
- 작업이 끝나면 `npm run test:all` 결과와 검증하지 못한 영역을 보고한다
