/*
 * Playwright 설정
 * - 테스트 전용 서버를 8097 포트로 새로 띄워, 실행할 때마다 빈 DB 에서 시작
 *   개발용으로 띄운 8095 서버와 겹치지 않음
 * - app.now 로 현재 시각을 2026-12-10 09:00 으로 고정
 * - app.test-clock 으로 X-Test-Now 헤더를 받아 이용 중, 이용 완료 화면을 만들 수 있음
 * - setup 프로젝트가 kim 으로 한 번 로그인하고, 나머지 테스트는 저장된 로그인 상태로 시작
 */
import { defineConfig, devices } from '@playwright/test'

const PORT = 8097

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['html', { open: 'never' }], ['list']] : [['html', { open: 'never' }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'setup', testMatch: /.*\.setup\.ts/ },
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], storageState: 'playwright/.auth/kim.json' },
      dependencies: ['setup'],
    },
  ],
  webServer: {
    command: `cd meetingroom && ./gradlew bootRun --args="--server.port=${PORT} --app.now=2026-12-10T09:00:00 --app.test-clock=true"`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 180_000,
  },
})
