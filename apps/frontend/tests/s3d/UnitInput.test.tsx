import { expect, vi } from 'vitest'
import { commands, page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { UnitInput } from '../../src/s3d/UnitInput'
import meta from '../../src/s3d/UnitInput/UnitInput.meta'
import { testTransitions } from './transitions'

testTransitions(meta, () => {
  const input = page.getByLabelText('금액')
  const field = () => input.element().parentElement!
  const change = vi.fn()
  let value: string | undefined

  async function mount() {
    await render(<UnitInput aria-label="금액" unit="원" value={value} onChange={change} />)
  }

  return {
    conditions: {
      '강제 색상': () => commands.emulateMedia({ forcedColors: 'active' }),
      '상위에서 value 유지'() {
        value = '10'
      },
    },

    prepare: {
      '빈 입력란': mount,
      '값 표시': mount,
    },

    states: {
      async '빈 입력란'() {
        await expect.element(input).toHaveValue('')
        await expect.element(input).not.toHaveFocus()
        await expect.element(field()).toHaveStyle('outline-style: none')
        await expect.element(page.getByText('원')).toBeVisible()
      },

      async '전체 초점 표시'() {
        await expect.element(input).toHaveFocus()
        await expect.element(field()).toHaveStyle('outline-style: solid')
      },

      async '값 표시'() {
        await expect.element(input).toHaveValue(value ?? '100')
        await expect.element(page.getByText('원')).toBeVisible()
      },
    },

    events: {
      '초점 진입': () => input.element().focus(),
      '숫자 입력': () => input.fill('100'),
    },

    effects: {
      '입력 이벤트 전달'() {
        expect(change).toHaveBeenCalledOnce()
      },

      async '입력 이벤트 전달과 기존 값 유지'() {
        expect(change).toHaveBeenCalledOnce()
        await expect.element(input).toHaveValue('10')
      },
    },
  }
})
