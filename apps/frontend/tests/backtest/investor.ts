import type { Instrument } from '../../src/backtest/instruments'
import { expect, test as base, type Page } from '@playwright/test'
import { result } from '../backtestFixture'
import { mockBacktests } from './api'
import { configure } from './configure'
import { exploreChart } from './exploreChart'
import { layout } from './layout'
import { navigate } from './navigate'
import { reviewTrades } from './reviewTrades'

async function createInvestor(page: Page) {
  const api = await mockBacktests(page)
  return {
    hasInstrument(instrument: Instrument) {
      api.addInstrument(instrument)
    },
    async hasResult(finalEquity = Number(result.finalEquity)) {
      api.replyNext({ ...result, finalEquity: String(finalEquity) })
      await page.goto('/')
      await expect(page.getByRole('region', { name: '평가가치' })).toContainText(finalEquity.toLocaleString('ko-KR') + '원')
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
