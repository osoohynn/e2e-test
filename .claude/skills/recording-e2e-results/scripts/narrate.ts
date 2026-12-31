/*
 * 녹화할 때만 테스트 동작을 천천히 보여 줌
 * - 글자는 한 글자씩 입력하고, 동작마다 아래쪽에 한국어 설명을 표시
 * - scenes.json 의 key 동작과 확인 결과에는 빨간 네모를 표시
 * - 테스트 코드와 expect 는 그대로 실행하고 결과도 바꾸지 않음
 * - 빨간 네모와 설명은 Playwright 의 page.screencast.showOverlay 로 그림
 * - expect 시점은 Locator 의 비공개 함수 _expect 로 잡음. Playwright 를 올린 뒤 결과 표시가 안 나오면 여기부터 확인
 */
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { chromium, test, type Locator, type Page } from '@playwright/test'

type Check = string | { text: string; box?: string } | null
type Scene = { situation: string; key: string[]; action: string; checks: Check[] }
const { labels, features } = JSON.parse(readFileSync(path.join(__dirname, '../scenes.json'), 'utf8'))
const scenes: Record<string, Scene> = Object.assign({}, ...features.map((f: any) => f.tcs))
const TIME = { situation: 2600, before: 500, keyBefore: 1300, after: 500, keyAfter: 900, check: 2600, letter: 130 }

