import { expect, type Page } from '@playwright/test'
import { defaults } from '../../src/backtest/conditions'
import { result } from '../backtestFixture'
import type { BacktestApi } from './api'

export function reviewTrades(page: Page, api: BacktestApi) {
  const table = page.getByRole('table', { name: '거래 내역' })
  const select = (name: string) => page.getByRole('tab', { name, exact: true }).click()

  return {
    async canSelectWhileLoading({ side, headings, dailyProfit, cells }: {
      side: string; headings: string[]; dailyProfit: RegExp; cells: string[]
    }) {
      const respond = api.holdNext()
      await page.goto('/')
      await expect.poll(() => api.requests).toEqual([defaults])
      await select(side)

      const summary = page.getByRole('region', { name: '거래 요약' })
      const panel = page.getByRole('tabpanel', { name: side })
      await expect(summary.getByRole('heading', { level: 3 })).toHaveText(headings)
      await expect(panel).toBeEmpty()

      respond({ json: result })
      await expect(panel.getByRole('cell')).toHaveText(cells)
      await expect(summary.getByRole('heading', { level: 3 })).toHaveText([
        dailyProfit, ...headings.slice(1),
      ])
      expect(api.requests).toEqual([defaults])
    },

    async canToggleStreaks(loss: string, gain: string) {
      const summary = page.getByRole('region', { name: '거래 요약' })
      const toggle = summary.getByText('연속 손익 구간')
      async function expectStreaks(visible: boolean) {
        await expect(summary.getByText(loss)).toBeVisible({ visible })
        await expect(summary.getByText(gain)).toBeVisible({ visible })
      }
      await expectStreaks(true)
      await toggle.click()
      await expectStreaks(false)
      await toggle.click()
      await expectStreaks(true)
    },

    async canReviewExperienceAfterFiltering(side: string, expected: string[]) {
      await select(side)
      const summary = page.getByRole('region', { name: '거래 요약' })
      const trades = page.getByRole('region', { name: '거래 내역' })
      await expect(trades.getByRole('table')).toBeVisible()
      await expect(trades.getByRole('region', { name: '거래 요약' })).toHaveCount(0)
      await expect(table.getByRole('cell', { name: side })).toBeInViewport()
      await expect(page.getByRole('tab', { name: side })).toHaveAttribute('aria-selected', 'true')
      for (const text of expected) await expect(summary).toContainText(text)
    },

    async canFilterTrades(side: string, cells: string[]) {
      await select(side)
      await expect(table.getByRole('cell')).toHaveText(cells)
      await expect(table.getByRole('cell', { name: `${side} ${cells[1]}주` })).toBeVisible()
    },

    async canSeeAllTrades(count: number) {
      await select('전체')
      await expect(table.getByRole('columnheader')).toHaveText(['거래일', '체결량', '거래가', '거래금액'])
      await expect(table.getByRole('row')).toHaveCount(count + 1)
      await expect(page.getByText(/CSV/)).toHaveCount(0)
    },

    async hasBuyTrades(count: number, withSale = false) {
      const fills = Array.from({ length: count }, (_, i) => ({
        ...result.fills[0], date: '2025-01-' + (10 + i),
      }))
      if (withSale) fills.push(result.fills[1])
      api.replyNext({ ...result, fills })
      await page.goto('/')
      await expect(table.getByRole('row')).toHaveCount(fills.length + 1)
    },

    async canKeepTradeLayout(longTab: string, shortTab: string) {
      const viewport = page.getByRole('region', { name: '거래 표' })
      const overflow = () => viewport.evaluate(el => el.scrollHeight > el.clientHeight)
      const layout = () => table.getByRole('columnheader').evaluateAll(headers =>
        headers.map(header => header.getBoundingClientRect().right),
      )
      await expect(page.getByRole('heading', { name: '거래 내역', exact: true })).toBeVisible()
      await select(longTab)
      await expect.poll(overflow).toBe(true)
      const positions = await layout()

      await select(shortTab)
      await expect.poll(overflow).toBe(false)
      expect(await layout()).toEqual(positions)

      await select(longTab)
      await expect.poll(overflow).toBe(true)
      expect(await layout()).toEqual(positions)
    },

    async canScrollTradesAtWidth(width: number) {
      await page.setViewportSize({ width, height: 720 })
      const panel = page.getByRole('tabpanel', { name: '전체' })
      await panel.scrollIntoViewIfNeeded()
      await panel.getByRole('region', { name: '거래 표' }).evaluate(el => el.scrollTo(el.scrollWidth, el.scrollHeight))
      await expect(panel.getByRole('columnheader', { name: '거래금액' })).toBeInViewport()
      await expect(panel.getByRole('cell').last()).toBeInViewport()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    },

    async canSeeEmptyTrades(side: string, message: string) {
      await select(side)
      await expect(page.getByText(message)).toBeVisible()
    },
  }
}
