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

  async function mountSizes(width: number) {
    await page.viewport(width, 720)
    await render(
      <SegmentedControl defaultValue="first">
        <SegmentedControl.List aria-label="크기" size={size}>
          <SegmentedControl.Item value="first">첫째</SegmentedControl.Item>
          <SegmentedControl.Item value="second">둘째</SegmentedControl.Item>
          <SegmentedControl.Item value="third">셋째</SegmentedControl.Item>
        </SegmentedControl.List>
      </SegmentedControl>,
    )
  }

  function checkSize(small: number, large: number) {
    const height = size === 'large' ? large : small
    const list = page.getByRole('tablist').element()
    const selected = first.element().getBoundingClientRect()
    expect(list.getBoundingClientRect().height).toBe(height)
    expect(selected.height).toBe(height - 4)
    expect(parseFloat(getComputedStyle(list, '::before').width)).toBeCloseTo(selected.width, 1)
    expect(first.element().getAttribute('aria-selected')).toBe('true')
  }

  let size: 'small' | 'large' = 'small'
  const last = page.getByRole('tab', { name: '마지막 항목' })
  const rightEdge = () => page.getByRole('tablist').element().getBoundingClientRect().right

  return {
    conditions: {
      large() {
        size = 'large'
      },
      '동작 줄이기': () => commands.emulateMedia({ reducedMotion: 'reduce' }),
      '둘째 탭 비활성'() {
        disabled = true
      },
    },

    prepare: {
      'PC 크기': () => mountSizes(961),
      '터치 크기': () => mountSizes(960),

      async '긴 목록 시작'() {
        await render(
          <SegmentedControl defaultValue="first" style={{ width: 140 }}>
            <SegmentedControl.List aria-label="순서" alignment="fluid">
              <SegmentedControl.Item value="first">첫째</SegmentedControl.Item>
              <SegmentedControl.Item value="second">가운데 항목</SegmentedControl.Item>
              <SegmentedControl.Item value="last">마지막 항목</SegmentedControl.Item>
            </SegmentedControl.List>
          </SegmentedControl>,
        )

        first.element().focus()
      },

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
      'PC 크기': () => checkSize(32, 40),
      '터치 크기': () => checkSize(44, 48),

      async '긴 목록 시작'() {
        await expect.element(first).toHaveFocus()
        expect(last.element().getBoundingClientRect().right).toBeGreaterThan(rightEdge())
      },

      async '긴 목록 끝'() {
        await expect.element(last).toHaveFocus()
        await expect.element(last).toHaveAttribute('aria-selected', 'true')
        await expect.poll(() => last.element().getBoundingClientRect().right).toBeLessThanOrEqual(rightEdge())
      },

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
      '960px로 축소': () => page.viewport(960, 720),
      '961px로 확대': () => page.viewport(961, 720),
      End: () => userEvent.keyboard('{End}'),
      ArrowRight: () => userEvent.keyboard('{ArrowRight}'),
      Home: () => userEvent.keyboard('{Home}'),
    },

    effects: {
      async '둘째 탭으로 초점 이동'() {
        expect(change).toHaveBeenCalledExactlyOnceWith('second')
        expect(indicator().duration).toBe('0.2s')

        await expect.element(second).toHaveFocus()
        await expect.element(second).toHaveStyle('text-decoration-line: none')
        await expect.element(second).toHaveStyle('outline-style: none')
        await expect.element(second).toHaveStyle('color: rgb(76, 89, 215)')
        expect(indicator().shadow).not.toContain('0.75px')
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
