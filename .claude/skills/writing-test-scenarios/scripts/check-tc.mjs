/*
 * TC 문서 검사: 번호 중복, 유형과 단계 값, 빈칸, 요약 표 숫자, 관리 표(04) 누락
 * 실행: 저장소 루트에서 node .claude/skills/writing-test-scenarios/scripts/check-tc.mjs
 */
import { readFileSync } from 'node:fs'

const read = name => readFileSync(`scenarios/${name}`, 'utf8').split('\n')
const cellsOf = line => line.split('|').slice(1, -1).map(cell => cell.trim())
const TYPES = ['Happy', 'Negative', 'Edge']
const errors = []

const sections = new Map()
const summary = []
const seen = new Set()
let heading = ''
for (const line of read('02-requirement-based-tc.md')) {
  if (line.startsWith('## ')) heading = line.slice(3).trim()
  if (!line.startsWith('|')) continue
  const cells = cellsOf(line)
  if (heading === '요약' && /^\d+$/.test(cells[1])) summary.push(cells)
  if (!/^TC-\d+$/.test(cells[0])) continue

  const [id, type, , , , stage] = cells
  if (seen.has(id)) errors.push(`${id}: 번호 중복`)
  seen.add(id)
  if (cells.length !== 6 || cells.some(cell => !cell)) errors.push(`${id}: 칸 6개를 모두 채워야 함`)
  if (!TYPES.includes(type)) errors.push(`${id}: 유형 값 오류 "${type}"`)
  if (!['Unit', 'API', 'E2E'].includes(stage)) errors.push(`${id}: 단계 값 오류 "${stage}"`)
  const count = sections.get(heading) ?? { Happy: 0, Negative: 0, Edge: 0 }
  count[type]++
  sections.set(heading, count)
}
if (seen.size === 0) errors.push('02 문서에서 TC 를 찾지 못함')

const matched = new Set()
for (const [name, ...numbers] of summary) {
  const names = [...sections.keys()].filter(key => name === '합계' || key === name || key.startsWith(`${name} `))
  if (name !== '합계') names.forEach(key => matched.add(key))
  const counts = TYPES.map(type => names.reduce((sum, key) => sum + sections.get(key)[type], 0))
  const actual = [...counts, counts.reduce((a, b) => a + b, 0)].join(', ')
  if (numbers.join(', ') !== actual) errors.push(`요약 ${name}: 표는 ${numbers.join(', ')}, 실제는 ${actual}`)
}
for (const key of sections.keys()) if (!matched.has(key)) errors.push(`요약 표에 없는 절: ${key}`)

const managed = new Set()
for (const line of read('04-tc-management.md')) {
  if (!line.startsWith('|')) continue
  const range = cellsOf(line)[0].match(/^TC-(\d+)(?: ~ TC-(\d+))?$/)
  if (!range) continue
  for (let n = Number(range[1]); n <= Number(range[2] ?? range[1]); n++) {
    const id = `TC-${String(n).padStart(2, '0')}`
    if (managed.has(id)) errors.push(`${id}: 04 관리 표에서 중복`)
    managed.add(id)
  }
}
for (const id of seen) if (!managed.has(id)) errors.push(`${id}: 04 관리 표에 없음`)
for (const id of managed) if (!seen.has(id)) errors.push(`${id}: 02 문서에 없음`)

console.log(errors.length ? errors.join('\n') : `이상 없음, TC ${seen.size}개`)
process.exit(errors.length ? 1 : 0)
