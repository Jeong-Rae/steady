import { expect, vi } from 'vitest'
import { commands, page, userEvent, type Locator } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { SegmentedControl } from '../../src/s3d/SegmentedControl'
import meta from '../../src/s3d/SegmentedControl/SegmentedControl.meta'
import { testTransitions } from './transitions'

const first = page.getByRole('tab', { name: '첫째' })
const second = page.getByRole('tab', { name: '둘째' })
const indicator = () => readIndicator(page.getByRole('tablist'))

testTransitions(meta, () => {
  const change = vi.fn()
  let disabled = false

  async function mount(defaultValue: string) {
    await render(
      <SegmentedControl defaultValue={defaultValue} onChange={change}>
        <SegmentedControl.List aria-label="순서">
          <SegmentedControl.Item value="first">첫째</SegmentedControl.Item>
          <SegmentedControl.Item value="second" disabled={disabled}>둘째</SegmentedControl.Item>
        </SegmentedControl.List>
        <SegmentedControl.Content value="first">첫 내용</SegmentedControl.Content>
        <SegmentedControl.Content value="second">둘째 내용</SegmentedControl.Content>
      </SegmentedControl>,
    )
  }

  return {
    conditions: {
      '동작 줄이기': () => commands.emulateMedia({ reducedMotion: 'reduce' }),
      '둘째 탭 비활성'() {
        disabled = true
      },
    },

    prepare: {
      async '첫 탭 선택'() {
        await mount('first')

        first.element().focus()
      },

      async '둘째 탭 선택'() {
        await mount('second')

        second.element().focus()
      },
    },

    states: {
      async '첫 탭 선택'() {
        await expect.element(first).toHaveAttribute('aria-selected', 'true')
        await expect.element(page.getByRole('tabpanel')).toHaveTextContent('첫 내용')

        expect(indicator()).toMatchObject({ background: 'rgb(255, 255, 255)', x: 0 })
        expect(indicator().shadow).not.toBe('none')
      },

      async '둘째 탭 선택'() {
        await expect.element(second).toHaveAttribute('aria-selected', 'true')
        await expect.element(page.getByRole('tabpanel')).toHaveTextContent('둘째 내용')

        const width = second.element().getBoundingClientRect().width

        await expect.poll(() => indicator().x).toBeCloseTo(width, 1)
      },
    },

    events: {
      ArrowRight: () => userEvent.keyboard('{ArrowRight}'),
      Home: () => userEvent.keyboard('{Home}'),
    },

    effects: {
      async '둘째 탭으로 초점 이동'() {
        expect(change).toHaveBeenCalledExactlyOnceWith('second')
        expect(indicator().duration).toBe('0.2s')

        await expect.element(second).toHaveFocus()
        await expect.element(second).toHaveStyle('outline-style: none')
        await expect.element(second).toHaveStyle('text-decoration-line: underline')
      },

      async '첫 탭으로 즉시 이동'() {
        expect(change).toHaveBeenCalledExactlyOnceWith('first')
        expect(indicator().duration).toBe('0s')

        await expect.element(first).toHaveFocus()
      },

      async '선택 변경 차단'() {
        expect(change).not.toHaveBeenCalled()

        await expect.element(second).toBeDisabled()
        await expect.element(first).toHaveFocus()
      },
    },
  }
})

function readIndicator(list: Locator) {
  const style = getComputedStyle(list.element(), '::before')
  return {
    background: style.backgroundColor,
    shadow: style.boxShadow,
    duration: style.transitionDuration,
    x: new DOMMatrix(style.transform === 'none' ? undefined : style.transform).m41,
  }
}
