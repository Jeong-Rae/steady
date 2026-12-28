import { expect } from 'vitest'
import { render } from 'vitest-browser-react'
import { Numeral } from '../../src/s3d/Numeral'
import meta from '../../src/s3d/Numeral/Numeral.meta'
import { testTransitions } from './transitions'

testTransitions(meta, () => {
  let view: Awaited<ReturnType<typeof render>>
  let value = '+2%'

  return {
    conditions: {},

    prepare: {
      async '숫자 표시'() {
        view = await render(<Numeral>{value}</Numeral>)
      },
    },

    states: {
      '숫자 표시'() {
        expect(view.container.textContent).toBe(value)
      },
    },

    events: {
      async 'children 변경'() {
        value = '-1%'

        await view.rerender(<Numeral>{value}</Numeral>)
      },
    },

    effects: {
      '새 숫자로 교체'() {
        expect(view.container.textContent).toBe('-1%')
      },
    },
  }
})
