import { OverlayProvider } from 'overlay-kit'
import { expect, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { DatePicker } from '../../src/s3d/DatePicker'
import meta from '../../src/s3d/DatePicker/DatePicker.meta'
import { testTransitions } from './transitions'

testTransitions(meta, () => {
  const trigger = page.getByRole('button', { name: '시작일 달력 열기' })
  const selected = page.getByRole('button', { name: /2월 29일/ })
  const next = page.getByRole('button', { name: /3월 1일/ })
  const heading = page.getByRole('button', { name: '2024년 2월', exact: true })
  const month = page.getByRole('spinbutton', { name: '월' })
  const change = vi.fn()

  async function mount() {
    await render(
      <OverlayProvider>
        <DatePicker id="start" label="시작일" min="2024-02-29" max="2024-03-01" value="2024-02-29" onChange={change} />
      </OverlayProvider>,
    )
  }

  async function open() {
    await mount()

    await trigger.click()

    await expect.element(selected).toHaveFocus()
  }

  async function openWheels() {
    await open()

    await heading.click()
    month.element().focus()
  }

  return {
    conditions: {},
    prepare: {
      '달력 닫힘': mount,
      '달력 열림': open,
      '연월 선택': openWheels,
      async '확인 대기'() {
        await open()

        await userEvent.keyboard('{ArrowRight}{Enter}')
      },
      async '다음 달 탐색'() {
        await openWheels()

        await userEvent.keyboard('{ArrowDown}')
      },
      async '다음 날에 초점'() {
        await open()

        await userEvent.keyboard('{ArrowRight}')
      },
    },
    states: {
      async '확인 대기'() {
        await expect.element(next).toHaveAttribute('aria-pressed', 'true')
        await expect.element(page.getByRole('dialog')).toHaveAccessibleDescription('2024-03-01')
      },
      async '연월 선택'() {
        await expect.element(page.getByRole('spinbutton', { name: '연도' })).toHaveAttribute('aria-valuenow', '2024')
        await expect.element(month).toHaveAttribute('aria-valuenow', '2')
      },
      async '다음 달 탐색'() {
        await expect.element(month).toHaveAttribute('aria-valuenow', '3')
        await expect.element(month).toHaveFocus()
      },
      async '달력 닫힘'() {
        await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
        await expect.element(trigger).toBeVisible()
      },
      async '달력 열림'() {
        await expect.element(selected).toHaveFocus()
        await expect.element(selected).toHaveAttribute('aria-pressed', 'true')
      },
      async '다음 날에 초점'() {
        await expect.element(next).toHaveFocus()
        await expect.element(next).toHaveAttribute('aria-pressed', 'false')
      },
    },
    events: {
      닫기: () => page.getByRole('button', { name: '닫기' }).click(),
      확인: () => page.getByRole('button', { name: '확인' }).click(),
      열기: () => trigger.click(),
      '연월 클릭': () => heading.click(),
      '월 휠에서 ArrowDown': () => userEvent.keyboard('{ArrowDown}'),
      ArrowRight: () => userEvent.keyboard('{ArrowRight}'),
      Escape: () => userEvent.keyboard('{Escape}'),
      Enter: () => userEvent.keyboard('{Enter}'),
    },
    effects: {
      async '범위 밖 선택 차단'() {
        await expect.element(page.getByRole('button', { name: /2월 28일/ })).toBeDisabled()
        await expect.element(page.getByRole('button', { name: '이전 달' })).toBeDisabled()
      },
      '선택 유지'() {
        expect(change).not.toHaveBeenCalled()
      },
      async '날짜 전달과 초점 복원'() {
        expect(change).toHaveBeenCalledExactlyOnceWith('2024-03-01')
        await expect.element(trigger).toHaveFocus()
      },
    },
  }
})
