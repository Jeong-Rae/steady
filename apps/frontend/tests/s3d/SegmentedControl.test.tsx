import { expect, vi } from 'vitest'
import { commands, page, userEvent, type Locator } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { SegmentedControl } from '@/s3d/SegmentedControl'
import meta from '@/s3d/SegmentedControl/SegmentedControl.meta'
import { defaultHeight, widths } from '@tests/viewports'
import { testTransitions } from '@tests/s3d/transitions'

const first = page.getByRole('radio', { name: '첫째' })
const second = page.getByRole('radio', { name: '둘째' })
const indicator = () => readIndicator(page.getByRole('radiogroup'))

testTransitions(meta, () => {
  const change = vi.fn()
  let fourItems = false
  let disabled = false

  async function mount(defaultValue: string) {
    await render(
      <SegmentedControl aria-label="순서" defaultValue={defaultValue} onChange={change}>
        <SegmentedControl.Item value="first">첫째</SegmentedControl.Item>
        <SegmentedControl.Item value="second" disabled={disabled}>둘째</SegmentedControl.Item>
        {fourItems && <SegmentedControl.Item value="third">셋째</SegmentedControl.Item>}
        {fourItems && <SegmentedControl.Item value="fourth">넷째</SegmentedControl.Item>}
      </SegmentedControl>,
    )
  }

  async function mountSizes(width: number) {
    await page.viewport(width, defaultHeight)
    await render(
      <SegmentedControl aria-label="크기" size={size} defaultValue="first">
        <SegmentedControl.Item value="first">첫째</SegmentedControl.Item>
        <SegmentedControl.Item value="second">둘째</SegmentedControl.Item>
        <SegmentedControl.Item value="third">셋째</SegmentedControl.Item>
      </SegmentedControl>,
    )
  }

  async function mountLongList() {
    await render(
      <SegmentedControl aria-label="순서" alignment="fluid" defaultValue="first" style={{ width: 140 }}>
        <SegmentedControl.Item value="first">첫째</SegmentedControl.Item>
        <SegmentedControl.Item value="second">가운데 항목</SegmentedControl.Item>
        <SegmentedControl.Item value="last">마지막 항목</SegmentedControl.Item>
      </SegmentedControl>,
    )

    first.element().focus()
  }

  function checkSize(small: number, large: number) {
    const height = size === 'large' ? large : small
    const list = page.getByRole('radiogroup').element()
    const selected = first.element().getBoundingClientRect()
    expect(list.getBoundingClientRect().height).toBe(height)
    expect(selected.height).toBe(height - 4)
    expect(parseFloat(getComputedStyle(list, '::before').width)).toBeCloseTo(selected.width, 1)
    expect(first.element().getAttribute('aria-checked')).toBe('true')
  }

  let size: 'small' | 'large' = 'small'
  const last = page.getByRole('radio', { name: '마지막 항목' })
  const rightEdge = () => page.getByRole('radiogroup').element().getBoundingClientRect().right

  return {
    conditions: {
      '항목 네 개'() {
        fourItems = true
      },
      large() {
        size = 'large'
      },
      '동작 줄이기': () => commands.emulateMedia({ reducedMotion: 'reduce' }),
      '둘째 항목 비활성'() {
        disabled = true
      },
    },

    prepare: {
      'PC 크기': () => mountSizes(widths.desktopMin),
      '터치 크기': () => mountSizes(widths.tabletMax),

      '긴 목록 시작': mountLongList,

      async '긴 목록 끝'() {
        await mountLongList()

        await userEvent.keyboard('{End}')
      },

      async '첫 항목 선택'() {
        await mount('first')

        first.element().focus()
      },

      async '둘째 항목 선택'() {
        await mount('second')

        second.element().focus()
      },
    },

    states: {
      async '넷째 항목 선택'() {
        const fourth = page.getByRole('radio', { name: '넷째' })
        await expect.element(fourth).toBeChecked()

        const distance = fourth.element().getBoundingClientRect().left - first.element().getBoundingClientRect().left
        expect(indicator().duration).toBe('0.2s')
        await expect.poll(() => indicator().x).toBeCloseTo(distance, 1)
      },
      'PC 크기': () => checkSize(32, 40),
      '터치 크기': () => checkSize(44, 48),

      async '긴 목록 시작'() {
        await expect.element(first).toHaveFocus()
        expect(last.element().getBoundingClientRect().right).toBeGreaterThan(rightEdge())
      },

      async '긴 목록 끝'() {
        await expect.element(last).toHaveFocus()
        await expect.element(first).toBeChecked()
        await expect.element(last).not.toBeChecked()
        await expect.poll(() => last.element().getBoundingClientRect().right).toBeLessThanOrEqual(rightEdge())
      },

      async '마지막 항목 선택'() {
        await expect.element(last).toBeChecked()
        await expect.element(first).not.toBeChecked()
      },

      async '첫 항목 선택'() {
        await expect.element(second).not.toBeChecked()
        await expect.element(first).toHaveAttribute('aria-checked', 'true')

        expect(indicator()).toMatchObject({ background: 'rgb(255, 255, 255)', x: 0 })
        expect(indicator().shadow).not.toBe('none')
      },

      async '둘째 항목 선택'() {
        await expect.element(second).toHaveAttribute('aria-checked', 'true')

        const width = second.element().getBoundingClientRect().width

        await expect.poll(() => indicator().x).toBeCloseTo(width, 1)
      },
    },

    events: {
      '넷째 항목 클릭': () => page.getByRole('radio', { name: '넷째' }).click(),
      '960px로 축소': () => page.viewport(widths.tabletMax, defaultHeight),
      '961px로 확대': () => page.viewport(widths.desktopMin, defaultHeight),
      End: () => userEvent.keyboard('{End}'),
      ArrowRight: () => userEvent.keyboard('{ArrowRight}'),
      ArrowLeft: () => userEvent.keyboard('{ArrowLeft}'),
      Space: () => userEvent.keyboard('[Space]'),
    },

    effects: {
      async '둘째 항목으로 초점 이동'() {
        expect(change).toHaveBeenCalledExactlyOnceWith('second')
        expect(indicator().duration).toBe('0.2s')

        await expect.element(second).toHaveFocus()
        await expect.element(second).toHaveStyle('text-decoration-line: none')
        await expect.element(second).toHaveStyle('outline-style: none')
        await expect.element(second).toHaveStyle('color: rgb(76, 89, 215)')
        expect(indicator().shadow).not.toContain('0.75px')
      },

      async '첫 항목으로 즉시 이동'() {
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
