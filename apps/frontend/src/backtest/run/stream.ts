import type { Conditions } from '../conditions'
import { BacktestFailure, editActions, type Action } from '../failure'
import type { Result } from '../result'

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
    const isNextStep = step?.start === received
    const hasSeries = !!step?.series?.length
    const hasFillList = Array.isArray(step?.fills)
    if (!isNextStep || !hasSeries || !hasFillList) throw interrupted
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

function isAction(value: unknown): value is Action {
  return typeof value === 'string' && (value === 'RETRY' || value === 'RELOAD' || Object.hasOwn(editActions, value))
}

async function readFailure(response: Response) {
  const problem = await response.json().catch(() => null)
  if (typeof problem?.code === 'string' && isAction(problem.action) &&
      typeof problem.detail === 'string' && typeof problem.suggestion === 'string') {
    return new BacktestFailure(problem.detail + ' ' + problem.suggestion, problem.action)
  }

  if (response.status === 422) {
    return new BacktestFailure('거래일이나 선행 일봉이 부족해요. 투자 기간을 조정해 주세요.', 'EDIT_DATES')
  }
  if (response.status === 400) {
    return new BacktestFailure('기간과 초기 투자금, 전략 설정을 확인해 주세요.', 'CHECK_SETTINGS')
  }
  return new BacktestFailure('서버에 연결할 수 없어요. 잠시 후 다시 실행해 주세요.', 'RETRY')
}
