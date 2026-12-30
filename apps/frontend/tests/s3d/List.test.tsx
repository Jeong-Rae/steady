import { expect } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { List } from '../../src/s3d/List'
import meta from '../../src/s3d/List/List.meta'
import { testTransitions } from './transitions'

testTransitions(meta, () => {
  let view: Awaited<ReturnType<typeof render>>
  let viewport: HTMLElement

  function sample(enabled: boolean, count = 10) {
    return (
      <div style={{ height: 160, width: 320 }}>
        <List label="목록" divider={enabled} scrollFog={enabled} hideScrollbar={enabled}>
          {['오늘', '어제'].map(label => (
            <List.Group key={label} label={label}>
              {Array.from({ length: count }, (_, i) => <List.Row key={i} title={i} />)}
            </List.Group>
          ))}
        </List>
      </div>
    )
  }

  async function mount(enabled: boolean) {
    view = await render(sample(enabled))
    viewport = view.getByRole('region', { name: '목록' }).element() as HTMLElement
  }

  async function expectFog(top: boolean, bottom: boolean) {
    await expect.poll(() => [
      viewport.hasAttribute('data-fog-top'),
      viewport.hasAttribute('data-fog-bottom'),
      getComputedStyle(viewport).maskImage !== 'none',
    ]).toEqual([top, bottom, top || bottom])
  }

  async function pageDown() {
    viewport.focus()
    await userEvent.keyboard('{PageDown}')
  }

  return {
    conditions: {},
    prepare: {
      '기본 목록': () => mount(false),
      '목록 처음': () => mount(true),
      async '목록 중간'() {
        await mount(true)
        await pageDown()
      },
    },
    states: {
      async '기본 목록'() {
        await expectFog(false, false)
        expect(viewport.querySelectorAll('ul hr')).toHaveLength(0)
      },
      '목록 처음': () => expectFog(false, true),
      '목록 중간': () => expectFog(true, true),
      '목록 끝': () => expectFog(true, false),
      '짧은 목록': () => expectFog(false, false),
    },
    events: {
      async '옵션 적용'() { await view.rerender(sample(true)) },
      'PageDown': pageDown,
      async 'End'() { await userEvent.keyboard('{End}') },
      async '항목 축소'() { await view.rerender(sample(true, 1)) },
    },
    effects: {
      '그룹 안에서만 행 구분'() {
        expect(view.getByRole('listitem').elements()).toHaveLength(20)
        expect(view.getByRole('separator').elements()).toHaveLength(2)
        for (const label of ['오늘', '어제']) {
          const list = view.getByRole('list', { name: label }).element()
          expect(list.querySelectorAll('hr')).toHaveLength(9)
        }
      },
      async '스크롤바 숨김 유지'() {
        await userEvent.hover(viewport)
        const track = view.container.querySelector('[data-orientation="vertical"]')!
        expect(getComputedStyle(track).display).toBe('none')
        expect(viewport.scrollTop).toBeGreaterThan(0)
      },
    },
  }
})
