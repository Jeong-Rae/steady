import { expect, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { IconButton } from '@/s3d/IconButton'
import meta from '@/s3d/IconButton/IconButton.meta'
import { testTransitions } from '@tests/s3d/transitions'

testTransitions(meta, () => {
  const close = vi.fn()
  const button = page.getByRole('button', { name: '닫기' })

  return {
    conditions: {},
    prepare: {
      async 활성() {
        await render(<IconButton icon="close" aria-label="닫기" onClick={close} />)
      },
    },
    states: {
      async 활성() {
        await expect.element(button).toBeEnabled()
        await expect.element(button.element().querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
      },
    },
    events: { 클릭: () => button.click() },
    effects: {
      '동작 실행'() {
        expect(close).toHaveBeenCalledTimes(1)
      },
    },
  }
})
