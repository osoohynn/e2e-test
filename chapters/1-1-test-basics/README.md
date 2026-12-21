# 1-1 테스트의 기본 개념

- 슬라이드: Section 01, 테스트의 정의부터 자동화 대상 선정 기준까지
- 용어: [docs/01-concepts.md](../../docs/01-concepts.md)

## 목표
- Unit, Integration, E2E 가 검증하는 범위 차이를 코드로 확인
- 같은 규칙을 세 단계에서 어떻게 확인하는지 비교

## 실습 순서

1. 서버 테스트 실행

```bash
npm run test:server
```

2. 같은 규칙 "시간이 되면 취소할 수 없다" 를 세 테스트에서 찾기

| 단계 | 파일 | 테스트 | 확인하는 것 |
|---|---|---|---|
| Unit | `meetingroom/src/test/.../ReservationStatusTest.kt` | `followsTime` | 시각에 따른 상태 계산 |
| Integration | `meetingroom/src/test/.../ReservationApiTest.kt` | `createsReservation` | API 응답의 `canCancel` |
| E2E | `e2e/time.spec.ts` | TC-47 | 화면에서 취소 버튼이 사라짐 |

3. 세 테스트의 실행 시간을 비교
   - 서버 테스트 결과: `meetingroom/build/reports/tests/test/index.html`
   - E2E 결과: `npm run test:e2e -- e2e/time.spec.ts` 실행 뒤 `npm run report`

## 생각해 볼 질문
- Unit 테스트가 통과해도 화면에서 취소 버튼이 보일 수 있는 경우는 어떤 경우인가
- 회의실 예약 서비스에서 자동화할 가치가 가장 큰 기능 두 가지는 무엇인가
  - 슬라이드의 자동화 대상 선정 기준 네 가지로 판단

## 다음
- [1-2 AI 기반 개발 워크플로](../1-2-ai-workflow/README.md)
