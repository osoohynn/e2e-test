/*
 * 회의실 예약 화면 동작
 * - FR-02 내 예약 목록, FR-01 등록, FR-03 변경, FR-04 취소, FR-05 취소 확인 팝업
 * - FR-07 상태에 따라 변경, 취소 버튼을 보이거나 숨김 (서버 응답의 canChange, canCancel)
 * - FR-09 날짜, 시간, 사용 인원을 바꾸면 회의실 목록에 예약 가능 여부 표시
 * - NFR-03 상태는 색과 글자로 함께 표시, NFR-04 실패하면 기존 정보를 두고 오류 문구 표시
 */
const $ = sel => document.querySelector(sel)
const show = (el, on) => { el.hidden = !on }
let rooms = []
let editing = null
let canceling = null
let availabilitySeq = 0

async function api(method, url, body) {
  const res = await fetch(url, { method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined })
  const text = await res.text()
  const data = text ? JSON.parse(text) : null
  if (!res.ok) throw Object.assign(new Error(data?.message || '요청을 처리하지 못했습니다.'), { status: res.status })
  return data
}

function setError(sel, message) {
  const el = $(sel)
  el.textContent = message || ''
  show(el, Boolean(message))
}

const pad = n => String(n).padStart(2, '0')
const when = r => `${r.startAt.slice(0, 10)} ${r.startAt.slice(11, 16)} ~ ${r.endAt.slice(11, 16)}`

async function start() {
  try {
    const me = await api('GET', '/api/me')
    await openApp(me)
  } catch {
    show($('#login-view'), true)
    show($('#app-view'), false)
  }
}

async function openApp(me) {
  $('[data-testid=me-name]').textContent = `${me.name} (${me.username})`
  show($('#login-view'), false)
  show($('#app-view'), true)
  rooms = await api('GET', '/api/rooms')
  $('[data-testid=form-room]').innerHTML = rooms.map(r => `<option value="${r.id}">${r.name} (${r.capacity}명)</option>`).join('')
  await loadList()
}

async function loadList() {
  try {
    const list = await api('GET', '/api/reservations')
    setError('[data-testid=list-error]', '')
    show($('[data-testid=empty]'), list.length === 0)
    $('[data-testid=reservation-list]').innerHTML = list.map(r => `
      <li class="item" data-testid="reservation-item" data-id="${r.id}">
        <div class="main">
          <div class="title" data-testid="reservation-title"></div>
          <div class="meta">${r.roomName} · ${when(r)}</div>
        </div>
        <span class="badge ${r.status}" data-testid="reservation-status">${r.statusLabel}</span>
        ${r.canChange ? '<button type="button" data-testid="reservation-edit">변경</button>' : ''}
        ${r.canCancel ? '<button type="button" data-testid="reservation-cancel">취소</button>' : ''}
      </li>`).join('')
    list.forEach(r => {
      const li = $(`[data-testid=reservation-item][data-id="${r.id}"]`)
      li.querySelector('[data-testid=reservation-title]').textContent = r.title
      li.querySelector('[data-testid=reservation-edit]')?.addEventListener('click', () => openForm(r))
      li.querySelector('[data-testid=reservation-cancel]')?.addEventListener('click', () => openCancel(r))
    })
  } catch (e) {
    setError('[data-testid=list-error]', e.message)
  }
}

function showAvailability(list) {
  for (const option of $('[data-testid=form-room]').options) {
    const room = rooms.find(r => r.id === Number(option.value))
    const found = list.find(a => a.roomId === room.id)
    option.textContent = `${room.name} (${room.capacity}명)${found ? ` · ${found.label}` : ''}`
  }
}

