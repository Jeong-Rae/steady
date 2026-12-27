import { expect, test } from '@playwright/test'
import { chartData } from '../src/backtest/performance/equity'
import { initial, result, stream } from './backtestFixture'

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
  await page.route('**/api/backtests/stream', route => {
    requests++
    return route.fulfill(stream())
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

test('차트를 확대하고 닫아도 탭과 평가 방식, 선택한 거래일을 유지한다', async ({ page }) => {
  await page.route('**/api/backtests/stream', route => route.fulfill(stream()))
  await page.goto('/')
  const expand = page.getByRole('button', { name: '차트 확대' })
  const ohlc = page.getByRole('button', { name: 'OHLC' })
  await ohlc.click()
  await page.getByRole('slider', { name: '자산 추이' }).press('Home')
  await expand.click()
  const dialog = page.getByRole('dialog')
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
  await page.route('**/api/backtests/stream', route => route.fulfill(stream()))
  await page.goto('/')
  const guide = page.getByRole('button', { name: '이용 가이드' })
  await guide.click()
  await expect(page.getByRole('dialog')).toContainText('Range Bar')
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

test('중간 결과를 표시하고 마지막 거래일까지 차트와 체결을 누적한다', async ({ page }) => {
  await page.addInitScript(data => {
    const fetch = window.fetch
    window.fetch = async (url, options) => {
      if (url !== '/api/backtests/stream') return fetch(url, options)
      const encoder = new TextEncoder()
      return new Response(new ReadableStream({
        start(controller) {
          const first = JSON.stringify({
            start: 0, complete: false, series: data.series.slice(0, 1), fills: data.fills.slice(0, 1),
            finalEquity: 10500000, cumulativeReturn: 0.05, maxDrawdown: 0,
          })
          controller.enqueue(encoder.encode(first.slice(0, 20)))
          controller.enqueue(encoder.encode(first.slice(20) + '\n'))
          window.addEventListener('finish', () => {
            controller.enqueue(encoder.encode(JSON.stringify({
              ...data, start: 1, complete: true, series: data.series.slice(1), fills: data.fills.slice(1),
            }) + '\n'))
            controller.close()
          }, { once: true })
        },
      }))
    }
  }, result)
  await page.goto('/')
  await expect(page.locator('.summary')).toContainText('10,500,000원')
  await expect(page.locator('.trades tbody tr')).toHaveCount(1)
  await expect(page.getByRole('main')).toHaveAttribute('aria-busy', 'true')
  await page.evaluate(() => window.dispatchEvent(new Event('finish')))
  await expect(page.getByRole('main')).toHaveAttribute('aria-busy', 'false')
  await expect(page.locator('.summary')).toContainText('10,375,000원')
  await expect(page.locator('.trades tbody tr')).toHaveCount(2)
  await expect(page.getByRole('slider')).toHaveAttribute('aria-valuemax', '3')
})

test('완료 표시 없이 응답이 끝나면 다시 시도할 수 있다', async ({ page }) => {
  await page.route('**/api/backtests/stream', route => route.fulfill({
    body: JSON.stringify({ ...result, start: 0, complete: false }) + '\n',
  }))
  await page.goto('/')
  await expect(page.getByRole('alert')).toContainText('결과를 끝까지 받지 못했어요.')
})
