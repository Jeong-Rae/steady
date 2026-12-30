import { overlay, OverlayProvider } from 'overlay-kit'
import { expect } from 'vitest'
import { commands, page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { BottomSheet } from '../../src/s3d/BottomSheet'
import meta from '../../src/s3d/BottomSheet/BottomSheet.meta'
import { testTransitions } from './transitions'

testTransitions(meta, () => {
  const trigger = page.getByRole('button', { name: '열기' })
  const sheet = page.getByRole('dialog', { name: '안내' })
  const close = page.getByRole('button', { name: '닫기' })

  async function mount() {
    await render(
      <OverlayProvider>
        <button onClick={({ currentTarget }) => overlay.open(controller => (
          <BottomSheet controller={controller} trigger={currentTarget} title="안내">
            본문
          </BottomSheet>
        ))}>열기</button>
      </OverlayProvider>,
    )
  }

  return {
    conditions: {
      async '동작 줄이기'() {
        await commands.emulateMedia({ reducedMotion: 'reduce', forcedColors: 'none' })
      },
    },
    prepare: {
      '닫힘': mount,
      async '열림'() {
        await mount()

        await trigger.click()
      },
    },
    states: {
      async '닫힘'() {
        await expect.element(sheet).not.toBeInTheDocument()
        await expect.element(trigger).toBeVisible()
      },
      async '열림'() {
        await expect.element(sheet).toBeVisible()
        await expect.element(close).toHaveFocus()
      },
    },
    events: {
      async '열기'() { await trigger.click() },
      async 'Escape'() { await userEvent.keyboard('{Escape}') },
      async '닫기'() { await close.click() },
      async '배경 누르기'() {
        await userEvent.pointer({ coords: { x: 5, y: 5 }, keys: '[MouseLeft]' })
      },
    },
    effects: {
      async '초점 복원'() { await expect.element(trigger).toHaveFocus() },
    },
  }
})
