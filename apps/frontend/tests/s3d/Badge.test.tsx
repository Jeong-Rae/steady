import { expect } from 'vitest'
import { render } from 'vitest-browser-react'
import { Badge } from '@/s3d/Badge'
import meta from '@/s3d/Badge/Badge.meta'
import { testTransitions } from '@tests/s3d/transitions'

testTransitions(meta, () => {
  let view: Awaited<ReturnType<typeof render>>

  return {
    conditions: {},
    prepare: {
      async '문구 표시'() {
        view = await render(<Badge>진행 중</Badge>)
      },
    },
    states: {
      '문구 표시'() {
        const badge = view.getByText('진행 중').element()
        expect(badge).toBeVisible()
        expect(getComputedStyle(badge).backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
      },
    },
    events: {},
    effects: {},
  }
})
