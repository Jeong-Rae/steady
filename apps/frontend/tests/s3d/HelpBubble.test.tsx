import { expect } from 'vitest'
import { render } from 'vitest-browser-react'
import { HelpBubble } from '../../src/s3d/HelpBubble'
import meta from '../../src/s3d/HelpBubble/HelpBubble.meta'
import { testTransitions } from './transitions'

testTransitions(meta, () => {
  let view: Awaited<ReturnType<typeof render>>

  return {
    conditions: {},
    prepare: {
      async '설명 표시'() {
        view = await render(<HelpBubble description="기준은 1,000원이에요. 수익은 위에, 손실은 아래에 표시해요." />)
      },
    },
    states: {
      '설명 표시'() {
        const bubble = view.getByText(/기준은/).element()
        expect(bubble).toBeVisible()
        expect(bubble).toHaveProperty('innerText', '기준은 1,000원이에요.\n수익은 위에,\n손실은 아래에 표시해요.')
      },
    },
    events: {},
    effects: {},
  }
})
