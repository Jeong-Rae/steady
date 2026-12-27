import { expect, test } from '@playwright/test'
import { chartData } from '../src/backtest/performance/equity'
import { initial, result } from './backtestFixture'

test('레인지바는 초기 투자금과 직전 마감액을 기준으로 상승·하락·보합을 표시한다', () => {
  const bars = chartData(result, initial, 'range')
  expect(bars.map(({ open, high, low, close, profit }) => [open, high, low, close, profit])).toEqual([
    [10000000, 10500000, 10000000, 10500000, 500000],
    [10500000, 10500000, 10250000, 10250000, -250000],
    [10250000, 10375000, 10250000, 10375000, 125000],
    [10375000, 10375000, 10375000, 10375000, 0],
  ])
})

test('캔들은 시가 체결 후 보유 수량으로 평가하고 영역과 베이스라인은 마감 평가액을 쓴다', () => {
  const bars = chartData(result, initial, 'candle')
  expect(bars.map(({ open, high, low, close }) => [open, high, low, close])).toEqual([
    [10000000, 10750000, 9875000, 10500000],
    [10125000, 10625000, 10000000, 10250000],
    [10375000, 10375000, 10375000, 10375000],
    [10375000, 10375000, 10375000, 10375000],
  ])
  for (const mode of ['area', 'baseline'] as const) {
    expect(chartData(result, initial, mode).map(day => day.value)).toEqual(result.series.map(p => p.equity))
  }
})

test('모드를 바꿔도 같은 결과에서 선택한 거래일의 손익을 보여 준다', async ({ page }) => {
  let requests = 0
  await page.route('**/api/backtests', route => {
    requests++
    return route.fulfill({ json: result })
  })
  await page.goto('/')
  const mode = page.getByRole('combobox', { name: '차트 모양' })
  const chart = page.getByRole('slider', { name: '자산 추이' })
  await expect(mode).toHaveText('영역')
  await mode.press('Enter')
  const options = page.getByRole('option')
  const names = ['레인지바', '캔들', '영역', '베이스라인']
  await expect(options).toHaveCount(names.length)
  for (const [index, name] of names.entries()) {
    await expect(options.nth(index)).toHaveAccessibleName(name)
  }
  await expect(options.nth(2)).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(options.nth(3)).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(mode).toHaveText('베이스라인')
  await expect(mode).toBeFocused()
  await expect(page.getByText('일일 손익 0원')).toBeVisible()
  await chart.press('Home')
  await expect(page.getByText('일일 손익 +500,000원')).toBeVisible()
  await chart.press('ArrowRight')
  for (const name of ['캔들', '레인지바', '영역', '베이스라인']) {
    await mode.click()
    await page.getByRole('option', { name, exact: true }).click()
    await expect(mode).toHaveText(name)
    await expect(page.getByText('2025.01.03', { exact: true })).toBeVisible()
    await expect(page.getByText('일일 손익 -250,000원')).toBeVisible()
    if (name === '캔들') await expect(page.getByText(/시작 10,125,000원/)).toBeVisible()
  }
  await chart.hover({ position: { x: 20, y: 40 } })
  await expect(chart).toHaveAttribute('aria-valuenow', '0')
  expect(requests).toBe(1)
})

test('차트를 확대하고 닫아도 탭과 평가 방식, 선택한 거래일을 유지한다', async ({ page }) => {
  await page.route('**/api/backtests', route => route.fulfill({ json: result }))
  await page.goto('/')
  const expand = page.getByRole('button', { name: '차트 확대' })
  const mode = page.getByRole('combobox', { name: '차트 모양' })
  await mode.click()
  await page.getByRole('option', { name: '캔들' }).click()
  await page.getByRole('slider', { name: '자산 추이' }).press('Home')
  await expand.click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByText('일일 손익 +500,000원')).toBeVisible()
  await expect(mode).toHaveText('캔들')
  await mode.click()
  await page.getByRole('option', { name: '레인지바' }).click()
  await expect(mode).toHaveText('레인지바')
  await dialog.getByRole('tab', { name: '주가' }).click()
  await expect(mode).toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(expand).toBeFocused()
  await expect(page.getByRole('slider', { name: '종가 추이' })).toBeVisible()
  await page.getByRole('tab', { name: '자산 추이' }).click()
  await expect(mode).toHaveText('레인지바')
})

test('좁은 화면에서도 차트와 가이드를 열고 닫을 수 있다', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await page.route('**/api/backtests', route => route.fulfill({ json: result }))
  await page.goto('/')
  const guide = page.getByRole('button', { name: '이용 가이드' })
  await guide.click()
  await expect(page.getByRole('dialog')).toContainText('레인지바')
  await page.keyboard.press('Escape')
  await expect(guide).toBeFocused()
  await page.getByRole('button', { name: '차트 확대' }).click()
  await expect(page.getByRole('dialog').getByRole('slider')).toBeVisible()
  await page.getByRole('button', { name: '차트 축소' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  for (const width of [320, 390, 960, 961, 1440]) {
    await page.setViewportSize({ width, height: 720 })
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  }
})
