/*
 * 서버 검증 API 테스트 (NFR-02, FR-08, TC-23, TC-44, TC-45, TC-71)
 * - 화면에서 버튼을 숨겨도 서버가 같은 규칙으로 막는지 확인
 * - 테스트 안에서 만든 요청 컨텍스트는 설정의 로그인 상태를 물려받으므로, 다른 사용자는 빈 상태로 시작
 */
import { test, expect } from '@playwright/test'
import { createReservation, nextDay, uniqueTitle } from './support/data'

test.describe('서버 검증', () => {
  test('TC-23 로그인하지 않으면 목록을 볼 수 없다', async ({ playwright, baseURL }) => {
    const anonymous = await playwright.request.newContext({ baseURL, storageState: { cookies: [], origins: [] } })

    const response = await anonymous.get('/api/reservations')

    expect(response.status()).toBe(401)
    expect(await response.json()).toEqual({ message: '로그인이 필요합니다.' })
    await anonymous.dispose()
  })

  test('TC-44 이미 취소한 예약은 다시 취소할 수 없다', async ({ page }) => {
    const reservation = await createReservation(page.request, { title: uniqueTitle('주간 회의'), date: nextDay() })
    await page.request.post(`/api/reservations/${reservation.id}/cancel`)

    const response = await page.request.post(`/api/reservations/${reservation.id}/cancel`)

    expect(response.status()).toBe(409)
    expect(await response.json()).toEqual({ message: '이용 시작 전의 확정된 예약만 취소할 수 있습니다.' })
  })

  test('TC-45 이용 완료된 예약은 취소할 수 없다', async ({ page }) => {
    const day = nextDay()
    const reservation = await createReservation(page.request, { title: uniqueTitle('주간 회의'), date: day })

    const response = await page.request.post(`/api/reservations/${reservation.id}/cancel`, {
      headers: { 'X-Test-Now': `${day}T11:00:00` },
    })

    expect(response.status()).toBe(409)
  })

  test('TC-71 다른 사람의 예약은 취소할 수 없다', async ({ page, playwright, baseURL }) => {
    const lee = await playwright.request.newContext({ baseURL, storageState: { cookies: [], origins: [] } })
    await lee.post('/api/login', { data: { username: 'lee', password: '1234' } })
    const leeReservation = await createReservation(lee, { title: uniqueTitle('이회의 회의'), date: nextDay() })

    const response = await page.request.post(`/api/reservations/${leeReservation.id}/cancel`)

    expect(response.status()).toBe(403)
    expect(await response.json()).toEqual({ message: '다른 사람의 예약입니다.' })
    await lee.dispose()
  })
})
