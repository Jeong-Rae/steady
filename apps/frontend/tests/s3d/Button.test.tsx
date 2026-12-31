import { afterEach, expect, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { Button } from '@/s3d/Button'
import meta from '@/s3d/Button/Button.meta'
import { Toggle } from '@tests/s3d/controls'
import { testTransitions } from '@tests/s3d/transitions'

afterEach(async () => {
  await userEvent.pointer('[/MouseLeft]')
})

testTransitions(meta, () => {
  const button = page.getByRole('button')
  const click = vi.fn()
  let weak = false
  let loading = false
  let disabled = false

  async function mount() {
    await render(weak
      ? <Toggle onClick={click} />
      : <Button variant="fill" loading={loading} disabled={disabled} onClick={click}>확인</Button>)
  }

  const press = () => userEvent.pointer({ target: button, keys: '[MouseLeft>]' })

  return {
    conditions: {
      weak() {
        weak = true
      },

      loading() {
        loading = true
      },

      disabled() {
        disabled = true
      },
    },

    prepare: {
      기본: mount,
      미선택: mount,
      '처리 중': mount,
      비활성: mount,

      async 호버() {
        await mount()

        await button.hover()
      },

      async '미선택 누름'() {
        await mount()

        await press()
      },

      async '선택 호버'() {
        await mount()

        await button.click()

        click.mockClear()
      },
    },

    states: {
      async 기본() {
        await expect.element(button).toBeEnabled()
        await expect.element(button).not.toHaveFocus()

        await expect.element(button).toHaveStyle('background-color: rgb(76, 89, 215)')
        await expect.element(button).toHaveStyle('color: rgb(255, 255, 255)')
      },

      async '초점 표시'() {
        await expect.element(button).toHaveFocus()

        await expect.element(button).toHaveStyle('outline-color: rgb(76, 89, 215)')
        await expect.element(button).toHaveStyle('outline-style: solid')
      },

      async 호버() {
        await expect.element(button).toHaveStyle('background-color: rgb(66, 75, 199)')
      },

      async 누름() {
        await expect.element(button).toHaveStyle('background-color: rgb(57, 63, 177)')
      },

      async 미선택() {
        await expect.element(button).toHaveAttribute('aria-pressed', 'false')
      },

      async '미선택 누름'() {
        await expect.element(button).toHaveAttribute('aria-pressed', 'false')
        expect(click).not.toHaveBeenCalled()

        await expect.element(button).toHaveStyle('transition-duration: 0s')
        await expect.element(button).toHaveStyle('background-color: rgb(209, 214, 219)')
      },

      async '선택 호버'() {
        await expect.element(button).toHaveAttribute('aria-pressed', 'true')

        await expect.element(button).toHaveStyle('background-color: color(srgb 0.529412 0.623529 1 / 0.34)')
      },

      async 선택() {
        await expect.element(button).toHaveAttribute('aria-pressed', 'true')

        await expect.element(button).toHaveStyle('background-color: color(srgb 0.529412 0.623529 1 / 0.15)')
      },

      async '처리 중'() {
        await expect.element(button).toHaveAccessibleName('확인')
        await expect.element(button).toHaveAttribute('aria-busy', 'true')
        await expect.element(button).toBeDisabled()
      },

      async 비활성() {
        await expect.element(button).toBeDisabled()

        await expect.element(button).toHaveStyle('background-color: color(srgb 0.529412 0.623529 1 / 0.7)')
        await expect.element(button).toHaveStyle('opacity: 1')
      },
    },

    events: {
      '초점 진입': () => button.element().focus(),
      '포인터 진입': () => button.hover(),
      '마우스 누름': press,
      '마우스 놓기': () => userEvent.pointer('[/MouseLeft]'),
      Space: () => userEvent.keyboard('[Space]'),
      '포인터 이탈': () => userEvent.pointer({ coords: { x: 0, y: 0 } }),
      '클릭 시도': () => button.click({ force: true }),
    },

    effects: {
      '클릭 전달'() {
        expect(click).toHaveBeenCalledOnce()
      },

      '클릭 차단'() {
        expect(click).not.toHaveBeenCalled()
      },
    },
  }
})
