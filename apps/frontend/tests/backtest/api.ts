/// <reference lib="es2024.promise" />

import type { Page } from '@playwright/test'
import type { Instrument } from '../../src/backtest/instruments'
import type { Conditions } from '../../src/backtest/conditions'
import type { Result } from '../../src/backtest/result'
import { result, stream } from '../backtestFixture'

type Reply = { json: Result } | { status: number; body?: string; contentType?: string }

export async function mockBacktests(page: Page) {
  const requests: Conditions[] = []
  const usDates = { firstDate: '2016-12-28', lastDate: '2026-12-28' }
  const instruments: Instrument[] = [
    { symbol: '005930', name: '삼성전자', currency: 'KRW', firstDate: '2016-12-29', lastDate: '2026-12-29' },
    { symbol: 'AAPL', name: 'Apple', currency: 'USD', ...usDates },
    { symbol: 'QQQ', name: 'QQQ', currency: 'USD', ...usDates },
    { symbol: 'SPY', name: 'SPY', currency: 'USD', ...usDates },
  ]
  await page.route('**/api/backtests/instruments', route => route.fulfill({ json: instruments }))
  let next: Reply | Promise<Reply> | undefined
  await page.route('**/api/backtests/stream', async route => {
    requests.push(route.request().postDataJSON())
    const reserved = next
    next = undefined
    const reply = await reserved ?? { json: result }
    await route.fulfill('json' in reply ? stream(reply.json) : reply)
  })

  return {
    requests,
    addInstrument(instrument: Instrument) {
      instruments.push(instrument)
    },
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
