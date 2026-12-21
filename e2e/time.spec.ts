/*
 * 시간에 따라 바뀌는 상태와 버튼 (TC-46, TC-47, TC-60)
 * - 예약은 고정 시각 2026-12-10 09:00 에 만들고, 화면은 X-Test-Now 헤더로 정한 시각에 엶
 * - 헤더는 이 테스트의 페이지에만 붙으므로 병렬로 도는 다른 테스트의 시각은 그대로
 */
import { test, expect } from '@playwright/test'
import { ReservationPage } from './pages/reservation-page'
import { createReservation, nextDay, uniqueTitle } from './support/data'

test.describe('시간에 따른 상태', () => {
  let reservations: ReservationPage
  let title: string
  let day: string

  test.beforeEach(async ({ page }) => {
    reservations = new ReservationPage(page)
    title = uniqueTitle('주간 회의')
    day = nextDay()
    await createReservation(page.request, { title, date: day })
  })

  test('TC-46 시작 1분 전에는 취소 버튼이 있다', async ({ page }) => {
    await page.setExtraHTTPHeaders({ 'X-Test-Now': `${day}T09:59:00` })
    await reservations.goto()

    await expect(reservations.status(title)).toHaveText('예약 확정 · 이용 전')
    await expect(reservations.item(title).getByTestId('reservation-cancel')).toBeVisible()
  })

  test('TC-47 시작 시각이 되면 이용 중으로 바뀌고 버튼이 사라진다', async ({ page }) => {
    await page.setExtraHTTPHeaders({ 'X-Test-Now': `${day}T10:00:00` })
    await reservations.goto()

    await expect(reservations.status(title)).toHaveText('예약 확정 · 이용 중')
    await expect(reservations.item(title).getByTestId('reservation-edit')).toHaveCount(0)
    await expect(reservations.item(title).getByTestId('reservation-cancel')).toHaveCount(0)
  })

  test('TC-60 종료 시각이 지나면 이용 완료로 바뀌고 버튼이 없다', async ({ page }) => {
    await page.setExtraHTTPHeaders({ 'X-Test-Now': `${day}T11:00:00` })
    await reservations.goto()

    await expect(reservations.status(title)).toHaveText('이용 완료')
    await expect(reservations.item(title).getByTestId('reservation-cancel')).toHaveCount(0)
  })
})
