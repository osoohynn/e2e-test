/*
 * E2E 테스트를 녹화하고 영상 하나로 정리
 * - 실행: 저장소 루트에서 node .claude/skills/recording-e2e-results/scripts/record.mjs [테스트 파일...]
 * - 자막은 Chromium 으로 그린 이미지를 씀. ffmpeg 에 글자 필터가 없는 환경에서도 한글이 나옴
 */
import { execFile, execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { promisify } from 'node:util'
import { chromium } from '@playwright/test'

const run = promisify(execFile)
const root = path.resolve(import.meta.dirname, '../../../..')
const out = path.join(root, 'build/e2e-video')
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim()
const NO_SCREEN = ['api.spec.ts']
const LABEL = { passed: '통과', failed: '실패', skipped: '건너뜀' }
const escape = text => text.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])

rmSync(out, { recursive: true, force: true })
mkdirSync(path.join(out, 'clips'), { recursive: true })
const commit = git('rev-parse', 'HEAD')
const dirty = git('status', '--porcelain') !== ''

const played = spawnSync('npx', ['playwright', 'test', '--config', path.join(import.meta.dirname, 'video.config.ts'), ...process.argv.slice(2)], { cwd: root, stdio: 'inherit' })
const report = JSON.parse(readFileSync(path.join(out, 'results.json'), 'utf8'))

const tests = []
const collect = (suite, group) => {
  for (const spec of suite.specs ?? []) {
    for (const t of spec.tests) {
      if (t.projectName === 'setup') continue
      const result = t.results.at(-1)
      const status = t.status === 'skipped' || !result ? 'skipped' : result.status === 'passed' ? 'passed' : 'failed'
      const file = path.basename(spec.file)
      const video = NO_SCREEN.includes(file) ? undefined : result?.attachments.find(a => a.name === 'video')?.path
      tests.push({ title: spec.title, group, file, line: spec.line, status, video })
    }
  }
  for (const child of suite.suites ?? []) collect(child, child.title)
}
report.suites.forEach(suite => collect(suite, suite.title))
tests.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line)
if (tests.length === 0) throw new Error('실행된 테스트가 없습니다. 위 Playwright 출력을 확인해 주세요.')

const count = status => tests.filter(t => t.status === status).length
const totals = { total: tests.length, passed: count('passed'), failed: count('failed'), skipped: count('skipped') }
const ok = played.status === 0
const stamp = new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Seoul' }).slice(0, 16)
const source = `커밋 ${commit.slice(0, 7)}${dirty ? ' (커밋하지 않은 변경 포함)' : ''}`
const headline = `전체 ${totals.total}개, 통과 ${totals.passed}개, 실패 ${totals.failed}개, 건너뜀 ${totals.skipped}개`

const css = `*{box-sizing:border-box}body{margin:0;width:1280px;height:800px;background:#111827;color:#f9fafb;font-family:-apple-system,"Apple SD Gothic Neo","Noto Sans CJK KR","Malgun Gothic",sans-serif}
.bar{height:80px;padding:0 28px;display:flex;align-items:center;gap:16px;font-size:24px}.bar span:last-child{margin-left:auto;color:#9ca3af;font-size:18px;white-space:nowrap}
.title{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.badge{padding:4px 14px;border-radius:99px;font-size:18px;white-space:nowrap}
.passed{background:#15803d}.failed{background:#b91c1c}.skipped{background:#6b7280}
main{padding:36px 48px}h1{margin:0 0 8px;font-size:34px}p{margin:0 0 6px;font-size:20px;color:#d1d5db}
ul{columns:2;column-gap:32px;list-style:none;padding:0;margin:20px 0 0;font-size:15px}li{display:flex;gap:8px;padding:4px 0;break-inside:avoid}li .badge{font-size:12px;padding:1px 8px;align-self:flex-start}`
const row = t => `<li><span class="badge ${t.status}">${LABEL[t.status]}</span><span>${escape(t.title)}${t.video ? '' : ' (영상 없음)'}</span></li>`

