/// <reference lib="es2024.promise" />

import type { Page } from '@playwright/test'
import type { Instrument } from '@/backtest/instruments'
import type { InvestmentConditions } from '@/backtest/conditions'
import type { InvestmentResult } from '@/backtest/result'
import { result, stream } from '@tests/backtestFixture'

type Reply = { json: InvestmentResult } | { status: number; body?: string; contentType?: string }

export async function mockBacktests(page: Page) {
  const requests: InvestmentConditions[] = []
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
    replyNext(value: InvestmentResult) {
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
