import { beforeEach, expect, vi } from 'vitest'
import { commands, page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { Select } from '../../src/s3d/Select'
import meta from '../../src/s3d/Select/Select.meta'
import { Controls } from './controls'
import { testTransitions } from './transitions'

const select = page.getByRole('combobox', { name: '정렬', exact: true })
const icon = page.getByRole('combobox', { name: /^정렬 아이콘:/ })
const menu = page.getByRole('listbox')
const recent = page.getByRole('option', { name: '최신순' })
const oldest = page.getByRole('option', { name: '오래된순' })

const onChange = vi.fn()

beforeEach(async () => {
  onChange.mockClear()
  await render(<Controls onChange={onChange} />)
})

async function open() {
  select.element().focus()
  await expect.element(select).toHaveAttribute('aria-expanded', 'false')
  await userEvent.keyboard('{Enter}')
  await expect.element(recent).toHaveFocus()
}

async function highlightOldest() {
  await open()
  await userEvent.keyboard('{ArrowDown}')
  await expect.element(oldest).toHaveFocus()
}

async function closedWith(value: string) {
  await expect.element(menu).not.toBeInTheDocument()
  await expect.element(select).toHaveFocus()
  await expect.element(select).toHaveTextContent(value)
}

testTransitions(meta, async () => {
  await expect.element(select).toHaveAttribute('aria-expanded', 'false')
  await expect.element(select).toHaveTextContent('최신순')
  await expect.element(menu).not.toBeInTheDocument()
  await expect.element(select).toHaveStyle('transition-duration: 0.12s')
}, {
  async open() {
    await open()
    await expect.element(menu).toHaveStyle('animation-duration: 0.14s')
    await expect.element(recent).toHaveAttribute('aria-selected', 'true')
  },
  async move() {
    await open()
    await userEvent.keyboard('{ArrowDown}')
    await expect.element(oldest).toHaveFocus()
    expect(onChange).not.toHaveBeenCalled()
  },
  async commit() {
    await highlightOldest()
    await userEvent.keyboard('{Enter}')
    await closedWith('오래된순')
    expect(onChange).toHaveBeenCalledExactlyOnceWith('oldest')
  },
  async cancel() {
    await highlightOldest()
    await userEvent.keyboard('{Escape}')
    await closedWith('최신순')
    expect(onChange).not.toHaveBeenCalled()
  },
  async contrast() {
    await commands.emulateMedia({ forcedColors: 'active' })
    select.element().focus()
    await expect.element(select).toHaveStyle('outline-style: solid')
    await userEvent.keyboard('{Enter}')
    await expect.element(recent).toHaveFocus()
    await expect.element(recent).toHaveStyle('outline-style: solid')
    await userEvent.keyboard('{Escape}')
    await closedWith('최신순')
  },
  async instant() {
    await commands.emulateMedia({ reducedMotion: 'reduce' })
    await expect.element(select).toHaveStyle('transition-duration: 0s')
    await expect.element(select).toHaveAttribute('aria-expanded', 'false')
    await select.click()
    await expect.element(menu).toHaveStyle('animation-name: none')
    await userEvent.keyboard('{Escape}')
    await closedWith('최신순')
  },
  async pointer() {
    await icon.click()
    await expect.element(recent).toHaveFocus()
    await oldest.click()
    await expect.element(menu).not.toBeInTheDocument()
    await expect.element(icon).toHaveAccessibleName('정렬 아이콘: 오래된순')
    await expect.element(icon).toHaveFocus()
    await expect.element(icon).toHaveStyle('outline-style: none')
    await expect.element(icon).toHaveStyle('box-shadow: none')
  },
  async keyboard() {
    await icon.click()
    await oldest.click()
    await expect.element(icon).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect.element(oldest).toHaveFocus()
    await userEvent.keyboard('{ArrowUp}')
    await expect.element(recent).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect.element(icon).toHaveAccessibleName('정렬 아이콘: 최신순')
    await expect.element(icon).toHaveFocus()
    await expect.element(icon).not.toHaveStyle('outline-style: none')
  },
  async blocked() {
    const change = vi.fn()
    await render(
      <Select<string> disabled label="고정" value="recent" options={{ recent: '최신순', oldest: '오래된순' }} onChange={change} />,
    )
    const disabled = page.getByRole('combobox', { name: '고정' })
    await expect.element(disabled).toBeDisabled()
    await disabled.click({ force: true })
    await expect.element(disabled).toHaveAttribute('aria-expanded', 'false')
    await expect.element(disabled).toHaveTextContent('최신순')
    expect(change).not.toHaveBeenCalled()
  },
})
