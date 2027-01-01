import { afterEach, expect, test, vi } from 'vitest'
import { requestInvestmentResult } from '@/backtest/run/stream'
import { defaults, result } from '@tests/backtestFixture'

afterEach(() => {
  vi.unstubAllGlobals()
})

function firstStep(body: string, status = 200) {
  vi.stubGlobal('fetch', async () => new Response(body, { status }))
  return requestInvestmentResult(defaults, new AbortController().signal).next()
}

const problem = { code: 'INVALID', action: 'EDIT_CASH', detail: '금액 오류', suggestion: '금액을 수정해 주세요.' }

test('검증한 오류 응답에서 안내 문구와 수정 동작을 전달한다', async () => {
  await expect(firstStep(JSON.stringify(problem), 400)).rejects.toMatchObject({
    message: '금액 오류',
    guidance: '금액을 수정해 주세요.',
    action: 'EDIT_CASH',
  })
})

test.each([
  [400, 'null', 'CHECK_SETTINGS'],
  [422, JSON.stringify({ ...problem, action: 'toString' }), 'EDIT_DATES'],
  [422, JSON.stringify({ ...problem, suggestion: 0 }), 'EDIT_DATES'],
  [500, 'invalid JSON', 'RETRY'],
] as const)('오류 응답을 사용할 수 없으면 HTTP %i에 맞는 동작을 선택한다 (%s)', async (status, body, action) => {
  await expect(firstStep(body, status)).rejects.toMatchObject({ action })
})

test('일봉 부족 오류 코드와 서버가 보낸 일봉 수와 시작일을 전달한다', async () => {
  const body = JSON.stringify({
    ...problem, code: 'INSUFFICIENT_WARMUP', action: 'DELAY_START',
    warmup: { availableDays: 12, earliestStart: '2025-02-01' },
  })

  await expect(firstStep(body, 422)).rejects.toMatchObject({
    code: 'INSUFFICIENT_WARMUP',
    warmup: { availableDays: 12, earliestStart: '2025-02-01' },
    action: 'DELAY_START',
  })
})

const step = { ...result, start: 0, complete: true }

test.each([
  ['누락된 환율', JSON.stringify({ ...step, closingRate: undefined })],
  ['0인 환율', JSON.stringify({ ...step, closingRate: { date: '2025-01-07', wonPerDollar: 0 } })],
  ['누락된 통화', JSON.stringify({ ...step, currency: undefined })],
  ['숫자 평가액', JSON.stringify({ ...step, finalEquity: 100 })],
  ['지수 표기 체결가', JSON.stringify({ ...step, fills: [{ ...step.fills[0], price: '1e3' }] })],
  ['JSON 구문 오류', '{'],
  ['잘못된 시작 위치', JSON.stringify({ ...step, start: 1 })],
  ['문자열 완료 표시', JSON.stringify({ ...step, complete: 'false' })],
  ['누락된 낙폭', JSON.stringify({ ...step, maxDrawdown: undefined })],
  ['빈 시계열', JSON.stringify({ ...step, series: [] })],
  ['잘못된 일봉', JSON.stringify({ ...step, series: [...step.series, { equity: 1, candle: {} }] })],
  ['잘못된 체결 구분', JSON.stringify({ ...step, fills: [{ ...step.fills[0], side: 'OTHER' }] })],
])('%s가 있는 결과는 화면에 전달하기 전에 중단한다', async (_, body) => {
  await expect(firstStep(body + '\n')).rejects.toThrow('결과를 끝까지 받지 못했어요.')
})

test.each([
  ['통화', { currency: 'USD' }],
  ['환율', { closingRate: { ...result.closingRate, wonPerDollar: 1400 } }],
  ['환율 기준일', { closingRate: { ...result.closingRate, date: '2025-01-06' } }],
] as const)('재생 도중 %s 정보가 바뀌면 결과를 합치지 않는다', async (_, change) => {
  const first = { ...step, complete: false }
  const last = { ...step, start: first.series.length, ...change }
  const body = [first, last].map(value => JSON.stringify(value)).join('\n') + '\n'
  vi.stubGlobal('fetch', async () => new Response(body))
  const steps = requestInvestmentResult(defaults, new AbortController().signal)

  expect((await steps.next()).value).toEqual(first)
  await expect(steps.next()).rejects.toThrow('결과를 끝까지 받지 못했어요.')
})
