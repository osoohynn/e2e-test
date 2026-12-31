/*
 * 영상 녹화용 Playwright 설정
 * - 저장소의 playwright.config.ts 를 그대로 쓰고 녹화 옵션과 결과 위치만 바꿈
 * - 하나씩 실행해야 방금 만든 예약이 목록 맨 위에 옴. 병렬이면 다른 테스트의 예약에 밀려 화면에 안 보임
 */
import path from 'node:path'
import { defineConfig } from '@playwright/test'
import base from '../../../../playwright.config'

const root = path.resolve(__dirname, '../../../..')
const out = path.join(root, 'build/e2e-video')
const size = { width: 1280, height: 720 }

export default defineConfig({
  ...base,
  testDir: path.join(root, 'e2e'),
  outputDir: path.join(out, 'raw'),
  retries: 0,
  workers: 1,
  timeout: 60_000,
  reporter: [['list'], ['json', { outputFile: path.join(out, 'results.json') }]],
  use: { ...base.use, trace: 'off', video: { mode: 'on', size, show: { actions: { duration: 500 } } } },
  webServer: { ...(base.webServer as object), cwd: root } as typeof base.webServer,
})
