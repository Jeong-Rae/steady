import { expect, test } from 'vitest'
import { chartData, chartRanges, tradingDayForKey } from '../../src/backtest/performance/equity'
import { initial, result } from '../backtestFixture'

test('레인지바는 초기 투자금과 직전 마감액을 기준으로 상승·하락·보합을 표시한다', () => {
  const bars = chartData(result, initial, 'range')
  expect(bars.map(({ open, high, low, close, profit }) => [open, high, low, close, profit])).toEqual([
    [10000000, 10500000, 10000000, 10500000, 500000],
    [10500000, 10500000, 10250000, 10250000, -250000],
    [10250000, 10375000, 10250000, 10375000, 125000],
    [10375000, 10375000, 10375000, 10375000, 0],
  ])
})

test('캔들는 시가 체결 후 보유 수량으로 평가하고 영역과 베이스라인은 마감 평가액을 그대로 쓴다', () => {
  const bars = chartData(result, initial, 'candle')
  expect(bars.map(({ open, high, low, close }) => [open, high, low, close])).toEqual([
    [10000000, 10750000, 9875000, 10500000],
    [10125000, 10625000, 10000000, 10250000],
    [10375000, 10375000, 10375000, 10375000],
    [10375000, 10375000, 10375000, 10375000],
  ])
  for (const mode of ['area', 'baseline'] as const) {
    expect(chartData(result, initial, mode).map(day => day.value)).toEqual(result.series.map(p => Number(p.equity)))
  }
})

test('자산 범위는 거래일 평가액만 포함하고 첫날 손익은 초기 투자금과 비교한다', () => {
  expect(chartRanges(result.series, initial)).toEqual({
    assets: { min: 10250000, max: 10500000 },
    profits: { min: -250000, max: 500000 },
  })
  expect(chartRanges([], initial)).toBeUndefined()
})

test('거래일 이동은 차트 범위를 벗어나지 않고 다른 키는 처리하지 않는다', () => {
  expect(tradingDayForKey('Home', 2, 3)).toBe(0)
  expect(tradingDayForKey('End', 1, 3)).toBe(3)
  expect(tradingDayForKey('ArrowLeft', 0, 3)).toBe(0)
  expect(tradingDayForKey('ArrowRight', 3, 3)).toBe(3)
  expect(tradingDayForKey('Tab', 1, 3)).toBeUndefined()
})
