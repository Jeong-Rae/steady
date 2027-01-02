import type { Instrument } from '@/backtest/instruments'
import { expect, test as base, type Page } from '@playwright/test'
import { additionalDeposit, result } from '@tests/backtestFixture'
import { mockBacktests } from '@tests/backtest/api'
import { configure } from '@tests/backtest/configure'
import { exploreChart } from '@tests/backtest/exploreChart'
import { layout } from '@tests/backtest/layout'
import { navigate } from '@tests/backtest/navigate'
import { reviewTrades } from '@tests/backtest/reviewTrades'

async function createInvestor(page: Page) {
  const api = await mockBacktests(page)
  return {
    hasInstrument(instrument: Instrument) {
      api.addInstrument(instrument)
    },
    async hasResult(finalEquity = Number(result.finalEquity)) {
      api.replyNext({ ...result, finalEquity: String(finalEquity) })
      await page.goto('/')
      await expect(page.getByRole('region', { name: '투자 결과 요약' })).toContainText(finalEquity.toLocaleString('ko-KR') + '원')
    },
    async hasAdditionalDeposit() {
      api.replyNext(additionalDeposit)
      await page.goto('/')
    },
    async hasSplitPrices() {
      api.replyNext({
        ...result,
        fills: [],
        series: [
          { candle: { date: '2018-04-27', open: '53380', high: '53640', low: '52440', close: '53000', sharesPerOldShare: 50 }, equity: '10000000' },
          { candle: { date: '2018-05-04', open: '53000', high: '53900', low: '51800', close: '51900', sharesPerOldShare: 1 }, equity: '10000000' },
        ],
      })
      await page.goto('/')
    },
    ...configure(page, api),
    ...exploreChart(page, api.requests),
    ...layout(page),
    ...navigate(page, api),
    ...reviewTrades(page, api),
  }
}

type Investor = Awaited<ReturnType<typeof createInvestor>>
export const test = base.extend<{ investor: Investor }>({
  investor: async ({ page }, use) => use(await createInvestor(page)),
})
