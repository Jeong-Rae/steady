import { expect, test } from '@playwright/test'
import { defaults, type Conditions } from '../src/backtest/model'
import { result } from './backtestFixture'

test('편집과 초기화는 실행한 결과를 유지하고, 실행할 때만 선택한 전략의 조건을 보낸다', async ({ page }) => {
  const requests: Conditions[] = []
  await page.route('**/api/backtests', route => {
    requests.push(route.request().postDataJSON())
    return route.fulfill({ json: result })
  })
  await page.goto('/')
  const run = page.getByRole('button', { name: '백테스트 실행' })
  const summary = page.locator('.criteria')
  const cash = page.getByLabel('초기 투자금')
  const short = page.getByLabel('단기 이동평균')
  await expect(summary).toContainText('10,000,000원')
  await cash.fill('5000000')
  await short.fill('20')
  await expect(run).toBeDisabled()
  await expect(summary).toContainText('10,000,000원')
  await page.getByLabel('투자 전략').click()
  await page.getByRole('option', { name: '매수 후 보유' }).click()
  await expect(run).toBeEnabled()
  expect(requests).toEqual([defaults])

  await run.click()
  await expect(summary).toContainText('매수 후 보유')
  await expect(summary).toContainText('5,000,000원')
  expect(requests[1]).toEqual({
    symbol: '005930', strategy: 'BUY_AND_HOLD', initialCash: 5000000,
    start: '2025-01-01', end: '2025-12-31',
  })
  await expect(cash).toHaveValue('5,000,000')
  await page.getByRole('button', { name: '설정 초기화' }).click()
  await expect(short).toHaveValue('5')
  await expect(cash).toHaveValue('10,000,000')
  await expect(summary).toContainText('5,000,000원')
  expect(requests).toHaveLength(2)
})

test('같은 조건을 다시 실행하면 한 번만 요청하고 선택한 차트 모드를 유지한다', async ({ page }) => {
  const requests: Conditions[] = []
  await page.route('**/api/backtests', route => {
    requests.push(route.request().postDataJSON())
    return route.fulfill({ json: { ...result, finalEquity: requests.length === 1 ? 10000000 : result.finalEquity } })
  })
  await page.goto('/')
  const mode = page.getByRole('button', { name: 'OHLC' })
  await mode.click()
  await page.getByRole('button', { name: '백테스트 실행' }).click()
  await expect(page.locator('.summary dd').filter({ hasText: '10,375,000원' })).toBeVisible()
  await expect(mode).toHaveAttribute('aria-pressed', 'true')
  expect(requests).toEqual([defaults, defaults])
})
