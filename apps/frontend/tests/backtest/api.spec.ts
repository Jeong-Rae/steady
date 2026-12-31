import { defaults } from '@tests/backtestFixture'
import { expect, test } from '@playwright/test'
import { mockBacktests } from '@tests/backtest/api'

test('대기 중인 요청과 새 요청은 각각 예약한 응답만 받는다', async ({ page }) => {
  const api = await mockBacktests(page)
  await page.route('**/mock-page', route => route.fulfill({ contentType: 'text/html', body: '<main></main>' }))
  await page.goto('/mock-page')
  const request = () => page.evaluate(async conditions => {
    const response = await fetch('/api/backtests/stream', { method: 'POST', body: JSON.stringify(conditions) })
    return response.status
  }, defaults)

  const finishFirst = api.holdNext()
  const first = request()
  await expect.poll(() => api.requests.length).toBe(1)
  const second = request()
  await expect.poll(() => api.requests.length).toBe(2)
  const finishThird = api.holdNext()
  finishFirst({ status: 422 })
  expect(await first).toBe(422)
  expect(await second).toBe(200)
  finishThird({ status: 503 })
  expect(await request()).toBe(503)
})
