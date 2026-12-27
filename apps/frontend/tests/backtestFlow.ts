import type { Page } from '@playwright/test'
import type { Conditions, Result } from '../src/backtest/model'
import { result } from './backtestFixture'

type Response = { json: Result } | { status: number }
type Respond = (conditions: Conditions, attempt: number) => Response | Promise<Response>

export async function openBacktest(page: Page, respond: Respond = () => ({ json: result })) {
  const requests: Conditions[] = []
  await page.route('**/api/backtests', async route => {
    const conditions: Conditions = route.request().postDataJSON()
    requests.push(conditions)
    await route.fulfill(await respond(conditions, requests.length))
  })
  await page.goto('/')

  const mode = (name: string) => page.getByRole('button', { name, exact: true })
  const expand = page.getByRole('button', { name: '차트 확대' })
  const equityChart = page.getByRole('slider', { name: '자산 추이' })
  return {
    requests,
    run: page.getByRole('button', { name: '백테스트 실행' }),
    criteria: page.locator('.criteria'),
    summary: page.locator('.summary'),
    cash: page.getByLabel('초기 투자금'),
    start: page.getByLabel('시작일'),
    end: page.getByLabel('종료일'),
    threeMonths: page.getByRole('button', { name: /3\s*개월/ }),
    strategy: page.getByRole('combobox'),
    async chooseStrategy(name: string) {
      await page.getByLabel('투자 전략').click()
      await page.getByRole('option', { name }).click()
    },
    mode,
    async chooseMode(name: string) {
      const button = mode(name)
      await button.click()
      return button
    },
    equityChart,
    selectFirstDay: () => equityChart.press('Home'),
    expand,
    async expandChart() {
      await expand.click()
      return page.getByRole('dialog')
    },
  }
}
