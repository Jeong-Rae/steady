import Decimal from 'decimal.js'
import { dailyProfit, longestStreak } from '@/backtest/daily'
import { countBy, partition, sumBy } from 'es-toolkit'
import type { Fill, InvestmentResult } from '@/backtest/result'

function outcomes(profits: Decimal[], direction: 1 | -1) {
  const matches = (value: Decimal) => value.comparedTo(0) === direction
  const values = profits.filter(matches)
  return {
    days: values.length,
    average: values.length ? Decimal.sum(...values).div(values.length).toNumber() : undefined,
    extreme: values.length ? (direction > 0 ? Decimal.max(...values) : Decimal.min(...values)).toNumber() : undefined,
    longest: longestStreak(profits, direction),
  }
}

function prices(fills: Fill[]) {
  if (!fills.length) return
  const prices = fills.map(fill => fill.price)
  const total = Decimal.sum(...fills.map(fill => new Decimal(fill.price).times(fill.quantity)))
  return {
    min: Decimal.min(...prices).toNumber(),
    max: Decimal.max(...prices).toNumber(),
    value: total.div(sumBy(fills, fill => fill.quantity)).toNumber(),
  }
}

export function summarizeTrades(result: InvestmentResult, initial: number) {
  const { series, fills } = result
  const profits = series.map((_, i) => dailyProfit(series, i, initial))
  const [buys, sells] = partition(fills, fill => fill.side === 'BUY')
  const { above = 0, below = 0 } = countBy(series, ({ equity, totalContributed }) => {
    const comparison = new Decimal(equity).comparedTo(totalContributed ?? initial)
    return comparison > 0 ? 'above' : comparison < 0 ? 'below' : 'equal'
  })
  const gain = outcomes(profits, 1)
  const loss = outcomes(profits, -1)
  return {
    days: series.length,
    flat: series.length - gain.days - loss.days,
    gain,
    loss,
    above,
    below,
    buy: { count: buys.length, range: prices(buys) },
    sell: { count: sells.length, range: prices(sells) },
  }
}
