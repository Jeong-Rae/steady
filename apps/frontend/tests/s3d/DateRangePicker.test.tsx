import { OverlayProvider } from 'overlay-kit'
import { expect, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { DateRangePicker } from '../../src/s3d/DateRangePicker'
import meta from '../../src/s3d/DateRangePicker/DateRangePicker.meta'
import { testTransitions } from './transitions'

testTransitions(meta, () => {
  const change = vi.fn()
  const button = (name: string | RegExp) => page.getByRole('button', { name })
  const trigger = button('기간 달력 열기')
  const first = button(/1월 5일/)
  const middle = button(/1월 6일/)
  const last = button(/1월 9일/)
  const confirm = button('확인')

  function expectRoundedDate(day: typeof first) {
    const cell = day.element().querySelector('span')!
    const style = getComputedStyle(cell)
    expect(style.borderRadius).toBe(style.getPropertyValue('--radius-m').trim())
    expect(style.backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
  }

  async function mount() {
    await render(
      <OverlayProvider>
        <DateRangePicker
          ids={{ start: 'start', end: 'end' }}
          label="기간"
          value={{ start: '2025-12-15', end: '2026-01-10' }}
          min="2025-12-15"
          max="2026-01-14"
          onChange={change}
        />
      </OverlayProvider>,
    )
  }

  async function open() {
    await mount()
    await trigger.click()
  }

  async function chooseStart() {
    await open()
    await first.click()
  }

  return {
    conditions: {},
    prepare: {
      닫힘: mount,
      열림: open,
      '종료일 대기': chooseStart,
      async '기간 선택'() {
        await chooseStart()
        await last.click()
      },
    },
    states: {
      async 닫힘() {
        await expect.element(trigger).toBeVisible()
        await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
      },
      async 열림() {
        await expect.element(button(/1월 14일/)).toHaveFocus()
        await expect.element(button(/^시작일|^종료일/)).not.toBeInTheDocument()
        await expect.element(button(/1월 1일/)).toHaveAttribute('data-range', 'middle')
      },
      async '종료일 대기'() {
        await expect.element(first).toHaveAttribute('aria-pressed', 'true')
        await expect.element(confirm).toBeDisabled()
      },
      async '기간 선택'() {
        await expect.element(first).toHaveAttribute('data-range', 'start')
        await expect.element(middle).toHaveAttribute('data-range', 'middle')
        await expect.element(last).toHaveAttribute('data-range', 'end')
        await expect.element(confirm).toBeEnabled()
        expectRoundedDate(first)
        expectRoundedDate(last)
      },
      '기간 안의 날짜에 마우스 올림'() {
        expectRoundedDate(middle)
      },
    },
    events: {
      열기: () => trigger.click(),
      '시작일 선택': () => first.click(),
      '종료일 선택': () => last.click(),
      '중간 날짜에 마우스 올림': () => middle.hover(),
      확인: () => confirm.click(),
      Escape: () => userEvent.keyboard('{Escape}'),
    },
    effects: {
      async '이동 범위 제한'() {
        await expect.element(button('다음 달')).toBeDisabled()
        await expect.element(button(/1월 15일/)).toBeDisabled()
      },
      '변경 보류'() {
        expect(change).not.toHaveBeenCalled()
      },
      '두 날짜 전달'() {
        expect(change).toHaveBeenCalledExactlyOnceWith({ start: '2026-01-05', end: '2026-01-09' })
      },
    },
  }
})
