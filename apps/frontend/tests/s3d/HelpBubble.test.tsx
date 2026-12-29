import { OverlayProvider } from 'overlay-kit'
import { expect } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { HelpBubble } from '../../src/s3d/HelpBubble'
import meta from '../../src/s3d/HelpBubble/HelpBubble.meta'
import { testTransitions } from './transitions'

testTransitions(meta, () => {
  const trigger = page.getByRole('button', { name: '평가액 도움말' })
  const bubble = page.getByRole('dialog', { name: '평가액' })

  async function mount() {
    await render(
      <OverlayProvider>
        <div style={{ display: 'flex' }}>
          <HelpBubble title="평가액" description="현금과 보유 주식의 가치를 더한 금액이에요." />
          <button type="button">다음</button>
        </div>
      </OverlayProvider>,
    )
    trigger.element().focus()
  }

  return {
    conditions: {},
    prepare: {
      닫힘: mount,
      async 열림() {
        await mount()

        await trigger.click()
      },
    },
    states: {
      async 닫힘() {
        await expect.element(trigger).toHaveAttribute('aria-expanded', 'false')
        await expect.element(bubble).not.toBeInTheDocument()
      },
      async 열림() {
        await expect.element(trigger).toHaveAttribute('aria-expanded', 'true')
        await expect.element(bubble).toHaveAccessibleDescription('현금과 보유 주식의 가치를 더한 금액이에요.')
      },
    },
    events: {
      Enter: () => userEvent.keyboard('{Enter}'),
      Escape: () => userEvent.keyboard('{Escape}'),
      닫기: () => page.getByRole('button', { name: '도움말 닫기' }).click(),
      '버튼 다시 클릭': () => trigger.click(),
      '바깥 클릭': () => page.getByRole('button', { name: '다음' }).click(),
    },
    effects: {
      async '초점 복원'() {
        await expect.element(trigger).toHaveFocus()
      },
    },
  }
})
