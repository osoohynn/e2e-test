/*
 * FR-03 예약 변경 (scenarios/02-requirement-based-tc.md TC-30 ~ TC-33, TC-37)
 */
import { test, expect } from '@playwright/test'
import { ReservationPage } from './pages/reservation-page'
import { createReservation, nextDay, uniqueTitle } from './support/data'

test.describe('예약 변경', () => {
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

  test('TC-30 시간을 바꿔 저장하면 목록에 바뀐 시간이 보인다', async () => {
    await reservations.openEdit(title)
    await reservations.fillForm({ start: '14:00', end: '15:00' })
    await reservations.save()

    await expect(reservations.item(title)).toContainText(`${day} 14:00 ~ 15:00`)
    await expect(reservations.status(title)).toHaveText('예약 확정 · 이용 전')
  })

  test('TC-31 변경 팝업에는 기존 값이 채워져 있다', async ({ page }) => {
    await reservations.openEdit(title)

    await expect(page.getByRole('heading', { name: '예약 변경' })).toBeVisible()
    await expect(page.getByTestId('form-title')).toHaveValue(title)
    await expect(page.getByTestId('form-date')).toHaveValue(day)
    await expect(page.getByTestId('form-start')).toHaveValue('10:00')
    await expect(reservations.formAttendees()).toHaveValue('2')
  })

  test('TC-32 저장에 실패하면 목록의 기존 시간이 유지된다', async ({ page }) => {
    await reservations.openEdit(title)
    await reservations.fillForm({ date: '2026-12-09' })
    await reservations.save()

    await expect(reservations.formError()).toHaveText('지난 시간은 예약할 수 없습니다.')
    await page.getByTestId('form-close').click()
    await expect(reservations.item(title)).toContainText(`${day} 10:00 ~ 11:00`)
  })

  test('TC-33 값을 바꾼 뒤 닫으면 저장되지 않는다', async ({ page }) => {
    await reservations.openEdit(title)
    await reservations.fillForm({ start: '14:00', end: '15:00' })
    await page.getByTestId('form-close').click()

    await expect(reservations.item(title)).toContainText(`${day} 10:00 ~ 11:00`)
  })

  test('TC-37 메모를 바꿔 저장하면 변경 팝업에 바뀐 메모가 보인다', async ({ page }) => {
    const memoTitle = uniqueTitle('메모 회의')
    await createReservation(page.request, { title: memoTitle, memo: '빔프로젝터 필요', date: nextDay() })
    await reservations.goto()

    await reservations.openEdit(memoTitle)
    await expect(reservations.formMemo()).toHaveValue('빔프로젝터 필요')
    await reservations.fillForm({ memo: '화이트보드 필요' })
    await reservations.save()
    await expect(reservations.form()).toBeHidden()
    await reservations.openEdit(memoTitle)

    await expect(reservations.formMemo()).toHaveValue('화이트보드 필요')
  })
})
