import { expect, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { BottomActions, FixedBottomActions } from '../../src/s3d/BottomActions'
import meta from '../../src/s3d/BottomActions/BottomActions.meta'
import { Button } from '../../src/s3d/Button'
import { testTransitions } from './transitions'

testTransitions(meta, () => {
  const confirm = vi.fn()
  const cancel = vi.fn()
  const primary = <Button variant="fill" onClick={confirm}>확인</Button>
  const secondary = <Button variant="weak" onClick={cancel}>취소</Button>
  const right = page.getByRole('button', { name: '확인' })
  const left = page.getByRole('button', { name: '취소' })

  let hideOnScroll = false

  async function mountFixed() {
    window.scrollTo(0, 0)
    await render(
      <>
        <div style={{ height: '200vh' }} />
        <FixedBottomActions hideOnScroll={hideOnScroll}>{primary}</FixedBottomActions>
      </>,
    )
  }

  return {
    prepare: {
      async '단일 작업'() {
        await render(<BottomActions.Single>{primary}</BottomActions.Single>)
      },

      async '두 작업'() {
        await render(<BottomActions.Double leftButton={secondary} rightButton={primary} />)
      },

      '하단 고정': mountFixed,

      async '스크롤로 숨김'() {
        await mountFixed()

        window.scrollTo(0, 150)
      },
    },

    states: {
      async '단일 작업'() {
        await expect.element(right).toBeVisible()
        await expect.element(left).not.toBeInTheDocument()
      },

      async '두 작업'() {
        const cancelBox = left.element().getBoundingClientRect()
        const confirmBox = right.element().getBoundingClientRect()
        expect(cancelBox.right).toBeLessThan(confirmBox.left)
        expect(cancelBox.top).toBe(confirmBox.top)
      },

      async '하단 고정'() {
        await expect.poll(() => right.element().getBoundingClientRect().bottom).toBe(window.innerHeight - 20)
      },

      async '스크롤로 숨김'() {
        await expect.poll(() => right.element().getBoundingClientRect().top).toBeGreaterThanOrEqual(window.innerHeight)
      },
    },

    conditions: {
      hideOnScroll() {
        hideOnScroll = true
      },
    },

    events: {
      확인: () => right.click(),
      취소: () => left.click(),
      '위로 스크롤'() {
        window.scrollTo(0, 0)
      },
      '아래로 스크롤'() {
        window.scrollTo(0, 150)
        expect(window.scrollY).toBeGreaterThan(0)
      },
    },

    effects: {
      '확인 전달'() {
        expect(confirm).toHaveBeenCalledOnce()
        expect(cancel).not.toHaveBeenCalled()
      },

      '취소 전달'() {
        expect(cancel).toHaveBeenCalledOnce()
        expect(confirm).not.toHaveBeenCalled()
      },
    },
  }
})
