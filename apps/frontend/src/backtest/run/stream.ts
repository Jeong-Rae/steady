import { attempt, isBoolean, isPlainObject, isString } from 'es-toolkit'
import { isFinite as isFiniteNumber } from 'es-toolkit/compat'
import type { Conditions } from '../conditions'
import { BacktestFailure, editActions, type Action } from '../failure'
import type { Fill, Point, Result } from '../result'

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

  let currency: Result['currency'] | undefined
  let received = 0
  for await (const line of readLines(response.body)) {
    const [, step] = attempt<unknown>(() => JSON.parse(line))
    if (!isNextStep(step, received) || (currency && currency !== step.currency)) throw interrupted
    currency = step.currency
    received += step.series.length
    yield step
    if (step.complete) return
  }
  throw interrupted
}

function isAmount(value: unknown): value is string {
  return isString(value) && /^\d+(?:\.\d+)?$/.test(value) && Number.isFinite(Number(value))
}

function isNextStep(value: unknown, received: number): value is Step {
  return (
    isPlainObject(value) &&
    value.start === received &&
    isBoolean(value.complete) &&
    (value.currency === 'KRW' || value.currency === 'USD') &&
    isAmount(value.finalEquity) &&
    isFiniteNumber(value.cumulativeReturn) &&
    isFiniteNumber(value.maxDrawdown) &&
    Array.isArray(value.series) && value.series.length > 0 && value.series.every(isPoint) &&
    Array.isArray(value.fills) && value.fills.every(isFill)
  )
}

function isPoint(value: unknown): value is Point {
  if (!isPlainObject(value) || !isAmount(value.equity)) return false
  const { candle } = value
  return (
    isPlainObject(candle) &&
    isString(candle.date) &&
    isAmount(candle.open) &&
    isAmount(candle.high) &&
    isAmount(candle.low) &&
    isAmount(candle.close)
  )
}

function isFill(value: unknown): value is Fill {
  return (
    isPlainObject(value) &&
    isString(value.date) &&
    (value.side === 'BUY' || value.side === 'SELL') &&
    isAmount(value.price) &&
    isFiniteNumber(value.quantity)
  )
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

function isAction(value: unknown): value is Action {
  return isString(value) && (value === 'RETRY' || value === 'RELOAD' || Object.hasOwn(editActions, value))
}

type BacktestProblem = { code: string; action: Action; detail: string; suggestion: string }

function isBacktestProblem(value: unknown): value is BacktestProblem {
  return (
    isPlainObject(value) &&
    isString(value.code) &&
    isAction(value.action) &&
    isString(value.detail) &&
    isString(value.suggestion)
  )
}

async function readFailure(response: Response) {
  const problem: unknown = await response.json().catch(() => null)
  if (isBacktestProblem(problem)) {
    return new BacktestFailure(`${problem.detail} ${problem.suggestion}`, problem.action)
  }

  if (response.status === 422) {
    return new BacktestFailure('거래일이나 선행 일봉이 부족해요. 투자 기간을 조정해 주세요.', 'EDIT_DATES')
  }
  if (response.status === 400) {
    return new BacktestFailure('기간과 초기 투자금, 전략 설정을 확인해 주세요.', 'CHECK_SETTINGS')
  }
  return new BacktestFailure('서버에 연결할 수 없어요. 잠시 후 다시 실행해 주세요.', 'RETRY')
}
