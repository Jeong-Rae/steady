import { expect, test as base, type Page } from '@playwright/test'
import { result } from '../backtestFixture'
import { mockBacktests } from './api'
import { configure } from './configure'
import { exploreChart } from './exploreChart'
import { navigate } from './navigate'
import { reviewTrades } from './reviewTrades'

async function createInvestor(page: Page) {
  const api = await mockBacktests(page)
  return {
    async hasResult(finalEquity = result.finalEquity) {
      api.replyNext({ ...result, finalEquity })
      await page.goto('/')
      await expect(page.getByRole('region', { name: '평가가치' })).toContainText(finalEquity.toLocaleString('ko-KR') + '원')
    },
    ...configure(page, api),
    ...exploreChart(page, api.requests),
    ...navigate(page),
    ...reviewTrades(page, api),
  }
}

type Investor = Awaited<ReturnType<typeof createInvestor>>
export const test = base.extend<{ investor: Investor }>({
  investor: async ({ page }, use) => use(await createInvestor(page)),
})
