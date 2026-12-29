import { expect } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { ScrollArea } from '../../src/s3d/ScrollArea'
import meta from '../../src/s3d/ScrollArea/ScrollArea.meta'
import { testTransitions } from './transitions'

testTransitions(meta, () => {
  let height = 400
  let viewport: HTMLElement
  let track: HTMLElement

  async function mount() {
    const view = await render(
      <div style={{ height: 100, width: 200, margin: 40 }}>
        <ScrollArea label="목록">
          <div style={{ height }}>내용</div>
        </ScrollArea>
      </div>,
    )
    viewport = view.getByRole('region', { name: '목록' }).element() as HTMLElement
    track = view.container.querySelector<HTMLElement>('[data-orientation="vertical"]')!
  }

  return {
    conditions: {
      '내용이 짧음'() { height = 50 },
    },
    prepare: {
      '숨김': mount,
      async '표시'() {
        await mount()
        await userEvent.hover(viewport)
      },
    },
    states: {
      async '숨김'() {
        await expect.poll(() => getComputedStyle(track).opacity).toBe('0')
      },
      async '표시'() {
        await expect.poll(() => getComputedStyle(track).opacity).toBe('1')
        expect(viewport.clientWidth).toBe(200)
        expect(track.firstElementChild).toBeTruthy()
      },
    },
    events: {
      async '포인터 진입'() { await userEvent.hover(viewport) },
      async '포인터 이탈'() { await userEvent.pointer({ coords: { x: 0, y: 0 } }) },
      async '키보드 스크롤'() {
        viewport.focus()
        await userEvent.keyboard('{PageDown}')
        await expect.poll(() => viewport.scrollTop).toBeGreaterThan(0)
      },
    },
    effects: {},
  }
})
