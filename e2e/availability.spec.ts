/*
 * FR-09 예약 가능 여부 조회와 사용 인원 (scenarios/02-requirement-based-tc.md TC-90 ~ TC-106)
 * - 서버 규칙만 확인하는 TC 는 RoomAvailabilityTest 에서 확인
 */
import { test, expect } from '@playwright/test'
import { ReservationPage } from './pages/reservation-page'
import { createReservation, nextDay, uniqueTitle } from './support/data'

test.describe('예약 가능 여부', () => {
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

  test('TC-90 인원이 정원 이하이고 비어 있으면 모두 예약 가능으로 보인다', async () => {
    await reservations.openCreate()
    await reservations.fillForm({ date: day, start: '14:00', end: '15:00', attendees: 4 })

    await expect(reservations.roomOptions()).toHaveText([
      '1번 회의실 (4명) · 예약 가능',
      '2번 회의실 (8명) · 예약 가능',
      '대회의실 (20명) · 예약 가능',
    ])
  })

  test('TC-91 인원을 정원보다 늘리면 그 회의실만 정원 초과로 바뀐다', async () => {
    await reservations.openCreate()
    await reservations.fillForm({ date: day, start: '14:00', end: '15:00', attendees: 4 })
    await expect(reservations.roomOptions().first()).toHaveText('1번 회의실 (4명) · 예약 가능')
    await reservations.fillForm({ attendees: 5 })

    await expect(reservations.roomOptions()).toHaveText([
      '1번 회의실 (4명) · 정원 초과',
      '2번 회의실 (8명) · 예약 가능',
      '대회의실 (20명) · 예약 가능',
    ])
  })

  test('TC-92 시간이 겹치는 회의실만 이미 예약됨으로 보인다', async () => {
    await reservations.openCreate()
    await reservations.fillForm({ date: day, start: '10:00', end: '11:00', attendees: 4 })

    await expect(reservations.roomOptions()).toHaveText([
      '1번 회의실 (4명) · 이미 예약됨',
      '2번 회의실 (8명) · 예약 가능',
      '대회의실 (20명) · 예약 가능',
    ])
  })

  test('TC-94 변경 팝업에서 자기 예약 시간은 예약 가능으로 보인다', async () => {
    await reservations.openEdit(title)

    await expect(reservations.roomOptions().first()).toHaveText('1번 회의실 (4명) · 예약 가능')
  })

  test('TC-95 입력한 사용 인원이 저장되어 변경 팝업에 보인다', async () => {
    const newTitle = uniqueTitle('디자인 리뷰')
    await reservations.openCreate()
    await reservations.fillForm({ roomId: 1, title: newTitle, date: day, start: '14:00', end: '15:00', attendees: 3 })
    await reservations.save()
    await expect(reservations.form()).toBeHidden()
    await reservations.openEdit(newTitle)

    await expect(reservations.formAttendees()).toHaveValue('3')
  })

  test('TC-99 사용 인원을 비우면 저장되지 않고 팝업이 유지된다', async () => {
    const newTitle = uniqueTitle('디자인 리뷰')
    await reservations.openCreate()
    await reservations.fillForm({ title: newTitle, date: day, start: '14:00', end: '15:00' })
    await reservations.formAttendees().fill('')
    await reservations.save()

    await expect(reservations.form()).toBeVisible()
    await expect(reservations.formAttendees()).toBeFocused()
    await reservations.goto()
    await expect(reservations.item(title)).toBeVisible()
    await expect(reservations.item(newTitle)).toHaveCount(0)
  })

  test('TC-103 정원을 넘겨 변경하면 거절되고 기존 인원이 유지된다', async ({ page }) => {
    await reservations.openEdit(title)
    await reservations.fillForm({ attendees: 5 })
    await reservations.save()

    await expect(reservations.formError()).toHaveText('회의실 정원을 넘었습니다.')
    await page.getByTestId('form-close').click()
    await reservations.goto()
    await reservations.openEdit(title)
    await expect(reservations.formAttendees()).toHaveValue('2')
  })

  test('TC-105 종료가 시작보다 빠르면 가능 여부 대신 오류 문구가 보인다', async () => {
    await reservations.openCreate()
    await reservations.fillForm({ date: day, start: '15:00', end: '14:00' })

    await expect(reservations.availabilityError()).toHaveText('종료 시간은 시작 시간보다 늦어야 합니다.')
    await expect(reservations.roomOptions()).toHaveText(['1번 회의실 (4명)', '2번 회의실 (8명)', '대회의실 (20명)'])
  })

  test('TC-106 등록 팝업의 사용 인원 기본값은 1명이다', async () => {
    await reservations.openCreate()

    await expect(reservations.formAttendees()).toHaveValue('1')
  })
})
