/*
 * 테스트 데이터 준비 (3-2 모듈화)
 * - 테스트마다 자기 데이터를 API 로 만들어, 실행 순서나 병렬 실행에 영향을 받지 않게 함
 * - nextDay: 테스트마다 다른 날짜를 돌려줘 시간 겹침이 생기지 않게 함
 * - uniqueTitle: 같은 제목이 목록에 두 번 나오지 않게 뒤에 짧은 꼬리표를 붙임
 */
import { expect, test, type APIRequestContext } from '@playwright/test'

let dayCounter = 0

export function nextDay(): string {
  const offset = test.info().workerIndex * 100 + dayCounter++
  const date = new Date(Date.UTC(2027, 0, 1 + offset))
  return date.toISOString().slice(0, 10)
}

export function uniqueTitle(base: string): string {
  return `${base} ${Math.random().toString(36).slice(2, 6)}`
}

export type ReservationInput = {
  title: string
  memo?: string
  date: string
  start?: string
  end?: string
  roomId?: number
  attendees?: number
}

export type Reservation = { id: number; title: string; statusLabel: string }

export async function createReservation(request: APIRequestContext, input: ReservationInput): Promise<Reservation> {
  const { title, memo, date, start = '10:00', end = '11:00', roomId = 1, attendees = 2 } = input
  const response = await request.post('/api/reservations', {
    data: { roomId, title, memo, attendees, startAt: `${date}T${start}:00`, endAt: `${date}T${end}:00` },
  })
  expect(response.status(), await response.text()).toBe(201)
  return response.json()
}
