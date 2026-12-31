import { expect } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { Field } from '../../src/s3d/Field'
import meta from '../../src/s3d/Field/Field.meta'
import { Input } from '../../src/s3d/Input'
import { testTransitions } from './transitions'

testTransitions(meta, () => {
  const input = page.getByRole('textbox', { name: '이름' })

  return {
    prepare: {
      async '라벨 표시'() {
        await render(<Field label="이름" htmlFor="name"><Input id="name" /></Field>)
      },
    },
    states: {
      async '라벨 표시'() {
        await expect.element(input).not.toHaveFocus()
      },
      async '입력 초점'() {
        await expect.element(input).toHaveFocus()
      },
    },
    events: { '라벨 클릭': () => page.getByText('이름').click() },
    conditions: {},
    effects: {},
  }
})
