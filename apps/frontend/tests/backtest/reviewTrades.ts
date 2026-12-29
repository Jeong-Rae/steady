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
      await expect(table.locator('td:first-child')).toHaveCount(count)
      await expect(page.getByText(/CSV/)).toHaveCount(0)
    },

    async hasTradesAcrossYears(buyDate: string, sellDate: string) {
      const [buy, sell] = result.fills
      const dates = new Map([[buy.date, buyDate], [sell.date, sellDate]])
      api.replyNext({
        ...result,
        fills: [{ ...buy, date: buyDate }, { ...sell, date: sellDate }],
        series: result.series.map(({ candle, equity }) => ({
          candle: { ...candle, date: dates.get(candle.date) ?? candle.date }, equity,
        })),
      })
      await page.goto('/')
      await expect(table).toBeVisible()
    },

    async canReviewTradeYears(side: string, groups: { year: string; dates: string[] }[]) {
      await select(side)
      await expect(table.getByRole('separator')).toHaveText(groups.map(group => group.year))
      for (const { year, dates } of groups) {
        const rows = table.getByRole('rowgroup').filter({ has: page.getByRole('separator', { name: year }) })
        await expect(rows.locator('td:first-child')).toHaveText(dates)
      }
      expect(api.requests).toEqual([defaults])
    },

    async hasBuyTrades(count: number) {
      const fills = Array.from({ length: count }, (_, i) => ({
        ...result.fills[0], date: '2025-01-' + (10 + i),
      }))
      api.replyNext({ ...result, fills })
      await page.goto('/')
      await expect(table.locator('td:first-child')).toHaveCount(count)
    },

    async canScrollTradesAtWidth(width: number) {
      await page.setViewportSize({ width, height: 720 })
      const panel = page.getByRole('tabpanel', { name: '전체' })
      await panel.scrollIntoViewIfNeeded()
      await panel.evaluate(el => el.scrollTo(el.scrollWidth, el.scrollHeight))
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
