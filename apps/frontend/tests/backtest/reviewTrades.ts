import { expect, type Page } from '@playwright/test'
import { result } from '../backtestFixture'
import type { BacktestApi } from './api'

export function reviewTrades(page: Page, api: BacktestApi) {
  const table = page.getByRole('table', { name: '거래 내역' })
  const select = (name: string) => page.getByRole('tab', { name, exact: true }).click()

  return {
    async canReviewExperienceAfterFiltering(side: string, expected: string[]) {
      await select(side)
      await page.getByRole('button', { name: '요약 접기' }).click()
      const summary = page.getByRole('region', { name: '투자 경험' })
      await expect(summary).toBeHidden()
      await expect(table.getByRole('cell', { name: side })).toBeInViewport()
      await page.getByRole('button', { name: '요약 펼치기' }).click()
      await expect(page.getByRole('tab', { name: side })).toHaveAttribute('aria-selected', 'true')
      for (const text of expected) await expect(summary).toContainText(text)
    },

    async canFilterTrades(side: string, cells: string[]) {
      await select(side)
      await expect(table.getByRole('cell')).toHaveText(cells)
    },

    async canSeeAllTrades(count: number) {
      await select('전체')
      await expect(table.getByRole('columnheader')).toHaveText(['체결일', '구분', '체결가', '수량', '거래 금액'])
      await expect(table.getByRole('row')).toHaveCount(count + 1)
      await expect(page.getByText(/CSV/)).toHaveCount(0)
    },

    async hasBuyTrades(count: number) {
      const fills = Array.from({ length: count }, (_, i) => ({
        ...result.fills[0], date: '2025-01-' + (10 + i),
      }))
      api.replyNext({ ...result, fills })
      await page.goto('/')
      await expect(table.getByRole('row')).toHaveCount(count + 1)
    },

    async canScrollTradesAtWidth(width: number) {
      await page.setViewportSize({ width, height: 720 })
      const panel = page.getByRole('tabpanel', { name: '전체' })
      await panel.scrollIntoViewIfNeeded()
      await panel.evaluate(el => el.scrollTo(el.scrollWidth, el.scrollHeight))
      await expect(panel.getByRole('columnheader', { name: '거래 금액' })).toBeInViewport()
      await expect(panel.getByRole('cell').last()).toBeInViewport()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    },

    async canSeeEmptyTrades(side: string, message: string) {
      await select(side)
      await expect(page.getByText(message)).toBeVisible()
    },
  }
}
