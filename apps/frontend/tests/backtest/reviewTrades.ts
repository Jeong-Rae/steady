import { expect, type Page } from '@playwright/test'
import { defaults, result } from '../backtestFixture'
import { defaultHeight } from '../viewports'
import type { BacktestApi } from './api'

export function reviewTrades(page: Page, api: BacktestApi) {
  const summary = page.getByRole('region', { name: '거래 요약' })
  const trades = page.getByRole('region', { name: '거래 내역' })
  const viewport = trades.getByRole('region', { name: '거래 목록' })
  const items = trades.getByRole('listitem')

  async function expectTrade(side: string, details: readonly string[]) {
    await expect(items).toHaveCount(1)
    await expect(items.getByTitle(side)).toHaveText(details[1])
    for (const text of details) await expect(items.getByText(text, { exact: true })).toBeVisible()
    await expect(items).toContainText('거래금액')
  }

  const select = (name: string) => page.getByRole('radio', { name, exact: true }).click()

  return {
    async canDisplayDollars(rate: string, equity: string, price: string, total: string) {
      const currency = page.getByRole('radiogroup', { name: '표시 통화' })
      const input = page.getByLabel('달러당 원화 환율')
      const valuation = page.getByRole('region', { name: '평가가치' })


      await currency.getByRole('radio', { name: '달러' }).click()
      await expect(valuation).toContainText('10,375달러')
      await expect(page.getByLabel('초기 투자금')).toHaveValue('10,000')
      await input.fill('0')
      await expect(input).toHaveAccessibleDescription('0보다 큰 환율을 입력해 주세요.')
      await expect(page.getByRole('button', { name: '백테스트 실행' })).toBeDisabled()


      await expect(valuation).toContainText('10,375,000원')


      await input.fill(rate)


      await expect(page.getByLabel('초기 투자금')).toHaveValue('8,000')
      await expect(page.getByRole('region', { name: '실행 조건' })).toContainText('8,000달러')
      await expect(page.getByRole('slider', { name: '자산 추이' })).toHaveAttribute('aria-valuetext', /달러/)
      await expect(valuation).toContainText(equity)
      await expect(trades).toContainText(price)
      await expect(trades).toContainText(total)
      await expect(summary).toContainText('평균 매수가 ' + price)


      await currency.getByRole('radio', { name: '원', exact: true }).click()


      await expect(valuation).toContainText('10,375,000원')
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
      await expect(page.getByRole('slider', { name: '자산 추이' })).toBeVisible()
      await expect(page.getByRole('region', { name: '평가가치' })).toContainText('10,375,000원')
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
      await expect(trades.getByText(/거래가 없어요|백테스트가 완료되면/)).toHaveCount(0)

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
      await expect(items.getByTitle(side)).toBeInViewport()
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
