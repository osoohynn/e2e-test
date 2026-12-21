/*
 * FR-04, FR-05 예약 취소와 확인 팝업 (scenarios/02-requirement-based-tc.md TC-40 ~ TC-43)
 */
import { test, expect } from '@playwright/test'
import { ReservationPage } from './pages/reservation-page'
import { createReservation, nextDay, uniqueTitle } from './support/data'

test.describe('예약 취소', () => {
  let reservations: ReservationPage
  let title: string
  let day: string

  test.beforeEach(async ({ page }) => {
    reservations = new ReservationPage(page)
    title = uniqueTitle('주간 회의')
    day = nextDay()
    await createReservation(page.request, { title, date: day })
    await reservations.goto()
  })

  test('TC-40 취소를 누르면 대상 예약 정보가 담긴 확인 팝업이 열린다', async ({ page }) => {
    await reservations.openCancel(title)

    await expect(reservations.cancelDialog()).toBeVisible()
    await expect(page.getByRole('heading', { name: '예약을 취소할까요?' })).toBeVisible()
    await expect(page.getByTestId('cancel-target')).toHaveText(`${title}, 1번 회의실, ${day} 10:00 ~ 11:00`)
  })

  test('TC-41 이용 전 예약을 취소하면 예약 취소로 바뀌고 버튼이 사라진다', async () => {
    await reservations.cancel(title)

    await expect(reservations.cancelDialog()).toBeHidden()
    await expect(reservations.status(title)).toHaveText('예약 취소')
    await expect(reservations.item(title).getByTestId('reservation-edit')).toHaveCount(0)
    await expect(reservations.item(title).getByTestId('reservation-cancel')).toHaveCount(0)
  })

  test('TC-42 팝업에서 닫기를 누르면 예약이 그대로 유지된다', async ({ page }) => {
    await reservations.openCancel(title)
    await page.getByTestId('cancel-close').click()

    await expect(reservations.cancelDialog()).toBeHidden()
    await expect(reservations.status(title)).toHaveText('예약 확정 · 이용 전')
    await expect(reservations.item(title).getByTestId('reservation-cancel')).toBeVisible()
  })
})
