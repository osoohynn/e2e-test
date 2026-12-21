# 3-4 정답 예시

## 테스트별 문제

| 테스트 | 문제 | 리뷰 기준 | 고치는 방법 |
|---|---|---|---|
| 예약 | 이름만으로 무엇을 확인하는지 모름 | 이름 | `TC-01 입력한 예약이 이용 전 상태로 목록에 보인다` |
| 예약 | `waitForTimeout(2000)` 고정 대기 | Flaky | 결과를 `expect` 로 기다림 |
| 예약 | 결과를 확인하지 않음, 기능이 망가져도 통과 | 쓸모, Assertion | 목록의 상태 글자를 `toHaveText` 로 확인 |
| 예약 | 날짜가 고정 값이라 다른 테스트, 이전 실행과 겹칠 수 있음 | 독립성 | `nextDay()`, `uniqueTitle()` 사용 |
| 예약 취소 | 앞 테스트가 만든 예약에 기대함 | 독립성 | 테스트 안에서 `createReservation` 으로 준비 |
| 예약 취소 | `getByText('취소').first()` 는 어떤 예약을 누를지 모름 | Locator | `item(title)` 로 좁힌 뒤 `reservation-cancel` |
| 예약 취소 | CSS 구조 선택자 | Locator | `getByTestId('cancel-confirm')` |
| 예약 취소 | `toBeTruthy()` 는 Locator 객체라 항상 통과 | 쓸모 | 상태 글자 `toHaveText('예약 취소')` |
| 예약 목록 확인 | 다른 테스트가 만든 데이터 개수에 따라 달라짐 | 독립성, Flaky | 자기 데이터만 제목으로 찾아 확인 |
| 예약 목록 확인 | `count()` 는 기다리지 않음 | Flaky | `toHaveCount` 로 기다림 |
| 지난 날짜 등록 실패 | `if` 안의 확인이라 문구가 안 나오면 아무것도 확인 안 함 | 쓸모 | 조건 없이 `toHaveText('지난 시간은 예약할 수 없습니다.')` |
| 지난 날짜 등록 실패 | `toContainText('')` 는 항상 통과 | Assertion | 정확한 문구 확인 |
| 이용 중 예약은 취소 버튼이 없다 | `test.skip` 으로 숨겨 둠 | 실패를 숨기는 변경 | 시각을 정해 실제로 확인 (`e2e/time.spec.ts` TC-47) |
| 이용 중 예약은 취소 버튼이 없다 | 이용 중 상태를 만들지 않아 빈 목록에서도 통과 | 쓸모 | 예약을 만들고 `X-Test-Now` 로 시작 시각에 엶 |

## 고친 예시
- `e2e/create.spec.ts` TC-01, TC-05
- `e2e/cancel.spec.ts` TC-41
- `e2e/time.spec.ts` TC-47
