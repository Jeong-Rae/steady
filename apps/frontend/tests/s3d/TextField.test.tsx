import { useState } from 'react'
import { expect } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { TextField } from '../../src/s3d/TextField'
import meta from '../../src/s3d/TextField/TextField.meta'
import { testTransitions } from './transitions'

function Amount({ initial }: { initial: string }) {
  const [value, setValue] = useState(initial)
  const invalid = value === '0'
  return (
    <TextField
      label="금액"
      suffix="원"
      value={value}
      onChange={event => setValue(event.target.value)}
      aria-invalid={invalid}
      help={invalid ? '0보다 큰 금액을 입력해 주세요.' : '최대 1억 원'}
    />
  )
}

testTransitions(meta, () => {
  const input = page.getByRole('textbox', { name: '금액' })

  return {
    prepare: {
      async '도움말 표시'() {
        await render(<Amount initial="100" />)
      },
      async '오류 표시'() {
        await render(<Amount initial="0" />)
      },
    },
    states: {
      async '도움말 표시'() {
        await expect.element(input).toHaveAttribute('aria-invalid', 'false')
        await expect.element(input).toHaveAccessibleDescription('최대 1억 원')
      },
      async '오류 표시'() {
        await expect.element(input).toHaveAttribute('aria-invalid', 'true')
        await expect.element(input).toHaveAccessibleDescription('0보다 큰 금액을 입력해 주세요.')
      },
    },
    events: {
      '잘못된 값 입력': () => input.fill('0'),
      '값 수정': () => input.fill('100'),
    },
    conditions: {},
    effects: {},
  }
})
