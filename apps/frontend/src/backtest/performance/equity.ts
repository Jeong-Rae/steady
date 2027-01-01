import Decimal from 'decimal.js'
import { clamp } from 'es-toolkit'
import { closingShares, dailyProfit, depositOn } from '@/backtest/daily'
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

export function chartData(result: InvestmentResult, initial: number, mode: Mode, buyOnContribution = false) {
  const { series } = result
  const shares = mode === 'candle' ? closingShares(result) : undefined
  const first = series[0]?.candle
  const lot = first?.sharesPerOldShare ?? 1
  const initialShares = shares && buyOnContribution && first
    ? new Decimal(initial).div(first.open).div(lot).floor().times(lot).toNumber()
    : 0
  return series.map(({ candle, equity, totalContributed }, i) => {
    const principal = Number(totalContributed ?? initial)
    const time = candle.date
    const profit = dailyProfit(series, i, initial).toNumber()
    const close = Number(equity)
    const value = mode === 'price' ? Number(candle.close) : close
    if (shares) {
      // 종가에 산 주식은 장중 손익에 포함하지 않습니다.
      const held = buyOnContribution ? (shares[i - 1] ?? initialShares) : shares[i]
      const at = (price: string) => new Decimal(price).minus(candle.close).times(held).plus(equity).toNumber()
      return { time, value, profit, principal, open: at(candle.open), high: at(candle.high), low: at(candle.low), close }
    }
    const previous = new Decimal(series[i - 1]?.equity ?? initial).plus(depositOn(series, i, initial)).toNumber()
    return {
      time, value, profit, principal,
      open: previous,
      high: Math.max(previous, close),
      low: Math.min(previous, close),
      close,
    }
  })
}
