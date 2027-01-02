import Decimal from 'decimal.js'
import { clamp } from 'es-toolkit'
import { closingShares, dailyProfit, depositOn } from '@/backtest/daily'
import type { Point, InvestmentResult } from '@/backtest/result'

export const modes = { baseline: '누적 손익', area: '영역', candle: '캔들', range: '하루 손익' } as const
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
    let value = close
    if (mode === 'price') value = Number(candle.close)
    if (mode === 'baseline') value = new Decimal(equity).minus(totalContributed ?? initial).toNumber()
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
