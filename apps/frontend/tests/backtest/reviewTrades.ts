import { expect, type Page } from '@playwright/test'
import { defaults, result } from '@tests/backtestFixture'
import { defaultHeight } from '@tests/viewports'
import type { BacktestApi } from '@tests/backtest/api'

export function reviewTrades(page: Page, api: BacktestApi) {
  const summary = page.getByRole('region', { name: '거래 요약' })
  const trades = page.getByRole('region', { name: '거래 내역' })
  const viewport = trades.getByRole('region', { name: '거래 목록' })
  const items = trades.getByRole('listitem')

  async function expectTrade(side: string, details: readonly string[]) {
    await expect(items).toHaveCount(1)
    await expect(items.getByText(side, { exact: true })).toBeVisible()
    for (const text of details) await expect(items.getByText(text, { exact: true })).toBeVisible()
    await expect(items).toContainText('거래금액')
  }

  const select = (name: string) => page.getByRole('radio', { name, exact: true }).click()

  return {
    async hasRecoveredFromFirstDayLoss() {
      api.replyNext({
        ...result, maxDrawdown: 0.1, cumulativeReturn: 0, finalEquity: '10000000',
        fills: [result.fills[0]],
        series: [
          { candle: { ...result.series[0].candle, low: '72000', close: '72000' }, equity: '9000000' },
          { candle: { ...result.series[1].candle, close: '80000' }, equity: '10000000' },
        ],
      })
      await page.goto('/')
    },

    async canReadMetricHelp(label: string, explanation: string) {
      const button = page.getByRole('button', { name: label + ' 도움말' })
      const bubble = page.getByRole('tooltip')
      await button.tap()
      await expect(bubble).toContainText(explanation)
      await expect(bubble).toBeInViewport({ ratio: 0.99 })
      await button.tap()
      await expect(bubble).toHaveCount(0)
      await button.tap()
      await expect(bubble).toBeVisible()
      await page.getByRole('heading', { name: '투자 손익 상세' }).tap()
      await expect(bubble).toHaveCount(0)
      expect(api.requests).toEqual([defaults])
    },

    async canReadRiskHelp() {
      const button = page.getByRole('button', { name: '고점 대비 최대 하락률 도움말' })
      const bubble = page.getByRole('tooltip')
      await button.hover()
      await expect(bubble).toContainText('추가 납입의 영향은 제외해요.')
      await page.keyboard.press('Escape')
      await expect(bubble).toHaveCount(0)
      await button.press('Enter')
      await expect(bubble).toContainText('이전 고점')
      await button.press('Tab')
      await expect(bubble).toHaveCount(0)
    },

    async canReadSummary(expected: string[]) {
      const panel = page.getByRole('region', { name: '투자 결과 요약' })
      for (const item of expected) await expect(panel).toContainText(item)
      await expect(panel.getByText('자산 구성')).toHaveCount(0)
      await expect(summary.getByText('최대 하락과 회복')).toHaveCount(0)
      await expect(summary.getByText('주식 보유')).toHaveCount(0)
      expect(await panel.evaluate(el => el.scrollHeight <= el.clientHeight)).toBe(true)
    },

    async canConvertSummaryOnly(expected: string) {
      const panel = page.getByRole('region', { name: '투자 결과 요약' })
      await panel.getByRole('radio', { name: '달러' }).click()
      await expect(panel).toContainText(expected)
      await expect(page.getByLabel('시작 투자금')).toHaveValue('10,000,000')
      await expect(trades).toContainText('80,000원')
      expect(api.requests).toEqual([defaults])
    },

    async canDisplayDollars(expected: string) {
      const currency = page.getByRole('radiogroup', { name: '투자 통화' })
      const valuation = page.getByRole('region', { name: '투자 결과 요약' })
      const chart = page.getByRole('slider', { name: '자산 변화' })

      await currency.getByRole('radio', { name: '달러' }).click()
      await expect(valuation).toContainText(expected)
      await expect(valuation).toContainText('+250달러')
      await expect(summary).toContainText('-166.67달러')
      await expect(trades).toContainText('53.333달러')
      await expect(page.getByLabel('시작 투자금')).toHaveValue('10,000')
      await expect(chart).toHaveAttribute('aria-valuetext', /달러/)
      await currency.getByRole('radio', { name: '원', exact: true }).click()
      await expect(valuation).toContainText('10,375,000원')
      await expect(trades).toContainText('80,000원')
      await expect(chart).toHaveAttribute('aria-valuetext', /원/)
      expect(api.requests).toEqual([defaults])
    },

    async hasTradeSummaryError() {
      await page.addInitScript(() => {
        const format = Number.prototype.toLocaleString
        Number.prototype.toLocaleString = function (locales, options) {
          if (options?.style === 'percent' && options.maximumFractionDigits === 1) {
            throw new Error('거래일 비율 표시 실패')
          }
          return format.call(this, locales, options)
        }
        window.addEventListener('restore-format', () => { Number.prototype.toLocaleString = format }, { once: true })
      })
      await page.goto('/')
      await expect(summary.getByRole('alert')).toBeVisible()
    },

    async canRestoreSummaryWithoutRerun(side: string, expectedSummary: string) {
      await select(side)
      await expect(items).toHaveCount(1)
      await expect(page.getByRole('slider', { name: '자산 변화' })).toBeVisible()
      await expect(page.getByRole('region', { name: '투자 결과 요약' })).toContainText('10,375,000원')
      await page.evaluate(() => window.dispatchEvent(new Event('restore-format')))

      await summary.getByRole('button', { name: '다시 표시' }).click()

      await expect(summary.getByRole('alert')).toBeHidden()
      await expect(summary).toContainText(expectedSummary)
      await expect(trades.getByRole('radio', { name: side, checked: true })).toBeVisible()
      expect(api.requests).toEqual([defaults])
    },

    async canSelectWhileLoading({ side, headings, dailyProfit, details }: {
      side: string; headings: string[]; dailyProfit: RegExp; details: readonly string[]
    }) {
      const respond = api.holdNext()
      await page.goto('/')
      await expect.poll(() => api.requests).toEqual([defaults])
      await select(side)

      await expect(trades.getByRole('radio', { name: side })).toBeChecked()
      await expect(summary.getByRole('heading', { level: 3 })).toHaveText(headings)
      await expect(items).toHaveCount(0)
      await expect(trades.getByText(/거래가 없어요|투자 결과를 받으면/)).toHaveCount(0)

      respond({ json: result })
      await expectTrade(side, details)
      await expect(trades.getByRole('radio', { name: side })).toBeChecked()
      await expect(summary.getByRole('heading', { level: 3 })).toHaveText([
        dailyProfit, ...headings.slice(1),
      ])
      expect(api.requests).toEqual([defaults])
    },

    async canToggleStreaks(loss: string, gain: string) {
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
      await expect(trades.getByRole('list')).toBeVisible()
      await expect(trades.getByRole('region', { name: '거래 요약' })).toHaveCount(0)
      await expect(items.getByText(side, { exact: true })).toBeInViewport()
      await expect(page.getByRole('radio', { name: side })).toBeChecked()
      for (const text of expected) await expect(summary).toContainText(text)
    },

    async canFilterTrades(side: string, details: readonly string[]) {
      await select(side)
      await expectTrade(side, details)
    },

    async canSeeAllTrades(count: number) {
      await select('전체')
      await expect(items).toHaveCount(count)
      await expect(page.getByText(/CSV/)).toHaveCount(0)
    },

    async hasTradesAcrossMonths(buyDate: string, sellDate: string) {
      const [buy, sell] = result.fills
      const [first, , last] = result.series
      api.replyNext({
        ...result,
        fills: [{ ...buy, date: buyDate }, { ...sell, date: sellDate }],
        series: [
          { ...first, candle: { ...first.candle, date: buyDate } },
          { ...last, candle: { ...last.candle, date: sellDate } },
        ],
      })
      await page.goto('/')
      await expect(items).toHaveCount(2)
    },

    async canReviewTradeMonths(side: string, groups: { month: string; dates: string[] }[]) {
      await select(side)
      await expect(trades.getByRole('separator')).toHaveText(groups.map(group => group.month))
      for (const { month, dates } of groups) {
        const list = trades.getByRole('list', { name: month, exact: true })
        await expect(list.locator('time')).toHaveText(dates)
        await expect(list.locator('hr')).toHaveCount(dates.length - 1)
        await expect(list.locator('li:last-child hr')).toHaveCount(0)
      }
      expect(api.requests).toEqual([defaults])
    },

    async hasBuyTrades(count: number, withSale = false) {
      const fills = Array.from({ length: count }, (_, i) => ({
        ...result.fills[0], date: '2025-01-' + (10 + i),
      }))
      if (withSale) fills.push(result.fills[1])
      api.replyNext({ ...result, fills })
      await page.goto('/')
      await expect(items).toHaveCount(fills.length)
    },

    async canKeepTradeLayout(longTab: string, shortTab: string) {
      const overflow = () => viewport.evaluate(el => el.scrollHeight > el.clientHeight)
      const amountEdge = () => items.first().getByText('거래금액').evaluate(el => el.getBoundingClientRect().right)

      await expect(trades.getByRole('heading', { name: '거래 내역', exact: true })).toBeVisible()
      await select(longTab)
      await expect.poll(overflow).toBe(true)
      const edge = await amountEdge()

      await select(shortTab)
      await expect.poll(overflow).toBe(false)
      expect(await amountEdge()).toBe(edge)

      await select(longTab)
      await expect.poll(overflow).toBe(true)
      expect(await amountEdge()).toBe(edge)
    },

    async canScrollTradesAtWidth(width: number, lastDate: string, total: string) {
      await page.setViewportSize({ width, height: defaultHeight })
      await viewport.scrollIntoViewIfNeeded()
      await viewport.evaluate(el => el.scrollTo(0, el.scrollHeight))
      await expect(items.last().getByText(total, { exact: true })).toBeInViewport()
      await expect(items.last().getByText(lastDate)).toBeInViewport()
      expect(await viewport.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    },

    async canSeeEmptyTrades(side: string, message: string) {
      await select(side)
      await expect(page.getByText(message)).toBeVisible()
    },
  }
}
