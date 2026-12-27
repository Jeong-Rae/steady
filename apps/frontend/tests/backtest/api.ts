import type { Page } from '@playwright/test'
import type { Conditions, Result } from '../../src/backtest/model'
import { result } from '../backtestFixture'

type Reply = { json: Result } | { status: number }

export async function mockBacktests(page: Page) {
  const requests: Conditions[] = []
  let next: Reply | Promise<Reply> | undefined
  await page.route('**/api/backtests', async route => {
    requests.push(route.request().postDataJSON())
    const reply = next ?? { json: result }
    next = undefined
    await route.fulfill(await reply)
  })

  return {
    requests,
    replyNext(value: Result) {
      next = { json: value }
    },
    holdNext() {
      const pending = Promise.withResolvers<Reply>()
      next = pending.promise
      return pending.resolve
    },
  }
}

export type BacktestApi = Awaited<ReturnType<typeof mockBacktests>>
