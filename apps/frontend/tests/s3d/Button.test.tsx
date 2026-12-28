import { beforeEach, expect, vi } from 'vitest'
import { commands, page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { Button } from '../../src/s3d/Button'
import meta from '../../src/s3d/Button/Button.meta'
import { Controls } from './controls'
import { testTransitions } from './transitions'

const fill = page.getByRole('button', { name: '확인' })
const weak = page.getByRole('button', { name: '선택' })
const selectedHover = 'background-color: color(srgb 0.529412 0.623529 1 / 0.34)'
const idle = 'background-color: rgb(76, 89, 215)'
const hovered = 'background-color: rgb(66, 75, 199)'

const onClick = vi.fn()

beforeEach(async () => {
  onClick.mockClear()
  await render(<Controls onClick={onClick} />)
})

testTransitions(meta, async () => {
  await expect.element(fill).toBeEnabled()
  await expect.element(fill).toHaveStyle(idle)
  await expect.element(fill).toHaveStyle('color: rgb(255, 255, 255)')
  await expect.element(weak).toHaveAttribute('aria-pressed', 'false')
}, {
  async focus() {
    await expect.element(fill).not.toHaveFocus()
    fill.element().focus()
    await expect.element(fill).toHaveFocus()
    await expect.element(fill).toHaveStyle('outline-color: rgb(76, 89, 215)')
    await expect.element(fill).toHaveStyle('outline-style: solid')
  },
  async hover() {
    await expect.element(fill).toHaveStyle(idle)
    await fill.hover()
    await expect.element(fill).toHaveStyle(hovered)
  },
  async press() {
    await commands.emulateMedia({ reducedMotion: 'reduce' })
    await fill.hover()
    await expect.element(fill).toHaveStyle(hovered)
    await userEvent.pointer({ target: fill, keys: '[MouseLeft>]' })
    await expect.element(fill).toHaveStyle('background-color: rgb(57, 63, 177)')
    await userEvent.pointer('[/MouseLeft]')
  },
  async pressWeak() {
    await expect.element(weak).toHaveAttribute('aria-pressed', 'false')
    await userEvent.pointer({ target: weak, keys: '[MouseLeft>]' })
    await expect.element(weak).toHaveAttribute('aria-pressed', 'false')
    await expect.element(weak).toHaveStyle('transition-duration: 0s')
    await expect.element(weak).toHaveStyle('background-color: rgb(209, 214, 219)')
    await userEvent.pointer('[/MouseLeft]')
  },
  async select() {
    await userEvent.pointer({ target: weak, keys: '[MouseLeft>]' })
    await expect.element(weak).toHaveAttribute('aria-pressed', 'false')
    await userEvent.pointer('[/MouseLeft]')
    await expect.element(weak).toHaveAttribute('aria-pressed', 'true')
    await expect.element(weak).toHaveStyle(selectedHover)
  },
  async keep() {
    await weak.click()
    await expect.element(weak).toHaveStyle(selectedHover)
    expect(onClick).toHaveBeenCalledOnce()
    await userEvent.keyboard('[Space]')
    expect(onClick).toHaveBeenCalledTimes(2)
    await expect.element(weak).toHaveAttribute('aria-pressed', 'true')
    await expect.element(weak).toHaveStyle(selectedHover)
  },
  async leave() {
    await weak.click()
    await expect.element(weak).toHaveStyle(selectedHover)
    await userEvent.pointer({ coords: { x: 0, y: 0 } })
    await expect.element(weak).toHaveAttribute('aria-pressed', 'true')
    await expect.element(weak).toHaveStyle('background-color: color(srgb 0.529412 0.623529 1 / 0.15)')
  },
  async blocked() {
    const click = vi.fn()
    await render(<Button variant="fill" disabled onClick={click}>저장</Button>)
    const button = page.getByRole('button', { name: '저장' })
    await expect.element(button).toBeDisabled()
    await button.click({ force: true })
    expect(click).not.toHaveBeenCalled()
    await expect.element(button).toHaveStyle('background-color: color(srgb 0.529412 0.623529 1 / 0.7)')
    await expect.element(button).toHaveStyle('opacity: 1')
  },
})
