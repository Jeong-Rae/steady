import { expect } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { Field } from '../../src/s3d/Field'
import meta from '../../src/s3d/Field/Field.meta'
import { Input } from '../../src/s3d/Input'
import { testTransitions } from './transitions'

testTransitions(meta, () => {
  const input = page.getByRole('textbox', { name: '이름' })
  const label = page.getByText('이름', { exact: true })
  const help = page.getByText('한글로 입력해 주세요.')

  async function mount() {
    await render(
      <Field label="이름" htmlFor="name" help="한글로 입력해 주세요.">
        <Input id="name" aria-describedby="name-help" />
      </Field>,
    )
  }

  async function editAtWidth(width: number) {
    await page.viewport(width, 720)
    await mount()
    await input.fill('홍길동')
  }

  function positions() {
    const control = input.element().parentElement!.getBoundingClientRect()
    const description = help.element().getBoundingClientRect()
    expect(description.top).toBeGreaterThanOrEqual(control.bottom)
    expect(description.left).toBe(control.left)
    return { control, caption: label.element().getBoundingClientRect() }
  }

  return {
    prepare: {
      '라벨 표시': mount,
      '상단 라벨': () => editAtWidth(640),
      '왼쪽 라벨': () => editAtWidth(641),
    },
    states: {
      async '라벨 표시'() {
        await expect.element(input).not.toHaveFocus()
      },
      async '입력 초점'() {
        await expect.element(input).toHaveFocus()
      },
      '상단 라벨'() {
        const { caption, control } = positions()
        expect(caption.bottom).toBeLessThan(control.top)
        expect(caption.left).toBe(control.left)
      },
      '왼쪽 라벨'() {
        const { caption, control } = positions()
        expect(caption.right).toBeLessThan(control.left)
        expect(caption.top).toBeGreaterThanOrEqual(control.top)
        expect(caption.bottom).toBeLessThanOrEqual(control.bottom)
      },
    },
    events: {
      '라벨 클릭': () => label.click(),
      '641px로 확대': () => page.viewport(641, 720),
      '640px로 축소': () => page.viewport(640, 720),
    },
    conditions: {},
    effects: {
      async '입력값 유지'() {
        await expect.element(input).toHaveValue('홍길동')
      },
    },
  }
})
