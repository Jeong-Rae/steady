import { expect, test } from 'vitest'
import { chartData, chartRanges, tradingDayForKey } from '@/backtest/performance/equity'
import { additionalDeposit, initial, result } from '@tests/backtestFixture'

test('하루 손익는 시작 투자금과 직전 마감액을 기준으로 상승·하락·보합을 표시한다', () => {
  const bars = chartData(result, initial, 'range')
  expect(bars.map(({ open, high, low, close, profit }) => [open, high, low, close, profit])).toEqual([
    [10000000, 10500000, 10000000, 10500000, 500000],
    [10500000, 10500000, 10250000, 10250000, -250000],
    [10250000, 10375000, 10250000, 10375000, 125000],
    [10375000, 10375000, 10375000, 10375000, 0],
  ])
})

test('캔들은 시가 체결 후 보유 수량으로 평가하고 영역은 마감 자산을 그대로 쓴다', () => {
  const bars = chartData(result, initial, 'candle')
  expect(bars.map(({ open, high, low, close }) => [open, high, low, close])).toEqual([
    [10000000, 10750000, 9875000, 10500000],
    [10125000, 10625000, 10000000, 10250000],
    [10375000, 10375000, 10375000, 10375000],
    [10375000, 10375000, 10375000, 10375000],
  ])
  expect(chartData(result, initial, 'area').map(day => day.value)).toEqual(result.series.map(p => Number(p.equity)))
})

test('추가 납입은 누적 손익을 바꾸지 않고 원금보다 자산이 줄면 음수가 된다', () => {
  const days = chartData(additionalDeposit, initial, 'baseline')
  expect(days.map(day => day.value)).toEqual([0, 1_000_000, 1_000_000, -1_000_000])
})

test('자산 범위는 거래일 평가액만 포함하고 첫날 손익은 시작 투자금과 비교한다', () => {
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

test('종가 매수분은 장중 손익에서 제외하고 납입금은 레인지바 시작 금액에 더한다', () => {
  const recurring = {
    ...result,
    series: [
      { ...result.series[0], equity: '100000', totalContributed: '100000' },
      { ...result.series[1], equity: '198000', totalContributed: '200000' },
    ],
    fills: [
      { ...result.fills[0], price: '84000', quantity: 1 },
      { ...result.fills[0], date: '2025-01-03', price: '82000', quantity: 1 },
    ],
  }


  const candles = chartData(recurring, 0, 'candle', true)
  const bars = chartData(recurring, 0, 'range', true)


  expect(candles[0]).toMatchObject({ open: 100000, high: 100000, low: 100000, profit: 0 })
  expect(candles[1]).toMatchObject({ open: 197000, high: 201000, low: 196000, profit: -2000 })
  expect(bars[1]).toMatchObject({ open: 200000, close: 198000, profit: -2000 })
})