const escape = (text: string) => text.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!)
const currentScene = () => {
  try {
    return scenes[test.info().title.match(/^TC-\d+/)?.[0] ?? '']
  } catch {
    return undefined
  }
}
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))
const testId = (locator: Locator) => [...String(locator).matchAll(/getByTestId\('([^']+)'\)/g)].at(-1)?.[1] ?? ''

type Box = { x: number; y: number; width: number; height: number } | null
const RED = '#e4002b'
function draw(page: Page, { text, box, tone, list }: { text: string; box?: Box; tone: 'plain' | 'key' | 'check' | 'fail'; list?: string[] }) {
  const red = tone !== 'plain'
  const head = { plain: '', key: '핵심 동작', check: '확인', fail: '실패' }[tone]
  const font = 'font-family:-apple-system,Apple SD Gothic Neo,Noto Sans KR,sans-serif'
  const frame = box && red ? `<div style="position:fixed;left:${box.x - 7}px;top:${box.y - 7}px;width:${box.width + 14}px;height:${box.height + 14}px;box-sizing:border-box;border:5px solid ${RED};border-radius:10px"></div>` : ''
  const options = list && box ? `<div style="position:fixed;left:${box.x - 7}px;top:${box.y + box.height + 12}px;width:${box.width + 14}px;box-sizing:border-box;background:#fff;border:5px solid ${RED};border-radius:10px;padding:10px 14px;${font};font-size:18px;line-height:1.7;color:#111"><div style="font-size:14px;color:#666">회의실 목록에 표시된 내용</div>${list.map(t => `<div>${escape(t)}</div>`).join('')}</div>` : ''
  const caption = `<div style="position:fixed;left:0;right:0;bottom:0;padding:14px 28px;background:${red ? RED : '#111'};color:#fff;${font};font-size:26px;font-weight:600;line-height:1.35">${head ? `<span style="display:inline-block;background:#fff;color:${RED};border-radius:6px;padding:0 10px;margin-right:14px;font-size:20px">${head}</span>` : ''}${escape(text)}</div>`
  return show(page, frame + options + caption)
}

// 설명은 다음 설명이 나올 때까지 남겨 둠. 마지막 확인 장면이 영상 끝까지 보임
const current = new WeakMap<Page, { dispose(): Promise<void> }>()
async function show(page: Page, html: string) {
  const previous = current.get(page)
  current.set(page, await page.screencast.showOverlay(html))
  await previous?.dispose()
}

const created = new WeakMap<Page, number>()
const opened = new WeakSet<Page>()
const checkCount = new WeakMap<object, number>()
const note = (type: string, description: string) => {
  const list = test.info().annotations
  const found = list.find(a => a.type === type)
  if (found) found.description = description
  else list.push({ type, description })
}

function patch(page: Page) {
  const context = Object.getPrototypeOf(page.context())
  const newPage = context.newPage
  context.newPage = async function (...args: unknown[]) {
    const result = await newPage.apply(this, args)
    created.set(result, Date.now())
    return result
  }

  const pageProto = Object.getPrototypeOf(page)
  const goto = pageProto.goto
  pageProto.goto = async function (this: Page, ...args: unknown[]) {
    const scene = currentScene()
    const response = await goto.apply(this, args)
    if (!scene) return response
    await this.getByTestId('open-create').waitFor()
    await this.waitForLoadState('networkidle')
    const first = !opened.has(this)
    if (first) {
      opened.add(this)
      note('trim', String(Date.now() - (created.get(this) ?? Date.now())))
    }
    await draw(this, { text: first ? scene.situation : '목록을 새로 불러옴', tone: 'plain' })
    await sleep(first ? TIME.situation : 900)
    return response
  }

  const proto = Object.getPrototypeOf(page.locator('x'))
  const { fill, click, selectOption, pressSequentially, _expect } = proto

  const act = async (locator: Locator, value: string | undefined, describe: (label: string) => string, run: () => Promise<unknown>) => {
    const scene = currentScene()
    if (!scene) return run()
    const id = testId(locator)
    const isKey = scene.key.includes(id) || (value !== undefined && scene.key.includes(`${id}=${value}`))
    const page = locator.page()
    const caption = async (box: Box) => draw(page, { text: isKey ? scene.action : describe(labels[id] ?? id), box, tone: isKey ? 'key' : 'plain' })
    await caption(await locator.boundingBox())
    await sleep(isKey ? TIME.keyBefore : TIME.before)
    // 누른 버튼은 팝업과 함께 사라질 수 있어, 빈자리에 네모가 남지 않게 누르기 직전에 지움
    if (isKey && value === undefined) await caption(null)
    const result = await run()
    // 입력 뒤 오류 문구가 생기면 칸이 움직이므로 네모를 다시 맞춤
    if (isKey && value !== undefined) {
      await sleep(250)
      await caption(await locator.boundingBox())
    }
    await sleep(isKey ? TIME.keyAfter : TIME.after)
    return result
  }

  proto.click = function (this: Locator, ...args: unknown[]) {
    return act(this, undefined, label => `${label} 누름`, () => click.apply(this, args))
  }
  proto.selectOption = function (this: Locator, value: string, ...rest: unknown[]) {
    return act(this, String(value), label => `${label} 선택`, () => selectOption.call(this, value, ...rest))
  }
  proto.pressSequentially = function (this: Locator, text: string, options?: object) {
    return act(this, text, label => `${label} 입력`, () => pressSequentially.call(this, text, currentScene() ? { delay: text.length > 60 ? 25 : TIME.letter, ...options } : options))
  }
  proto.fill = function (this: Locator, value: string, ...rest: unknown[]) {
    const shown = value.trim() ? `: ${value}` : value ? `: 공백 ${value.length}칸` : ' 비움'
    return act(this, value, label => `${label}${value ? ' 입력' : ''}${shown}`, async () => {
      const type = currentScene() ? await this.getAttribute('type') : 'date'
      // 날짜와 시간 칸은 브라우저마다 키 입력 순서가 달라 한 번에 넣음
      if (!value || type === 'date' || type === 'time') return fill.call(this, value, ...rest)
      await fill.call(this, '', ...rest)
      await pressSequentially.call(this, value, { delay: TIME.letter })
    })
  }

  proto._expect = async function (this: Locator, expression: string, options: { isNot: boolean }) {
    const result = await _expect.call(this, expression, options)
    const scene = currentScene()
    if (!scene) return result
    const info = test.info()
    const index = checkCount.get(info) ?? 0
    checkCount.set(info, index + 1)
    note('checks', String(index + 1))
    const failed = result.matches === options.isNot
    const check = scene.checks[index]
    if (!check && !failed) return result

    const page = this.page()
    const text = typeof check === 'string' ? check : check?.text ?? '기대한 결과와 다름'
    let target: Locator = this
    let list: string[] | undefined
    if (check && typeof check === 'object' && check.box) target = page.getByTestId(check.box)
    else if (String(this).includes(`getByRole('option')`)) {
      target = page.getByTestId('form-room')
      list = await target.getByRole('option').allTextContents()
    } else if (!(await this.first().isVisible())) {
      // 사라진 버튼은 그 버튼이 있던 예약 한 줄을 표시
      const selector: string = (this as any)._selector
      target = page.locator(selector.slice(0, selector.lastIndexOf(' >> ')) || 'body')
    }
    const box = (await target.first().isVisible()) ? await target.first().boundingBox() : null
    await draw(page, { text, box, list, tone: failed ? 'fail' : 'check' })
    await sleep(TIME.check)
    return result
  }
}

const launch = chromium.launch
let patched = false
chromium.launch = async function (...args) {
  const browser = await launch.apply(this, args)
  if (!patched) {
    patched = true
    const context = await browser.newContext()
    patch(await context.newPage())
    await context.close()
  }
  return browser
}
