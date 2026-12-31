/*
 * 내 예약 화면 Page Object (3-2 모듈화)
 * - 화면 요소를 찾는 방법과 자주 쓰는 동작을 한곳에 모음
 * - data-testid 가 바뀌면 이 파일만 고치면 됨
 */
import type { Page } from '@playwright/test'

export type FormInput = {
  roomId?: number
  title?: string
  memo?: string
  date?: string
  start?: string
  end?: string
  attendees?: number
}

export class ReservationPage {
  constructor(private readonly page: Page) {}

  readonly list = () => this.page.getByTestId('reservation-list')
  readonly form = () => this.page.getByTestId('reservation-form')
  readonly formMemo = () => this.page.getByTestId('form-memo')
  readonly formAttendees = () => this.page.getByTestId('form-attendees')
  readonly availabilityError = () => this.page.getByTestId('availability-error')
  readonly roomOptions = () => this.page.getByTestId('form-room').getByRole('option')
  readonly formError = () => this.page.getByTestId('form-error')
  readonly cancelDialog = () => this.page.getByTestId('cancel-dialog')

  async goto() {
    await this.page.goto('/')
  }

  item(title: string) {
    return this.page.getByTestId('reservation-item').filter({ hasText: title })
  }

  status(title: string) {
    return this.item(title).getByTestId('reservation-status')
  }

  async openCreate() {
    await this.page.getByTestId('open-create').click()
  }

  async openEdit(title: string) {
    await this.item(title).getByTestId('reservation-edit').click()
  }

  async fillForm(input: FormInput) {
    if (input.roomId !== undefined) await this.page.getByTestId('form-room').selectOption(String(input.roomId))
    if (input.title !== undefined) await this.page.getByTestId('form-title').fill(input.title)
    if (input.memo !== undefined) await this.formMemo().fill(input.memo)
    if (input.date !== undefined) await this.page.getByTestId('form-date').fill(input.date)
    if (input.start !== undefined) await this.page.getByTestId('form-start').fill(input.start)
    if (input.end !== undefined) await this.page.getByTestId('form-end').fill(input.end)
    if (input.attendees !== undefined) await this.formAttendees().fill(String(input.attendees))
  }

  async save() {
    await this.page.getByTestId('form-submit').click()
  }

  async openCancel(title: string) {
    await this.item(title).getByTestId('reservation-cancel').click()
  }

  async cancel(title: string) {
    await this.openCancel(title)
    await this.page.getByTestId('cancel-confirm').click()
  }
}
