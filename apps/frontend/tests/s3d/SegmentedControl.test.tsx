import { expect, vi } from 'vitest'
import { commands, page, userEvent, type Locator } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { SegmentedControl } from '../../src/s3d/SegmentedControl'
import meta from '../../src/s3d/SegmentedControl/SegmentedControl.meta'
import { testTransitions } from './transitions'

const first = page.getByRole('tab', { name: '첫째' })
const second = page.getByRole('tab', { name: '둘째' })
const indicator = () => readIndicator(page.getByRole('tablist'))

async function tabs(defaultValue = 'first', disabled = false) {
  const change = vi.fn()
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
  return change
}

testTransitions(meta, async () => {
  await tabs()
  await expect.element(first).toHaveAttribute('aria-selected', 'true')
  await expect.element(page.getByRole('tabpanel')).toHaveTextContent('첫 내용')
  expect(indicator()).toMatchObject({ background: 'rgb(255, 255, 255)', duration: '0.2s', x: 0 })
  expect(indicator().shadow).not.toBe('none')
}, {
  async next() {
    const change = await tabs()
    first.element().focus()
    await expect.element(first).toHaveAttribute('aria-selected', 'true')
    await userEvent.keyboard('{ArrowRight}')
    await expect.element(second).toHaveFocus()
    await expect.element(second).toHaveAttribute('aria-selected', 'true')
    await expect.element(page.getByRole('tabpanel')).toHaveTextContent('둘째 내용')
    expect(change).toHaveBeenCalledExactlyOnceWith('second')
    await expect.element(second).toHaveStyle('outline-style: none')
    await expect.element(second).toHaveStyle('text-decoration-line: underline')
    const width = second.element().getBoundingClientRect().width
    await expect.poll(() => indicator().x).toBeCloseTo(width, 1)
  },
  async home() {
    await commands.emulateMedia({ reducedMotion: 'reduce' })
    await tabs('second')
    second.element().focus()
    await expect.element(second).toHaveAttribute('aria-selected', 'true')
    expect(indicator().x).toBeGreaterThan(0)
    await userEvent.keyboard('{Home}')
    await expect.element(first).toHaveFocus()
    await expect.element(first).toHaveAttribute('aria-selected', 'true')
    expect(indicator()).toMatchObject({ duration: '0s', x: 0 })
  },
  async skip() {
    const change = await tabs('first', true)
    first.element().focus()
    await expect.element(second).toBeDisabled()
    await expect.element(first).toHaveAttribute('aria-selected', 'true')
    await userEvent.keyboard('{ArrowRight}')
    await expect.element(first).toHaveFocus()
    await expect.element(first).toHaveAttribute('aria-selected', 'true')
    expect(change).not.toHaveBeenCalled()
  },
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
