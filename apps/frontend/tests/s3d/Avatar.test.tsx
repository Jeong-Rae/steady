import { expect } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { Avatar } from '@/s3d/Avatar'
import meta from '@/s3d/Avatar/Avatar.meta'
import { testTransitions } from '@tests/s3d/transitions'

testTransitions(meta, () => {
  let view: Awaited<ReturnType<typeof render>>

  return {
    conditions: {},
    prepare: {
      async 장식() {
        view = await render(<Avatar>서</Avatar>)
      },
    },
    states: {
      async 장식() {
        await expect.element(page.getByText('서')).toBeVisible()
        await expect.element(page.getByText('서')).toHaveAttribute('aria-hidden', 'true')
      },
      async 단독() {
        await expect.element(page.getByRole('img', { name: '서울' })).toHaveTextContent('서')
      },
    },
    events: {
      async '이름 지정'() {
        await view.rerender(<Avatar label="서울">서</Avatar>)
      },
    },
    effects: {},
  }
})
