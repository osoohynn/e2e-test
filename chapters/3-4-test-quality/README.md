# 3-4 테스트 코드 품질과 리뷰

- 슬라이드: Section 03, 테스트 코드 리뷰 기준부터 AI가 만든 테스트 의심하기까지

## 목표
- 테스트 코드를 리뷰 기준으로 점검
- Flaky 원인을 찾고 고침
- AI 가 만든 테스트에서 통과만 하는 테스트를 골라냄

## 리뷰 기준

| 항목 | 확인 질문 |
|---|---|
| 이름 | 이름만 읽고 무엇을 확인하는지 알 수 있는가 |
| 검증 목적 | 테스트 하나가 목적 하나만 갖는가 |
| 독립성 | 순서를 바꾸거나 하나만 실행해도 통과하는가 |
| Assertion | 사용자에게 보이는 결과를 확인하는가 |
| 쓸모 | 기능이 망가지면 실제로 실패하는가 |
| 중복 | 같은 검증이 여러 테스트에 흩어져 있지 않은가 |

## 실습 순서

1. [practice/bad-tests.spec.ts](practice/bad-tests.spec.ts) 를 읽고 테스트마다 문제를 표로 적음
2. 같은 파일을 AI 에게 리뷰 맡기고 내 표와 비교

```
chapters/3-4-test-quality/practice/bad-tests.spec.ts 를 리뷰해줘.
기준은 chapters/3-4-test-quality/README.md 의 리뷰 기준 표.
테스트마다 문제, 해당 기준, 고치는 방법을 표로 정리해줘. 코드는 고치지 마.
```

3. 쓸모 확인: 기능을 일부러 망가뜨려 테스트가 실패하는지 봄
   - `meetingroom/src/main/resources/static/app.js` 에서 취소 버튼 조건 `${r.canCancel ? ... : ''}` 를 항상 버튼이 나오게 바꿈
   - `npm run test:e2e` 실행, TC-41, TC-47, TC-60 이 실패해야 정상
   - 확인 후 되돌리기: `git checkout -- meetingroom/src/main/resources/static/app.js`

4. Flaky 확인: 같은 테스트를 여러 번 반복

```bash
npx playwright test --repeat-each=5
```

   - 한 번이라도 실패하면 다시 돌려 통과시키지 말고 원인을 찾음

## 정답 예시
- [answer.md](answer.md)

## 다음
- [4-1 로컬 통합 테스트](../4-1-local-test/README.md)
