import { expect, test } from 'vitest'
import { result } from '@tests/backtestFixture'
import { summarizeTrades } from '@/backtest/trades/summarizeTrades'

function series(...values: number[]) {
  return values.map((equity, i) => ({ equity: String(equity), candle: { ...result.series[0].candle, date: String(i) } }))
}

test('첫날은 원금과 비교하고 보합에서 연속 손실이 끝난다', () => {
  const days = series(90, 85, 85, 80, 95, 100)
  const stats = summarizeTrades({ ...result, series: days, fills: [] }, 100)

  expect(stats.loss.longest).toEqual({ start: 0, end: 1, days: 2, total: -15 })
  expect(stats.gain.longest).toEqual({ start: 4, end: 5, days: 2, total: 20 })
  expect(stats.loss.average).toBeCloseTo(-20 / 3)
  expect(stats.gain.average).toBe(10)
  expect(stats.loss.extreme).toBe(-10)
  expect(stats.gain.extreme).toBe(15)
  expect(stats.below).toBe(5)
  expect(stats.above).toBe(0)
  expect(stats.drop).toEqual({ peak: 100, start: -1, low: 3, end: 5, days: 2 })
})

test('가장 큰 하락률을 기준으로 저점 이후 회복하지 못한 거래일을 센다', () => {
  const days = series(200, 160, 200, 120, 180, 190)
  const stats = summarizeTrades({ ...result, series: days, fills: [] }, 100)

  expect(stats.drop).toEqual({ peak: 200, start: 2, low: 3, end: -1, days: 2 })
})

test('체결이 없고 매일 보합이면 평균 손익과 회복 기간이 없다', () => {
  const stats = summarizeTrades({ ...result, series: series(100, 100), fills: [] }, 100)

  expect(stats.days).toBe(2)
  expect(stats.flat).toBe(2)
  expect(stats.above).toBe(0)
  expect(stats.below).toBe(0)
  expect(stats.loss.days).toBe(0)
  expect(stats.loss.extreme).toBeUndefined()
  expect(stats.gain.extreme).toBeUndefined()
  expect(stats.gain.average).toBeUndefined()
  expect(stats.loss.average).toBeUndefined()
  expect(stats.drop).toBeUndefined()
  expect(stats.buy.range).toBeUndefined()
  expect(stats.held.days).toBe(0)
})

test('체결 수량으로 매수가를 가중 평균하고 진행 중인 보유 기간은 분리한다', () => {
  const stats = summarizeTrades({ ...result, series: series(100, 100, 100, 100), fills: [
    { date: '0', side: 'BUY', quantity: 3, price: '10' },
    { date: '1', side: 'SELL', quantity: 3, price: '10' },
    { date: '2', side: 'BUY', quantity: 1, price: '30' },
  ] }, 100)

  expect(stats.buy.range).toEqual({ min: 10, max: 30, value: 15 })
  expect(stats.held).toEqual({ days: 3, ongoing: 2, completed: { min: 1, max: 1, average: 1 } })
})

test('원금과 같은 날은 초과와 미만에 포함하지 않는다', () => {
  const stats = summarizeTrades({ ...result, series: series(101, 99, 100, 102), fills: [] }, 100)
  expect(stats.above).toBe(2)
  expect(stats.below).toBe(1)
})

test('같은 길이의 연속 수익 구간 중 먼저 시작한 구간을 표시한다', () => {
  const days = series(101, 103, 103, 108, 114)
  const stats = summarizeTrades({ ...result, series: days, fills: [] }, 100)
  expect(stats.gain.longest).toEqual({ start: 0, end: 1, days: 2, total: 3 })
})

test('달러 평가액의 작은 차이를 보합으로 처리하지 않는다', () => {
  const days = series(100, 100)
  days[0].equity = '100.000000000000001'
  const stats = summarizeTrades({ ...result, currency: 'USD', series: days, fills: [] }, 100)

  expect(stats.above).toBe(1)
  expect(stats.flat).toBe(0)
  expect(stats.gain.average).toBe(1e-15)
  expect(stats.loss.average).toBe(-1e-15)
})

test('추가 납입으로 평가액이 고점을 넘어도 낙폭이 회복되거나 수익이 발생하지 않는다', () => {
  const days = series(0, 100, 180, 180).map((day, i) => ({ ...day, totalContributed: String([0, 100, 200, 200][i]) }))


  const stats = summarizeTrades({ ...result, series: days, fills: [] }, 0)


  expect(stats.drop).toMatchObject({ start: 1, low: 2, end: -1 })
  expect(stats.loss.extreme).toBe(-20)
  expect(stats.below).toBe(2)
  expect(stats.flat).toBe(3)
})
