import { assert, expect } from 'vitest'
import { render } from 'vitest-browser-react'
import { Divider } from '../../src/s3d/Divider'
import meta from '../../src/s3d/Divider/Divider.meta'
import { testTransitions } from './transitions'

testTransitions(meta, () => {
  let view: Awaited<ReturnType<typeof render>>

  function checkLine() {
    const line = view.container.querySelector('hr')
    assert.isNotNull(line)
    expect(line.offsetWidth).toBe(view.container.clientWidth)
    expect(line.offsetHeight).toBe(1)
  }

  return {
    conditions: {},
    prepare: {
      async '구분선'() {
        view = await render(<Divider />)
      },
    },
    states: {
      '구분선'() {
        expect(view.getByRole('separator').element()).toBeVisible()
        checkLine()
      },
      '장식선'() {
        expect(view.getByRole('separator').query()).toBeNull()
        checkLine()
      },
    },
    events: {
      async 'decorative 지정'() {
        await view.rerender(<Divider decorative />)
      },
    },
    effects: {},
  }
})
