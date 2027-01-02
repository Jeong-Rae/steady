import Decimal from 'decimal.js'
import type { Point, InvestmentResult } from '@/backtest/result'

export function depositOn(series: Point[], index: number, initial: number) {
  return Number(series[index].totalContributed ?? initial) - Number(series[index - 1]?.totalContributed ?? initial)
}

export function dailyProfit(series: Point[], index: number, initial: number) {
  return new Decimal(series[index].equity).minus(series[index - 1]?.equity ?? initial).minus(depositOn(series, index, initial))
}

export function closingShares({ series, fills }: InvestmentResult) {
  let shares = 0
  let next = 0
  return series.map(({ candle }) => {
    while (fills[next]?.date === candle.date) {
      const fill = fills[next++]
      shares += fill.side === 'BUY' ? fill.quantity : -fill.quantity
    }
    return shares
  })
}

export function longestStreak(profits: Decimal[], direction: 1 | -1) {
  let run = 0
  let total = new Decimal(0)
  let longest = { days: 0, start: 0, end: 0, total: 0 }
  profits.forEach((value, index) => {
    if (value.comparedTo(0) !== direction) {
      run = 0
      total = new Decimal(0)
      return
    }
    run++
    total = total.plus(value)
    if (run > longest.days) longest = { days: run, start: index - run + 1, end: index, total: total.toNumber() }
  })
  return longest
}
