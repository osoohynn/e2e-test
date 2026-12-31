/*
 * FR-01 예약 등록 (scenarios/02-requirement-based-tc.md TC-01 ~ TC-17)
 */
import { test, expect } from '@playwright/test'
import { ReservationPage } from './pages/reservation-page'
import { createReservation, nextDay, uniqueTitle } from './support/data'

test.describe('예약 등록', () => {
  let reservations: ReservationPage

  test.beforeEach(async ({ page }) => {
    reservations = new ReservationPage(page)
    await reservations.goto()
  })

  test('TC-01 입력한 예약이 이용 전 상태로 목록에 보인다', async () => {
    const title = uniqueTitle('디자인 리뷰')

    await reservations.openCreate()
    await reservations.fillForm({ roomId: 2, title, date: nextDay(), start: '14:00', end: '15:00' })
    await reservations.save()

    await expect(reservations.form()).toBeHidden()
    await expect(reservations.status(title)).toHaveText('예약 확정 · 이용 전')
    await expect(reservations.item(title).getByTestId('reservation-edit')).toBeVisible()
    await expect(reservations.item(title).getByTestId('reservation-cancel')).toBeVisible()
  })

  test('TC-03 제목이 공백뿐이면 오류 문구가 나오고 팝업이 유지된다', async () => {
    await reservations.openCreate()
    await reservations.fillForm({ title: '   ', date: nextDay() })
    await reservations.save()

    await expect(reservations.formError()).toHaveText('예약 제목을 입력해 주세요.')
    await expect(reservations.form()).toBeVisible()
  })

  test('TC-04 종료 시간이 시작 시간보다 빠르면 오류 문구가 나온다', async () => {
    await reservations.openCreate()
    await reservations.fillForm({ title: uniqueTitle('회의'), date: nextDay(), start: '15:00', end: '14:00' })
    await reservations.save()

    await expect(reservations.formError()).toHaveText('종료 시간은 시작 시간보다 늦어야 합니다.')
  })

  test('TC-05 지난 날짜는 예약할 수 없다', async () => {
    await reservations.openCreate()
    await reservations.fillForm({ title: uniqueTitle('회의'), date: '2026-12-09' })
    await reservations.save()

    await expect(reservations.formError()).toHaveText('지난 시간은 예약할 수 없습니다.')
  })

  test('TC-06 같은 회의실의 겹치는 시간은 예약할 수 없다', async ({ page }) => {
    const day = nextDay()
    await createReservation(page.request, { title: uniqueTitle('주간 회의'), date: day })
    await reservations.goto()

    await reservations.openCreate()
    await reservations.fillForm({ roomId: 1, title: uniqueTitle('디자인 리뷰'), date: day, start: '10:30', end: '11:30' })
    await reservations.save()

    await expect(reservations.formError()).toHaveText('이미 예약된 시간입니다.')
  })

  test('TC-08 기존 예약이 끝나는 시각에 시작하는 예약은 등록된다', async ({ page }) => {
    const day = nextDay()
    await createReservation(page.request, { title: uniqueTitle('주간 회의'), date: day })
    await reservations.goto()
    const title = uniqueTitle('디자인 리뷰')

    await reservations.openCreate()
    await reservations.fillForm({ roomId: 1, title, date: day, start: '11:00', end: '12:00' })
    await reservations.save()

    await expect(reservations.status(title)).toHaveText('예약 확정 · 이용 전')
  })

  test('TC-15 제목은 100자까지만 입력된다', async ({ page }) => {
    await reservations.openCreate()
    await page.getByTestId('form-title').pressSequentially('가'.repeat(101))

    await expect(page.getByTestId('form-title')).toHaveValue('가'.repeat(100))
  })

  test('TC-16 입력한 메모가 저장되어 변경 팝업에 보인다', async () => {
    const title = uniqueTitle('디자인 리뷰')

    await reservations.openCreate()
    await reservations.fillForm({ title, memo: '빔프로젝터 필요', date: nextDay() })
    await reservations.save()
    await reservations.openEdit(title)

    await expect(reservations.formMemo()).toHaveValue('빔프로젝터 필요')
  })

  test('TC-17 메모는 200자까지만 입력된다', async () => {
    await reservations.openCreate()
    await reservations.formMemo().pressSequentially('가'.repeat(201))

    await expect(reservations.formMemo()).toHaveValue('가'.repeat(200))
  })
})
