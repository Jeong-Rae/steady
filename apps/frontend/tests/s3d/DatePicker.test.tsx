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

  return {
    conditions: {},
    prepare: {
      '달력 닫힘': mount,
      '달력 열림': open,
      async '다음 날에 초점'() {
        await open()

        await userEvent.keyboard('{ArrowRight}')
      },
    },
    states: {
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
      열기: () => trigger.click(),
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
