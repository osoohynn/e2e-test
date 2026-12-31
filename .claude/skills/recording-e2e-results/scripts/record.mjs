/*
 * E2E 테스트를 녹화해 기능별 페이지를 만듦
 * - 실행: 저장소 루트에서 node .claude/skills/recording-e2e-results/scripts/record.mjs [기능 key...]
 * - 결과: build/e2e-video/pages/<기능 key>/ 에 index.html, TC 별 mp4 와 표지 이미지
 */
import { execFile, execFileSync, spawn } from 'node:child_process'
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { promisify } from 'node:util'
import { buildPage } from './page.mjs'

const run = promisify(execFile)
const root = path.resolve(import.meta.dirname, '../../../..')
const out = path.join(root, 'build/e2e-video')
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim()
const { features } = JSON.parse(readFileSync(path.join(import.meta.dirname, '../scenes.json'), 'utf8'))
const only = process.argv.slice(2)
const unknown = only.filter(key => !features.some(f => f.key === key))
if (unknown.length) throw new Error(`없는 기능: ${unknown.join(', ')}. 사용 가능: ${features.map(f => f.key).join(', ')}`)
const targets = features.filter(f => only.length === 0 || only.includes(f.key))
const problems = []

// 묶음 하나가 서버 하나를 씀. 너무 크면 느리고 목록에 다른 예약이 쌓임
const SHARD = 3
const shards = targets.flatMap(feature => {
  const ids = [...readFileSync(path.join(root, 'e2e', feature.spec), 'utf8').matchAll(/test\('(TC-\d+) /g)].map(m => m[1])
  for (const id of ids) if (!feature.tcs[id]) problems.push(`${id}: scenes.json 에 설명 없음, 영상에서 빠짐`)
  for (const id of Object.keys(feature.tcs)) if (!ids.includes(id)) problems.push(`${id}: ${feature.spec} 에 테스트 없음`)
  const known = ids.filter(id => feature.tcs[id])
  return Array.from({ length: Math.ceil(known.length / SHARD) }, (_, i) => ({ feature, ids: known.slice(i * SHARD, (i + 1) * SHARD) }))
})

rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })
execFileSync('./gradlew', ['bootJar', '-q'], { cwd: path.join(root, 'meetingroom'), stdio: 'inherit' })
const libs = path.join(root, 'meetingroom/build/libs')
const built = readdirSync(libs).find(name => name.endsWith('.jar') && !name.endsWith('-plain.jar'))
const jar = path.join(out, 'app.jar')
copyFileSync(path.join(libs, built), jar)
const commit = git('rev-parse', '--short', 'HEAD')
const dirty = git('status', '--porcelain', '--', 'e2e', 'meetingroom') !== ''
const stamp = new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Seoul' }).slice(0, 16)

const results = new Map()
await Promise.all(shards.map(({ feature, ids }, i) => new Promise((resolve, reject) => {
  // 로그인 상태 파일이 묶음끼리 섞이지 않게 실행 폴더를 나눔
  const dir = path.join(out, 'shards', `${i}-${feature.key}`)
  mkdirSync(dir, { recursive: true })
  const child = spawn(path.join(root, 'node_modules/.bin/playwright'),
    ['test', '--config', path.join(import.meta.dirname, 'video.config.ts'), '--grep', `(${ids.join('|')}) |kim 로그인`, `(${feature.spec}|auth.setup.ts)`],
    { cwd: dir, env: { ...process.env, VIDEO_PORT: String(8110 + i), VIDEO_OUT: dir, VIDEO_JAR: jar } })
  let log = ''
  child.stdout.on('data', data => { log += data })
  child.stderr.on('data', data => { log += data })
  child.on('error', reject)
  child.on('close', code => {
    writeFileSync(path.join(dir, 'log.txt'), log)
    console.log(`${feature.name} ${ids[0]} ~ ${ids.at(-1)}: ${code === 0 ? '통과' : `실패\n${log}`}`)
    let report
    try {
      report = JSON.parse(readFileSync(path.join(dir, 'results.json'), 'utf8'))
    } catch {
      problems.push(`${feature.name}: 결과 파일 없음, ${dir}/log.txt 확인`)
      return resolve()
    }
    const collect = suite => {
      for (const spec of suite.specs ?? []) {
        const id = spec.title.match(/^TC-\d+/)?.[0]
        const result = spec.tests[0]?.results.at(-1)
        if (!id || !result) continue
        const notes = Object.fromEntries((result.annotations ?? spec.tests[0].annotations).map(a => [a.type, Number(a.description)]))
        results.set(id, { title: spec.title.slice(id.length + 1), status: result.status, video: result.attachments.find(a => a.name === 'video')?.path, ...notes })
        const expected = feature.tcs[id].checks.length
        if (result.status === 'passed' && notes.checks !== expected) problems.push(`${id}: 테스트의 확인은 ${notes.checks ?? 0}개, scenes.json 의 checks 는 ${expected}개`)
      }
      suite.suites?.forEach(collect)
    }
    report.suites.forEach(collect)
    resolve()
  })
})))

const ffmpeg = (...args) => run('ffmpeg', ['-y', '-loglevel', 'error', ...args])
const seconds = async file => Number((await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file])).stdout)
const jobs = []
for (const feature of targets) {
  const dir = path.join(out, 'pages', feature.key)
  mkdirSync(dir, { recursive: true })
  for (const id of Object.keys(feature.tcs)) {
    const result = results.get(id)
    if (!result?.video) {
      problems.push(`${id}: 영상 없음`)
      continue
    }
    jobs.push(async () => {
      const name = path.join(dir, id.toLowerCase())
      await ffmpeg('-ss', String(Math.max(0, (result.trim ?? 0) / 1000)), '-i', result.video, '-vf', 'fps=25,tpad=stop_mode=clone:stop_duration=0.6',
        '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p', '-an', '-movflags', '+faststart', `${name}.mp4`)
      result.seconds = Math.round(await seconds(`${name}.mp4`))
      // 표지는 마지막 확인 장면
      await ffmpeg('-sseof', '-1.8', '-i', `${name}.mp4`, '-frames:v', '1', '-q:v', '4', `${name}.jpg`)
      // 확인용: 영상 전체를 고르게 6장
      await ffmpeg('-i', `${name}.mp4`, '-vf', `fps=6/${result.seconds},scale=480:-1,tile=6x1`, '-frames:v', '1', path.join(out, `check-${feature.key}-${id}.png`))
    })
  }
}
await Promise.all(Array.from({ length: 5 }, async () => {
  while (jobs.length) await jobs.shift()()
}))
for (const feature of targets) {
  const tests = Object.entries(feature.tcs).flatMap(([id, scene]) => (results.get(id)?.seconds ? [{ ...results.get(id), ...scene, id }] : []))
  if (tests.length) writeFileSync(path.join(out, 'pages', feature.key, 'index.html'), buildPage({ feature, tests, stamp, commit, dirty }))
  await ffmpeg('-pattern_type', 'glob', '-i', path.join(out, `check-${feature.key}-*.png`), '-vf', `tile=1x${tests.length || 1}`, '-frames:v', '1', path.join(out, `check-${feature.key}.png`))
}

const failed = [...results].filter(([, r]) => r.status !== 'passed').map(([id]) => id)
console.log(`\n녹화 ${results.size}개, 통과 ${results.size - failed.length}개, 실패 ${failed.length}개${failed.length ? ` (${failed.join(', ')})` : ''}`)
console.log(`페이지: ${path.join(out, 'pages')}\n확인용 이미지: ${out}/check-<기능 key>.png`)
if (problems.length) console.log(`확인 필요\n- ${problems.join('\n- ')}`)
process.exit(failed.length || problems.length ? 1 : 0)
