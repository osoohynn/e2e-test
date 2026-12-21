/*
 * 3-4 실습: 문제가 있는 테스트 모음
 * - e2e/ 밖에 있어서 실행되지 않음. 읽고 문제를 찾는 용도
 * - 테스트마다 문제가 하나 이상 있음. 정답은 ../answer.md
 */
import { test, expect } from '@playwright/test'

test('예약', async ({ page }) => {
  await page.goto('/')
  await page.getByTestId('open-create').click()
  await page.getByTestId('form-title').fill('주간 회의')
  await page.getByTestId('form-date').fill('2027-01-05')
  await page.getByTestId('form-submit').click()
  await page.waitForTimeout(2000)
})

test('예약 취소', async ({ page }) => {
  await page.goto('/')
  await page.getByText('취소').first().click()
  await page.locator('dialog > div > button:nth-child(2)').click()
  await expect(page.getByTestId('reservation-list')).toBeTruthy()
})

test('예약 목록 확인', async ({ page }) => {
  await page.goto('/')
  const count = await page.getByTestId('reservation-item').count()
  expect(count).toBe(1)
})

test('지난 날짜 등록 실패', async ({ page }) => {
  await page.goto('/')
  await page.getByTestId('open-create').click()
  await page.getByTestId('form-title').fill('주간 회의')
  await page.getByTestId('form-date').fill('2026-12-09')
  await page.getByTestId('form-submit').click()
  if (await page.getByTestId('form-error').isVisible()) {
    await expect(page.getByTestId('form-error')).toContainText('')
  }
})

test.skip('이용 중 예약은 취소 버튼이 없다', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByTestId('reservation-cancel')).toHaveCount(0)
})
