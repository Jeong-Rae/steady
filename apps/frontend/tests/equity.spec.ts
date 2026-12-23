import { expect, test } from '@playwright/test'
import { chartData } from '../src/backtest/performance/equity'
import type { Result } from '../src/backtest/model'

const initial = 10_000_000
const result: Result = {
  finalEquity: 10_375_000,
  cumulativeReturn: 0.0375,
  maxDrawdown: 250_000 / 10_500_000,
  fills: [
    { date: '2025-01-02', side: 'BUY', price: 80_000, quantity: 125 },
    { date: '2025-01-06', side: 'SELL', price: 83_000, quantity: 125 },
  ],
  series: [
    { candle: { date: '2025-01-02', open: 80000, high: 86000, low: 79000, close: 84000 }, equity: 10500000 },
    { candle: { date: '2025-01-03', open: 81000, high: 85000, low: 80000, close: 82000 }, equity: 10250000 },
    { candle: { date: '2025-01-06', open: 83000, high: 90000, low: 80000, close: 89000 }, equity: 10375000 },
    { candle: { date: '2025-01-07', open: 89000, high: 91000, low: 88000, close: 90000 }, equity: 10375000 },
  ],
}

test('Range Bar는 초기 투자금과 직전 마감액을 기준으로 상승·하락·보합을 표시한다', () => {
  const bars = chartData(result, initial, 'range')
  expect(bars.map(({ open, high, low, close, profit }) => [open, high, low, close, profit])).toEqual([
    [10000000, 10500000, 10000000, 10500000, 500000],
    [10500000, 10500000, 10250000, 10250000, -250000],
    [10250000, 10375000, 10250000, 10375000, 125000],
    [10375000, 10375000, 10375000, 10375000, 0],
  ])
})

test('OHLC는 시가 체결 후 보유 수량으로 평가하고 Simple은 마감 평가액을 그대로 쓴다', () => {
  const bars = chartData(result, initial, 'ohlc')
  expect(bars.map(({ open, high, low, close }) => [open, high, low, close])).toEqual([
    [10000000, 10750000, 9875000, 10500000],
    [10125000, 10625000, 10000000, 10250000],
    [10375000, 10375000, 10375000, 10375000],
    [10375000, 10375000, 10375000, 10375000],
  ])
  expect(chartData(result, initial, 'simple').map(day => day.value)).toEqual(result.series.map(p => p.equity))
})

test('모드를 바꿔도 같은 결과에서 선택한 거래일의 손익을 보여 준다', async ({ page }) => {
  let requests = 0
  await page.route('**/api/backtests', route => {
    requests++
    return route.fulfill({ json: result })
  })
  await page.goto('/')
  const mode = (name: string) => page.getByRole('button', { name, exact: true })
  const chart = page.getByRole('slider', { name: '자산 추이' })
  await expect(mode('Range Bar')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByText('일일 손익 0원')).toBeVisible()
  await chart.press('Home')
  await expect(page.getByText('일일 손익 +500,000원')).toBeVisible()
  await chart.press('ArrowRight')
  for (const name of ['OHLC', 'Simple', 'Range Bar']) {
    await mode(name).click()
    await expect(mode(name)).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByText('2025.01.03', { exact: true })).toBeVisible()
    await expect(page.getByText('일일 손익 -250,000원')).toBeVisible()
    if (name === 'OHLC') await expect(page.getByText(/시작 10,125,000원/)).toBeVisible()
  }
  expect(requests).toBe(1)
})
