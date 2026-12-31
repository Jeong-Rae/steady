import Decimal from 'decimal.js'
import { clamp } from 'es-toolkit'
import { closingShares, dailyProfit } from '@/backtest/daily'
import type { Point, InvestmentResult } from '@/backtest/result'

export const modes = { range: '하루 변화', candle: '캔들', area: '영역', baseline: '투자금 기준' } as const
export type Mode = keyof typeof modes | 'price'

export function tradingDayForKey(key: string, index: number, last: number) {
  switch (key) {
    case 'Home': return 0
    case 'End': return last
    case 'ArrowLeft': return clamp(index - 1, 0, last)
    case 'ArrowRight': return clamp(index + 1, 0, last)
  }
}

export function chartRanges(series: Point[], initialCash: number) {
  if (!series.length) return
  const assets = { min: Infinity, max: -Infinity }
  const profits = { min: Infinity, max: -Infinity }
  series.forEach(({ equity }, index) => {
    const profit = dailyProfit(series, index, initialCash).toNumber()
    assets.min = Math.min(assets.min, Number(equity))
    assets.max = Math.max(assets.max, Number(equity))
    profits.min = Math.min(profits.min, profit)
    profits.max = Math.max(profits.max, profit)
  })
  return { assets, profits }
}

export function chartData(result: InvestmentResult, initial: number, mode: Mode) {
  const { series } = result
  const shares = mode === 'candle' ? closingShares(result) : undefined
  return series.map(({ candle, equity }, i) => {
    const time = candle.date
    const profit = dailyProfit(series, i, initial).toNumber()
    const close = Number(equity)
    const value = mode === 'price' ? Number(candle.close) : close
    if (shares) {
      // 시가 체결 후에는 보유 수량이 일정하므로 종가와의 차이만 마감 자산에 반영합니다.
      const at = (price: string) => new Decimal(price).minus(candle.close).times(shares[i]).plus(equity).toNumber()
      return { time, value, profit, open: at(candle.open), high: at(candle.high), low: at(candle.low), close }
    }
    const previous = Number(series[i - 1]?.equity ?? initial)
    return {
      time, value, profit,
      open: previous,
      high: Math.max(previous, close),
      low: Math.min(previous, close),
      close,
    }
  })
}