const shown = tests.filter(t => t.video)
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
const draw = async (name, body) => {
  await page.setContent(`<style>${css}</style>${body}`)
  await page.screenshot({ path: path.join(out, 'clips', `${name}.png`) })
}
// 한 화면에 들어가는 만큼 요약을 나눔
const PER_PAGE = 36
const cards = []
for (let i = 0; i < tests.length; i += PER_PAGE) {
  const name = `summary-${cards.length}`
  await draw(name, `<main><h1>E2E 테스트 결과</h1><p>${headline}</p><p>${stamp}, ${source}</p><ul>${tests.slice(i, i + PER_PAGE).map(row).join('')}</ul></main>`)
  cards.push(name)
}
for (const [i, t] of shown.entries()) {
  await draw(`test-${i}`, `<div class="bar"><span class="badge ${t.status}">${LABEL[t.status]}</span><span class="title">${escape(t.title)}</span><span>${escape(t.group)} ${i + 1} / ${shown.length}</span></div>`)
}
await browser.close()

const encode = ['-r', '25', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24', '-pix_fmt', 'yuv420p', '-an']
const ffmpeg = (...args) => run('ffmpeg', ['-y', '-loglevel', 'error', ...args], { cwd: path.join(out, 'clips'), maxBuffer: 1 << 24 })
const jobs = [
  ...cards.map(name => () => ffmpeg('-loop', '1', '-t', '5', '-i', `${name}.png`, ...encode, `${name}.mp4`)),
  ...shown.map((t, i) => () => ffmpeg('-i', `test-${i}.png`, '-i', t.video,
    '-filter_complex', '[1:v]fps=25,scale=1280:720,tpad=stop_mode=clone:stop_duration=1[v];[0:v][v]overlay=0:80,format=yuv420p', ...encode, `test-${i}.mp4`)),
]
await Promise.all(Array.from({ length: 4 }, async () => {
  while (jobs.length) await jobs.shift()()
}))

const parts = [...cards, ...shown.map((_, i) => `test-${i}`)]
writeFileSync(path.join(out, 'clips/list.txt'), parts.map(name => `file '${name}.mp4'`).join('\n'))
await ffmpeg('-f', 'concat', '-safe', '0', '-i', 'list.txt', '-c', 'copy', '-movflags', '+faststart', '../e2e-results.mp4')
const probe = async file => Number((await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file])).stdout)
const seconds = Math.round(await probe(path.join(out, 'e2e-results.mp4')))

// 확인용 모음 이미지: 요약과 테스트마다 마지막 화면 한 장
await Promise.all(parts.map((name, i) => ffmpeg('-sseof', '-0.5', '-i', `${name}.mp4`, '-frames:v', '1', '-vf', 'scale=480:300', `check-${String(i).padStart(3, '0')}.png`)))
await ffmpeg('-framerate', '1', '-i', 'check-%03d.png', '-frames:v', '1', '-vf', `tile=4x${Math.ceil(parts.length / 4)}`, '../check.png')

const table = tests.map(t => `| ${t.file} | ${t.title.replaceAll('|', '\\|')} | ${LABEL[t.status]} | ${t.video ? '있음' : '없음'} |`)
writeFileSync(path.join(out, 'summary.md'), `${headline}\n\n- 실행 시각: ${stamp} (한국 시간)\n- ${source}\n- 영상 길이: ${seconds}초\n\n| 파일 | 테스트 | 결과 | 영상 |\n|---|---|---|---|\n${table.join('\n')}\n`)
writeFileSync(path.join(out, 'manifest.json'), JSON.stringify({ commit, dirty, stamp, ok, ...totals, recorded: shown.length, seconds }, null, 2))
console.log(`\n${headline}\n영상 ${seconds}초: ${path.join(out, 'e2e-results.mp4')}`)
if (!ok) console.log('실패한 테스트가 있거나 실행이 끝까지 되지 않았습니다. 위 출력을 확인해 주세요.')
process.exit(ok ? 0 : 1)
