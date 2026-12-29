import { expect } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { HelpBubble } from '../../src/s3d/HelpBubble'
import meta from '../../src/s3d/HelpBubble/HelpBubble.meta'
import { testTransitions } from './transitions'

testTransitions(meta, () => {
  return {
    conditions: {},
    prepare: {
      async '설명 표시'() {
        const anchor = await render(<button type="button">손익</button>)
        await render(
          <HelpBubble
            anchor={anchor.getByRole('button').element() as HTMLElement}
            description="기준은 1,000원이에요. 수익은 위에, 손실은 아래에 표시해요."
          />,
        )
      },
    },
    states: {
      async '설명 표시'() {
        const bubble = page.getByRole('tooltip')
        await expect.element(bubble).toBeVisible()
        expect(bubble.element()).toHaveProperty('innerText', '기준은 1,000원이에요.\n수익은 위에,\n손실은 아래에 표시해요.')
      },
    },
    events: {},
    effects: {},
  }
})