// 입력이 빠르게 바뀌면 늦게 온 이전 응답은 버림
async function loadAvailability() {
  const f = $('#reservation-form')
  const seq = ++availabilitySeq
  showAvailability([])
  setError('[data-testid=availability-error]', '')
  if (![f.date, f.start, f.end, f.attendees].every(input => input.value && !input.validity.rangeUnderflow)) return
  const query = new URLSearchParams({ startAt: `${f.date.value}T${f.start.value}:00`, endAt: `${f.date.value}T${f.end.value}:00`, attendees: f.attendees.value })
  if (editing) query.set('exceptReservationId', editing.id)
  try {
    const list = await api('GET', `/api/rooms/availability?${query}`)
    if (seq === availabilitySeq) showAvailability(list)
  } catch (e) {
    // 저장 오류가 이미 보이면 같은 문구를 두 번 보이지 않음
    if (seq === availabilitySeq && $('[data-testid=form-error]').hidden) setError('[data-testid=availability-error]', e.message)
  }
}

function openForm(r) {
  editing = r
  const f = $('#reservation-form')
  $('#form-title').textContent = r ? '예약 변경' : '예약 등록'
  const tomorrow = new Date(Date.now() + 86400000)
  f.roomId.value = r ? r.roomId : rooms[0]?.id
  f.title.value = r ? r.title : ''
  f.memo.value = r ? r.memo : ''
  f.date.value = r ? r.startAt.slice(0, 10) : `${tomorrow.getFullYear()}-${pad(tomorrow.getMonth() + 1)}-${pad(tomorrow.getDate())}`
  f.start.value = r ? r.startAt.slice(11, 16) : '10:00'
  f.end.value = r ? r.endAt.slice(11, 16) : '11:00'
  f.attendees.value = r ? r.attendees : 1
  setError('[data-testid=form-error]', '')
  loadAvailability()
  $('#form-dialog').showModal()
}

function openCancel(r) {
  canceling = r
  $('[data-testid=cancel-target]').textContent = `${r.title}, ${r.roomName}, ${when(r)}`
  setError('[data-testid=cancel-error]', '')
  $('#cancel-dialog').showModal()
}

$('#login-form').addEventListener('submit', async e => {
  e.preventDefault()
  const f = e.target
  try {
    const me = await api('POST', '/api/login', { username: f.username.value.trim(), password: f.password.value })
    setError('[data-testid=login-error]', '')
    await openApp(me)
  } catch (err) {
    setError('[data-testid=login-error]', err.message)
  }
})

$('[data-testid=logout]').addEventListener('click', async () => {
  await api('POST', '/api/logout')
  location.reload()
})

$('[data-testid=open-create]').addEventListener('click', () => openForm(null))
$('[data-testid=form-close]').addEventListener('click', () => $('#form-dialog').close())

for (const name of ['date', 'start', 'end', 'attendees']) {
  $('#reservation-form').elements[name].addEventListener('input', () => {
    setError('[data-testid=form-error]', '')
    loadAvailability()
  })
}

$('#reservation-form').addEventListener('submit', async e => {
  e.preventDefault()
  const f = e.target
  const body = { roomId: Number(f.roomId.value), title: f.title.value, memo: f.memo.value, startAt: `${f.date.value}T${f.start.value}:00`, endAt: `${f.date.value}T${f.end.value}:00`, attendees: Number(f.attendees.value) }
  try {
    if (editing) await api('PUT', `/api/reservations/${editing.id}`, body)
    else await api('POST', '/api/reservations', body)
    $('#form-dialog').close()
    await loadList()
  } catch (err) {
    setError('[data-testid=availability-error]', '')
    setError('[data-testid=form-error]', err.message)
  }
})

$('[data-testid=cancel-close]').addEventListener('click', () => $('#cancel-dialog').close())
$('[data-testid=cancel-confirm]').addEventListener('click', async () => {
  try {
    await api('POST', `/api/reservations/${canceling.id}/cancel`)
    $('#cancel-dialog').close()
    await loadList()
  } catch (err) {
    setError('[data-testid=cancel-error]', err.message)
  }
})

start()
