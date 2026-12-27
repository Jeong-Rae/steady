import { expect, test } from '@playwright/test'
import { chartData } from '../src/backtest/performance/equity'
import { initial, result } from './backtestFixture'

test('Range Bar는 초기 투자금과 직전 마감액을 기준으로 상승·하락·보합을 표시한다', () => {
  const bars = chartData(result, initial, 'range')
  expect(bars.map(({ open, high, low, close, profit }) => [open, high, low, close, profit])).toEqual([
    [10000000, 10500000, 10000000, 10500000, 500000],
    [10500000, 10500000, 10250000, 10250000, -250000],
    [10250000, 10375000, 10250000, 10375000, 125000],
    [10375000, 10375000, 10375000, 10375000, 0],
  ])
})

test('OHLC는 시가 체결 후 보유 수량으로 평가하고 Simple은 마감 평가액을 그대로 쓴다', () => {
  const bars = chartData(result, initial, 'ohlc')
  expect(bars.map(({ open, high, low, close }) => [open, high, low, close])).toEqual([
    [10000000, 10750000, 9875000, 10500000],
    [10125000, 10625000, 10000000, 10250000],
    [10375000, 10375000, 10375000, 10375000],
    [10375000, 10375000, 10375000, 10375000],
  ])
  expect(chartData(result, initial, 'simple').map(day => day.value)).toEqual(result.series.map(p => p.equity))
})
