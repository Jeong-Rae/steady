import { attempt, isBoolean, isPlainObject, isString } from 'es-toolkit'
import { isFinite as isFiniteNumber } from 'es-toolkit/compat'
import { isCalendarDate } from '@/s3d/DatePicker/date'
import type { InvestmentConditions } from '@/backtest/conditions'
import { InvestmentCalculationFailure, actions, type Action, type Warmup } from '@/backtest/failure'
import type { Fill, Point, InvestmentResult } from '@/backtest/result'

export type Step = InvestmentResult & { start: number; complete: boolean }

export async function* requestInvestmentResult(request: InvestmentConditions, signal: AbortSignal): AsyncGenerator<Step> {
  try {
    yield* readInvestmentResult(request, signal)
  } catch (error) {
    if (signal.aborted || error instanceof InvestmentCalculationFailure) throw error
    throw new InvestmentCalculationFailure('서버와 연결이 끊겼어요.', 'RETRY', '인터넷 연결을 확인한 뒤 다시 시도해 주세요.')
  }
}

async function* readInvestmentResult(request: InvestmentConditions, signal: AbortSignal): AsyncGenerator<Step> {
  const response = await fetch('/api/backtests/stream', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
    signal,
  })
  if (!response.ok) throw await readFailure(response)
  const interrupted = new InvestmentCalculationFailure('결과를 끝까지 받지 못했어요.', 'RETRY', '같은 조건으로 다시 시도해 주세요.')
  if (!response.body) throw interrupted

  let first: Step | undefined
  let received = 0
  for await (const line of readLines(response.body)) {
    const [, step] = attempt<unknown>(() => JSON.parse(line))
    if (!isNextStep(step, received)) throw interrupted
    if (first && (first.currency !== step.currency || first.closingRate.date !== step.closingRate.date
      || first.closingRate.wonPerDollar !== step.closingRate.wonPerDollar)) throw interrupted
    if (request.recurringContribution && step.series.some(day => day.totalContributed == null || day.cash == null)) {
      throw interrupted
    }
    first ??= step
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
    isPlainObject(value.closingRate) &&
    isString(value.closingRate.date) && isCalendarDate(value.closingRate.date) &&
    isFiniteNumber(value.closingRate.wonPerDollar) && value.closingRate.wonPerDollar > 0 &&
    isAmount(value.finalEquity) &&
    isFiniteNumber(value.cumulativeReturn) &&
    isFiniteNumber(value.maxDrawdown) &&
    Array.isArray(value.series) && value.series.length > 0 && value.series.every(isPoint) &&
    Array.isArray(value.fills) && value.fills.every(isFill)
  )
}

function isPoint(value: unknown): value is Point {
  if (!isPlainObject(value) || !isAmount(value.equity)) return false
  if (value.totalContributed !== undefined && !isAmount(value.totalContributed)) return false
  if (value.cash !== undefined && !isAmount(value.cash)) return false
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
  return isString(value) && Object.hasOwn(actions, value)
}

type BacktestProblem = { code: string; action: Action; detail: string; suggestion: string; warmup?: unknown }

function isBacktestProblem(value: unknown): value is BacktestProblem {
  return (
    isPlainObject(value) &&
    isString(value.code) &&
    isAction(value.action) &&
    isString(value.detail) &&
    isString(value.suggestion)
  )
}

function readWarmup(value: unknown): Warmup | undefined {
  if (!isPlainObject(value)) return
  const { availableDays, earliestStart } = value
  if (typeof availableDays !== 'number' || !Number.isInteger(availableDays) || availableDays < 0) return
  return {
    availableDays,
    earliestStart: isString(earliestStart) && isCalendarDate(earliestStart) ? earliestStart : undefined,
  }
}

async function readFailure(response: Response) {
  const problem: unknown = await response.json().catch(() => null)
  if (isBacktestProblem(problem)) {
    return new InvestmentCalculationFailure(problem.detail, problem.action, problem.suggestion, problem.code, readWarmup(problem.warmup))
  }

  if (response.status === 422) {
    return new InvestmentCalculationFailure('선택한 기간에 거래 데이터가 부족해요.', 'EDIT_DATES', '투자 기간을 조정해 주세요.')
  }
  if (response.status === 400) {
    return new InvestmentCalculationFailure('기간과 시작 투자금, 전략 설정을 확인해 주세요.', 'CHECK_SETTINGS')
  }
  return new InvestmentCalculationFailure('서버에서 결과를 받지 못했어요.', 'RETRY', '잠시 후 다시 시도해 주세요.')
}
