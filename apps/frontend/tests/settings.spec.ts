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

test('초기 투자금이 1억 원을 넘으면 직전 값을 유지하고 실행한 금액으로 손익을 계산한다', async ({ page }) => {
  const requests: Conditions[] = []
  await page.route('**/api/backtests', route => {
    const request = route.request().postDataJSON()
    requests.push(request)
    return route.fulfill({ json: { ...result, finalEquity: request.initialCash + 375000 } })
  })
  await page.goto('/')
  const cash = page.getByLabel('초기 투자금')
  const run = page.getByRole('button', { name: '백테스트 실행' })
  await expect(page.locator('.criteria')).toContainText('10,000,000원')
  await cash.fill('')
  await expect(run).toBeDisabled()
  await cash.fill('1')
  await expect(run).toBeEnabled()
  await cash.fill('100000001')
  await expect(cash).toHaveValue('1')
  await cash.fill('100,000,000')
  await cash.press('End')
  await cash.press('9')
  await expect(cash).toHaveValue('100000000')
  await run.click()
  await expect(page.locator('.summary')).toContainText('100,375,000원')
  await expect(cash).toHaveValue('100,000,000')
  await cash.fill('1000')
  await expect(page.locator('.summary')).toContainText('+375,000원')
  expect(requests.map(request => request.initialCash)).toEqual([10000000, 100000000])
})

test('계산 안내를 표시한 뒤 요청이 실패하면 같은 조건으로 다시 시도한다', async ({ page }) => {
  const requests: Conditions[] = []
  const pending = Promise.withResolvers<void>()
  await page.route('**/api/backtests', async route => {
    requests.push(route.request().postDataJSON())
    if (requests.length === 1) {
      await pending.promise
      return route.fulfill({ status: 500 })
    }
    return route.fulfill({ json: result })
  })
  await page.goto('/')
  await expect(page.getByText('백테스트 결과를 계산하고 있어요.')).toBeVisible()
  await expect(page.getByRole('main')).toHaveAttribute('aria-busy', 'true')
  pending.resolve()
  await expect(page.getByRole('alert')).toBeVisible()
  await page.getByRole('button', { name: '다시 시도' }).click()
  await expect(page.locator('.summary')).toContainText('10,375,000원')
  await expect(page.getByRole('main')).toHaveAttribute('aria-busy', 'false')
  expect(requests).toEqual([defaults, defaults])
})

test('날짜의 범위와 순서를 안내하고 유효한 기간만 실행한다', async ({ page }) => {
  const requests: Conditions[] = []
  await page.route('**/api/backtests', route => {
    requests.push(route.request().postDataJSON())
    return route.fulfill({ json: result })
  })
  await page.goto('/')
  const start = page.getByLabel('시작일')
  const end = page.getByLabel('종료일')
  const run = page.getByRole('button', { name: '백테스트 실행' })
  const error = page.getByRole('alert')
  await start.fill('2021-01-01')
  await start.blur()
  await expect(start).toHaveAccessibleDescription('2021.12.20부터 2026.12.17까지 선택할 수 있어요.')
  await expect(run).toBeDisabled()
  await start.fill('2021-12-20')
  await end.fill('2026-12-18')
  await expect(end).toHaveAttribute('aria-invalid', 'true')
  await expect(run).toBeDisabled()
  await end.fill('')
  await expect(error).toContainText('모두 입력')
  await expect(page.getByRole('button', { name: /3\s*개월/ })).toBeDisabled()
  await end.fill('2024-01-01')
  await start.fill('2025-01-01')
  await expect(error).toContainText('더 이른 날짜')
  await expect(run).toBeDisabled()
  await end.fill('2025-01-01')
  await expect(run).toBeEnabled()
  await start.fill('2021-12-20')
  await end.fill('2026-12-17')
  await expect(error).toHaveCount(0)
  await expect(start).toHaveAttribute('aria-invalid', 'false')
  await run.click()
  await expect.poll(() => requests.length).toBe(2)
  expect(requests[1]).toMatchObject({ start: '2021-12-20', end: '2026-12-17' })
})
