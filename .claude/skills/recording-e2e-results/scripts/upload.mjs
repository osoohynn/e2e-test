/*
 * 정리한 영상을 GitHub Release 로 업로드
 * - 실행: 저장소 루트에서 node .claude/skills/recording-e2e-results/scripts/upload.mjs
 * - 영상과 커밋이 서로 맞을 때만 올림. 맞지 않으면 이유를 출력하고 멈춤
 */
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '../../../..')
const out = path.join(root, 'build/e2e-video')
const video = path.join(out, 'e2e-results.mp4')
const run = (command, ...args) => execFileSync(command, args, { cwd: root, encoding: 'utf8' }).trim()
const stop = reason => {
  console.error(`업로드를 멈췄습니다. ${reason}`)
  process.exit(1)
}

if (!existsSync(video) || !existsSync(path.join(out, 'manifest.json'))) stop('영상이 없습니다. record.mjs 를 먼저 실행해 주세요.')
const manifest = JSON.parse(readFileSync(path.join(out, 'manifest.json'), 'utf8'))
const changes = run('git', 'status', '--porcelain')
if (changes) stop(`커밋하지 않은 변경이 있습니다.\n${changes}`)
if (manifest.dirty) stop('커밋하지 않은 변경이 있는 상태로 녹화한 영상입니다. 다시 녹화해 주세요.')
if (manifest.commit !== run('git', 'rev-parse', 'HEAD')) stop('녹화한 커밋과 현재 커밋이 다릅니다. 다시 녹화해 주세요.')
run('git', 'fetch', 'origin')
if (!run('git', 'branch', '-r', '--contains', manifest.commit)) stop('현재 커밋이 원격 저장소에 없습니다. 푸시가 필요합니다.')

const tag = `e2e-video-${manifest.stamp.replace(/[-:]/g, '').replace(' ', '-')}`
const title = `E2E 테스트 영상 ${manifest.stamp} (통과 ${manifest.passed}, 실패 ${manifest.failed}, 건너뜀 ${manifest.skipped})`
console.log(run('gh', 'release', 'create', tag, video, '--target', manifest.commit, '--prerelease', '--latest=false', '--title', title, '--notes-file', path.join(out, 'summary.md')))

const [asset] = JSON.parse(run('gh', 'release', 'view', tag, '--json', 'assets')).assets
const bytes = readFileSync(video)
if (asset?.size !== bytes.length) stop(`올라간 파일 크기가 다릅니다. 릴리스 ${tag} 를 확인해 주세요.`)
const digest = `sha256:${createHash('sha256').update(bytes).digest('hex')}`
if (asset.digest && asset.digest !== digest) stop(`올라간 파일 내용이 다릅니다. 릴리스 ${tag} 를 확인해 주세요.`)
console.log(`업로드 확인 완료: ${asset.url}`)
