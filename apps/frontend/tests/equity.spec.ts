import { expect, test } from '@playwright/test'
import { chartData } from '../src/backtest/performance/equity'
import { initial, result } from './backtestFixture'
import { openBacktest } from './backtestFlow'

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
  const { requests, mode, chooseMode, equityChart, selectFirstDay } = await openBacktest(page)
  await expect(mode('Range Bar')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByText('일일 손익 0원')).toBeVisible()
  await selectFirstDay()
  await expect(page.getByText('일일 손익 +500,000원')).toBeVisible()
  await equityChart.press('ArrowRight')
  await expect(equityChart).toHaveAttribute('aria-valuenow', '1')
  for (const name of ['OHLC', 'Simple', 'Range Bar']) {
    await chooseMode(name)
    await expect(mode(name)).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByText('2025.01.03', { exact: true })).toBeVisible()
    await expect(page.getByText('일일 손익 -250,000원')).toBeVisible()
    if (name === 'OHLC') await expect(page.getByText(/시작 10,125,000원/)).toBeVisible()
  }
  expect(requests).toHaveLength(1)
})

test('차트를 확대하고 닫아도 탭과 평가 방식, 선택한 거래일을 유지한다', async ({ page }) => {
  const { chooseMode, selectFirstDay, expand, expandChart } = await openBacktest(page)
  const ohlc = await chooseMode('OHLC')
  await selectFirstDay()
  const dialog = await expandChart()
  await expect(dialog.getByText('일일 손익 +500,000원')).toBeVisible()
  await expect(ohlc).toHaveAttribute('aria-pressed', 'true')
  await dialog.getByRole('tab', { name: '주가' }).click()
  await page.keyboard.press('Escape')
  await expect(expand).toBeFocused()
  await expect(page.getByRole('slider', { name: '종가 추이' })).toBeVisible()
  await page.getByRole('tab', { name: '자산 추이' }).click()
  await expect(ohlc).toHaveAttribute('aria-pressed', 'true')
})

test('좁은 화면에서도 차트와 가이드를 열고 닫을 수 있다', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  const { expandChart } = await openBacktest(page)
  const guide = page.getByRole('button', { name: '이용 가이드' })
  await guide.click()
  await expect(page.getByRole('dialog')).toContainText('Range Bar')
  await page.keyboard.press('Escape')
  await expect(guide).toBeFocused()
  const dialog = await expandChart()
  await expect(dialog.getByRole('slider')).toBeVisible()
  await page.getByRole('button', { name: '차트 축소' }).click()
  await expect(dialog).toHaveCount(0)
  for (const width of [320, 390, 960, 961, 1440]) {
    await page.setViewportSize({ width, height: 720 })
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  }
})
