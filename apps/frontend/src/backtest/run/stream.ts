import { attempt, isBoolean, isPlainObject, isString } from 'es-toolkit'
import { isFinite as isFiniteNumber } from 'es-toolkit/compat'
import type { Conditions } from '../conditions'
import { BacktestFailure, editActions, type Action } from '../failure'
import type { Fill, Point, Result } from '../result'

export type Step = Result & { start: number; complete: boolean }

export async function* simulate(request: Conditions, signal: AbortSignal): AsyncGenerator<Step> {
  try {
    yield* readSimulation(request, signal)
  } catch (error) {
    if (signal.aborted || error instanceof BacktestFailure) throw error
    throw new BacktestFailure('서버와 연결이 끊겼어요.', 'RETRY', '인터넷 연결을 확인한 뒤 다시 시도해 주세요.')
  }
}

async function* readSimulation(request: Conditions, signal: AbortSignal): AsyncGenerator<Step> {
  const response = await fetch('/api/backtests/stream', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
    signal,
  })
  if (!response.ok) throw await readFailure(response, request)
  const interrupted = new BacktestFailure('결과를 끝까지 받지 못했어요.', 'RETRY', '같은 조건으로 다시 시도해 주세요.')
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

function warmupFailure(problem: BacktestProblem & { warmup?: unknown }, request: Conditions) {
  const { warmup } = problem
  if (request.strategy !== 'SMA_CROSSOVER' || !isPlainObject(warmup)) return
  const { availableDays, earliestStart } = warmup
  if (typeof availableDays !== 'number' || !Number.isInteger(availableDays) || availableDays < 0) return
  const start = isString(earliestStart) && /^\d{4}-\d{2}-\d{2}$/.test(earliestStart)
    && earliestStart > request.start && earliestStart <= request.end ? earliestStart : undefined
  const canShorten = availableDays > request.shortPeriod && availableDays < request.longPeriod
  const action = start ? 'DELAY_START' : canShorten ? 'EDIT_PERIODS' : 'EDIT_DATES'
  return new BacktestFailure(problem.detail, action, {
    requiredDays: request.longPeriod,
    availableDays,
    earliestStart: start,
    canShorten,
  })
}

async function readFailure(response: Response, request: Conditions) {
  const problem: unknown = await response.json().catch(() => null)
  if (isBacktestProblem(problem)) {
    if (problem.code === 'INSUFFICIENT_WARMUP') {
      const failure = warmupFailure(problem, request)
      if (failure) return failure
    }
    return new BacktestFailure(problem.detail, problem.action, problem.suggestion)
  }

  if (response.status === 422) {
    return new BacktestFailure('선택한 기간에 거래 데이터가 부족해요.', 'EDIT_DATES', '투자 기간을 조정해 주세요.')
  }
  if (response.status === 400) {
    return new BacktestFailure('기간과 초기 투자금, 전략 설정을 확인해 주세요.', 'CHECK_SETTINGS')
  }
  return new BacktestFailure('서버에서 결과를 받지 못했어요.', 'RETRY', '잠시 후 다시 시도해 주세요.')
}
