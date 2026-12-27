import { expect, test } from '@playwright/test'
import { result, stream } from './backtestFixture'

test('거래 구분을 바꾸면 해당 체결과 거래 금액만 표시한다', async ({ page }) => {
  await page.route('**/api/backtests/stream', route => route.fulfill(stream()))
  await page.goto('/')
  const table = page.getByRole('table', { name: '거래 내역' })
  await expect(table.getByRole('columnheader')).toHaveText(['체결일', '구분', '체결가', '수량', '거래 금액'])
  await expect(page.getByText(/CSV/)).toHaveCount(0)
  await page.getByRole('tab', { name: '매수' }).click()
  await expect(table.getByRole('cell')).toHaveText(['2025.01.02', '매수', '80,000원', '125주', '10,000,000원'])
  await page.getByRole('tab', { name: '매도' }).click()
  await expect(table.getByRole('cell')).toHaveText(['2025.01.06', '매도', '83,000원', '125주', '10,375,000원'])
  await page.getByRole('tab', { name: '전체' }).click()
  await expect(table.getByRole('row')).toHaveCount(3)
})

test('좁은 화면에서 거래 표 안으로 스크롤하고 체결이 없는 탭을 확인한다', async ({ page }) => {
  const fills = Array.from({ length: 15 }, (_, i) => ({ ...result.fills[0], date: '2025-01-' + (10 + i) }))
  await page.setViewportSize({ width: 320, height: 720 })
  await page.route('**/api/backtests/stream', route => route.fulfill(stream({ ...result, fills })))
  await page.goto('/')
  const panel = page.getByRole('tabpanel', { name: '전체' })
  await expect(panel.getByRole('row')).toHaveCount(16)
  await panel.scrollIntoViewIfNeeded()
  await panel.evaluate(el => el.scrollTo(el.scrollWidth, el.scrollHeight))
  await expect(panel.getByRole('columnheader', { name: '거래 금액' })).toBeInViewport()
  await expect(panel.getByRole('cell').last()).toBeInViewport()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await page.getByRole('tab', { name: '매도' }).click()
  await expect(page.getByText('이 기간에 매도 거래가 없어요.')).toBeVisible()
})
