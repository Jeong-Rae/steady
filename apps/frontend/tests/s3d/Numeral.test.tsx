import { expect } from 'vitest'
import { render } from 'vitest-browser-react'
import { Numeral } from '../../src/s3d/Numeral'
import meta from '../../src/s3d/Numeral/Numeral.meta'
import { testTransitions } from './transitions'

testTransitions(meta, async () => {
  const view = await render(<Numeral>+2%</Numeral>)
  expect(view.container.textContent).toBe('+2%')
}, {
  async update() {
    const view = await render(<Numeral>+2%</Numeral>)
    expect(view.container.textContent).toBe('+2%')
    await view.rerender(<Numeral>-1%</Numeral>)
    expect(view.container.textContent).toBe('-1%')
  },
})
