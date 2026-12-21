/*
 * 로그인 상태 준비 (3-2 로그인 세션 재사용)
 * - kim 으로 한 번 로그인하고 브라우저 상태를 파일로 저장
 * - chromium 프로젝트의 테스트는 이 파일을 불러 로그인된 상태로 시작
 */
import { test as setup, expect } from '@playwright/test'

setup('kim 로그인', async ({ page }) => {
  await page.goto('/')
  await page.getByTestId('login-username').fill('kim')
  await page.getByTestId('login-password').fill('1234')
  await page.getByTestId('login-submit').click()
  await expect(page.getByTestId('me-name')).toHaveText('김예약 (kim)')
  await page.context().storageState({ path: 'playwright/.auth/kim.json' })
})
