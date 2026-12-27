import { readFailure } from './failure'

export const strategies = { SMA_CROSSOVER: '이동평균선 교차 (SMA)', BUY_AND_HOLD: '매수 후 보유' }
export type Conditions = {
  symbol: '005930'
  strategy: keyof typeof strategies
  start: string
  end: string
  initialCash: number
  shortPeriod?: number
  longPeriod?: number
}
export const defaults: Conditions = {
  symbol: '005930',
  strategy: 'SMA_CROSSOVER',
  start: '2025-01-01',
  end: '2025-12-31',
  initialCash: 10000000,
  shortPeriod: 5,
  longPeriod: 20,
}
export type Fill = { date: string; side: 'BUY' | 'SELL'; price: number; quantity: number }
export type Point = { candle: { date: string; open: number; high: number; low: number; close: number }; equity: number }
export type Result = {
  finalEquity: number
  cumulativeReturn: number
  maxDrawdown: number
  series: Point[]
  fills: Fill[]
}
export const dateText = (date: string) => date.replaceAll('-', '.')
export const amount = (n: number) => n.toLocaleString('ko-KR')

export type Step = Result & { start: number; complete: boolean }

export async function* simulate(request: Conditions, signal: AbortSignal): AsyncGenerator<Step> {
  const response = await fetch('/api/backtests/stream', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
    signal,
  })
  if (!response.ok) throw await readFailure(response)
  const interrupted = new Error('결과를 끝까지 받지 못했어요. 다시 실행해 주세요.')
  if (!response.body) throw interrupted

  let received = 0
  for await (const line of readLines(response.body)) {
    let step: Step
    try {
      step = JSON.parse(line)
    } catch {
      throw interrupted
    }
    if (step?.start !== received || !step.series?.length || !Array.isArray(step.fills)) throw interrupted
    received += step.series.length
    yield step
    if (step.complete) return
  }
  throw interrupted
}

async function* readLines(body: ReadableStream<Uint8Array>) {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let pending = ''
  try {
    while (true) {
      const { value, done } = await reader.read()
      const lines = (pending + decoder.decode(value, { stream: !done })).split('\n')
      pending = lines.pop()!
      yield* lines
      if (done) return
    }
  } finally {
    try {
      await reader.cancel()
    } finally {
      reader.releaseLock()
    }
  }
}
