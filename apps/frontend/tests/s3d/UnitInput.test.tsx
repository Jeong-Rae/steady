import { expect, vi } from 'vitest'
import { commands, page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { UnitInput } from '../../src/s3d/UnitInput'
import meta from '../../src/s3d/UnitInput/UnitInput.meta'
import { testTransitions } from './transitions'

const input = page.getByLabelText('금액')

testTransitions(meta, async () => {
  await render(<UnitInput aria-label="금액" unit="원" defaultValue="10" />)
  await expect.element(input).not.toHaveFocus()
  await expect.element(input).toHaveValue('10')
  await expect.element(page.getByText('원')).toBeVisible()
}, {
  async focus() {
    await commands.emulateMedia({ forcedColors: 'active' })
    await render(<UnitInput aria-label="금액" unit="원" />)
    const field = input.element().parentElement!
    await expect.element(field).toHaveStyle('outline-style: none')
    input.element().focus()
    await expect.element(field).toHaveStyle('outline-style: solid')
  },
  async edit() {
    const change = vi.fn()
    await render(<UnitInput aria-label="금액" unit="원" onChange={change} />)
    await expect.element(input).toHaveValue('')
    await input.fill('100')
    expect(change).toHaveBeenCalledOnce()
    await expect.element(input).toHaveValue('100')
    await expect.element(page.getByText('원')).toBeVisible()
  },
  async controlled() {
    const change = vi.fn()
    await render(<UnitInput aria-label="금액" unit="원" value="10" onChange={change} />)
    await expect.element(input).toHaveValue('10')
    await input.fill('20')
    expect(change).toHaveBeenCalledOnce()
    await expect.element(input).toHaveValue('10')
  },
})
