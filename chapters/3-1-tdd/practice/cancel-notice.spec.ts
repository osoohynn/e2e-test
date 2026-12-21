/*
 * 3-1 실습: FR-09 취소 안내 문구 (Red 단계에서 시작하는 테스트)
 * - e2e/ 폴더로 복사한 뒤 실행하면 기능이 없어서 실패해야 함
 * - 복사: cp chapters/3-1-tdd/practice/cancel-notice.spec.ts e2e/
 */
import { test, expect } from '@playwright/test'
import { ReservationPage } from './pages/reservation-page'
import { createReservation, nextDay, uniqueTitle } from './support/data'

test('FR-09 예약을 취소하면 목록 위에 취소 안내 문구가 보인다', async ({ page }) => {
  const reservations = new ReservationPage(page)
  const title = uniqueTitle('주간 회의')
  await createReservation(page.request, { title, date: nextDay() })
  await reservations.goto()

  await reservations.cancel(title)

  await expect(page.getByRole('status')).toHaveText('예약을 취소했습니다.')
})

test('FR-09 취소 팝업을 닫으면 안내 문구가 보이지 않는다', async ({ page }) => {
  const reservations = new ReservationPage(page)
  const title = uniqueTitle('주간 회의')
  await createReservation(page.request, { title, date: nextDay() })
  await reservations.goto()

  await reservations.openCancel(title)
  await page.getByTestId('cancel-close').click()

  await expect(page.getByRole('status')).toBeHidden()
})
