/*
 * 영상 녹화용 Playwright 설정
 * - 저장소의 playwright.config.ts 를 쓰고 서버 포트, 결과 위치, 녹화 옵션만 바꿈
 * - record.mjs 가 묶음마다 서버를 따로 띄움. 다른 테스트의 예약이 섞이지 않아 화면이 단순해짐
 */
import path from 'node:path'
import { defineConfig } from '@playwright/test'
import base from '../../../../playwright.config'
import './narrate'

const { VIDEO_PORT: port, VIDEO_OUT: out = '', VIDEO_JAR: jar } = process.env
const size = { width: 1280, height: 720 }
const url = `http://localhost:${port}`

export default defineConfig({
  ...base,
  testDir: path.resolve(__dirname, '../../../../e2e'),
  outputDir: path.join(out, 'raw'),
  retries: 0,
  workers: 1,
  timeout: 180_000,
  reporter: [['list'], ['json', { outputFile: path.join(out, 'results.json') }]],
  use: { ...base.use, baseURL: url, locale: 'ko-KR', launchOptions: { args: ['--lang=ko-KR'] }, trace: 'off', screenshot: 'off', video: { mode: 'on', size, show: { actions: { duration: 400, style: { title: 'display:none' } } } } },
  webServer: { command: `java -jar "${jar}" --server.port=${port} --app.now=2026-12-10T09:00:00 --app.test-clock=true`, url, reuseExistingServer: false, timeout: 60_000 },
})
