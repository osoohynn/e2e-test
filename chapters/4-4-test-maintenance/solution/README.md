# 4-4 정답 예시: 취소는 시작 1시간 전까지

## 영향 받는 TC

| TC | 처리 | 내용 |
|---|---|---|
| TC-40 ~ TC-42 | 그대로 | 예약일이 하루 뒤라 1시간 조건과 무관 |
| TC-44 | 그대로 | 이미 취소한 예약은 기존 문구 |
| TC-45 | 그대로 | 이용 완료는 기존 문구 |
| TC-46 | 기대 결과 변경 | 시작 1분 전에는 이제 취소 버튼 없음, 변경 버튼은 있음 |
| TC-48 | 새로 추가 | 시작 1시간 1분 전에는 취소 버튼 있음 |
| TC-49 | 새로 추가 | 시작 1시간 전 API 취소는 409, 새 문구 |
| `ReservationApiTest` createsReservation | 데이터 변경 | 고정 시각 09:00 에 10:00 예약을 만들어 `canCancel` 이 false 가 됨, 예약을 11:00 으로 옮김 |

## 테스트

`e2e/time.spec.ts`

```ts
  test('TC-46 시작 1분 전에는 변경은 되지만 취소 버튼은 없다', async ({ page }) => {
    await page.setExtraHTTPHeaders({ 'X-Test-Now': `${day}T09:59:00` })
    await reservations.goto()

    await expect(reservations.status(title)).toHaveText('예약 확정 · 이용 전')
    await expect(reservations.item(title).getByTestId('reservation-edit')).toBeVisible()
    await expect(reservations.item(title).getByTestId('reservation-cancel')).toHaveCount(0)
  })

  test('TC-48 시작 1시간 1분 전에는 취소 버튼이 있다', async ({ page }) => {
    await page.setExtraHTTPHeaders({ 'X-Test-Now': `${day}T08:59:00` })
    await reservations.goto()

    await expect(reservations.item(title).getByTestId('reservation-cancel')).toBeVisible()
  })
```

`e2e/api.spec.ts`

```ts
  test('TC-49 시작 1시간 전부터는 취소할 수 없다', async ({ page }) => {
    const day = nextDay()
    const reservation = await createReservation(page.request, { title: uniqueTitle('주간 회의'), date: day })

    const response = await page.request.post(`/api/reservations/${reservation.id}/cancel`, {
      headers: { 'X-Test-Now': `${day}T09:00:00` },
    })

    expect(response.status()).toBe(409)
    expect(await response.json()).toEqual({ message: '예약은 시작 1시간 전까지만 취소할 수 있습니다.' })
  })
```

`meetingroom/src/test/.../ReservationApiTest.kt` createsReservation

```kotlin
        mockMvc.perform(create(kim, "11:00", "12:00")).andExpect(status().isCreated)
```

- 요구사항 변경을 서버 통합 테스트가 먼저 잡아낸 경우
  - 기대 결과(`canCancel` true)는 그대로 두고, 1시간 조건에 걸리지 않게 사전 데이터만 바꿈

## 구현

`ReservationService.kt`

```kotlin
    fun cancelable(reservation: Reservation): Boolean =
        ReservationStatus.of(reservation, now()).changeable && now().isBefore(reservation.startAt.minusHours(1))

    @Transactional
    fun cancel(username: String, reservationId: Long): Reservation {
        val reservation = get(username, reservationId)
        requireChangeable(reservation, "취소")
        if (!cancelable(reservation)) throw ApiException(HttpStatus.CONFLICT, "예약은 시작 1시간 전까지만 취소할 수 있습니다.")
        reservation.canceled = true
        return reservation
    }
```

`Web.kt` 의 `toResponse`

```kotlin
            status = status, statusLabel = status.label, canChange = status.changeable, canCancel = reservationService.cancelable(r),
```

- 화면(`app.js`)은 서버가 준 `canCancel` 로 버튼을 그리므로 고칠 곳 없음
- 서버도 같은 규칙으로 막으므로 NFR-02 유지

## 확인 결과
- `npm run test:all` 통과
