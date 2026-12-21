# 3-1 테스트 주도 개발

- 슬라이드: Section 03, Red Green Refactor부터 테스트를 기준으로 AI에게 구현 맡기기까지
- 문서: [docs/04-development-workflow.md](../../docs/04-development-workflow.md) TDD 진행 방식

## 목표
- 실패하는 테스트를 먼저 쓰고, 그 테스트를 합격 기준으로 AI 에게 구현을 맡김
- Red 의 실패 이유가 "기능이 없어서" 인지 확인

## 새 요구사항

| ID | 요구사항 | 상세 규칙 |
|---|---|---|
| FR-09 | 취소 안내 | 팝업에서 예약 취소를 누르면 목록 위에 "예약을 취소했습니다." 안내 표시, 팝업을 닫기만 하면 표시하지 않음 |

## 실습 순서

1. Red: 테스트를 `e2e/` 로 복사하고 실행

```bash
cp chapters/3-1-tdd/practice/cancel-notice.spec.ts e2e/
npx playwright test e2e/cancel-notice.spec.ts
```

- 첫 테스트가 `getByRole('status')` 를 찾지 못해 실패하는지 확인
  - 문법 오류나 import 오류로 실패하면 Red 가 아님
- 두 번째 테스트는 지금도 통과함
  - 기능이 없을 때도 통과하는 테스트는 무엇을 지키는지 생각해 봄

2. Green: AI 에게 구현 맡기기

```
e2e/cancel-notice.spec.ts 의 테스트가 실패하고 있어.
chapters/3-1-tdd/README.md 의 FR-09 를 읽고 이 테스트를
통과하는 최소한의 구현만 해줘.

- 테스트 파일은 고치지 마
- 요구사항에 없는 기능은 추가하지 마
- 끝나면 npx playwright test 결과를 보여줘
```

3. 확인
   - 테스트 파일이 바뀌지 않았는지: `git diff e2e/cancel-notice.spec.ts` 결과가 비어 있어야 함
   - 요구사항에 없는 것이 붙지 않았는지: `git diff meetingroom` 을 직접 읽음
   - 전체 테스트: `npm run test:e2e`

4. Refactor
   - 안내 문구 표시 코드를 오류 문구 표시(`setError`)와 비교해 중복이 있으면 정리
   - 정리한 뒤 전체 테스트 다시 실행

5. 요구사항 문서에 FR-09 를 추가하고 TC 관리 표에 테스트 위치를 적음

## 정답 예시
- [solution/README.md](solution/README.md)

## 다음
- [3-2 Playwright](../3-2-playwright/README.md)
