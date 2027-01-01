import Decimal from 'decimal.js'
import { closingShares, dailyProfit, depositOn } from '@/backtest/daily'
import { countBy, mean, partition, sumBy } from 'es-toolkit'
import { max, min } from 'es-toolkit/compat'
import type { Fill, Point, InvestmentResult } from '@/backtest/result'

function outcomes(profits: Decimal[], direction: 1 | -1) {
  const matches = (value: Decimal) => value.comparedTo(0) === direction
  const values = profits.filter(matches)
  return {
    days: values.length,
    average: values.length ? Decimal.sum(...values).div(values.length).toNumber() : undefined,
    extreme: values.length ? (direction > 0 ? Decimal.max(...values) : Decimal.min(...values)).toNumber() : undefined,
    longest: longestStreak(profits, matches),
  }
}

function longestStreak(profits: Decimal[], matches: (value: Decimal) => boolean) {
  let run = 0
  let total = new Decimal(0)
  let longest = { days: 0, start: 0, end: 0, total: 0 }
  profits.forEach((value, index) => {
    if (!matches(value)) {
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

function drawdown(series: Point[], initial: number) {
  let peak = new Decimal(initial)
  let peakIndex = -1
  let worst = new Decimal(0)
  let drop
  let end = -1
  for (const [index, { equity }] of series.entries()) {
    const deposit = depositOn(series, index, initial)
    const before = new Decimal(equity).minus(deposit)
    if (before.gte(peak)) {
      peak = new Decimal(equity)
      peakIndex = index
      if (drop && end < 0) end = index
      continue
    }
    const loss = peak.minus(before).div(peak)
    if (loss.gt(worst)) {
      worst = loss
      drop = { peak: peak.toNumber(), start: peakIndex, low: index }
      end = -1
    }
    // 납입 직전의 고점 대비 비율을 유지하도록 회복 기준액도 함께 올립니다.
    if (deposit) peak = peak.times(equity).div(before)
  }
  if (!drop) return
  return { ...drop, end, days: (end < 0 ? series.length - 1 : end) - drop.low }
}

function holdings(result: InvestmentResult) {
  let days = 0
  let ongoing = 0
  const periods: number[] = []
  for (const shares of closingShares(result)) {
    if (shares > 0) {
      days++
      ongoing++
    } else if (ongoing) {
      periods.push(ongoing)
      ongoing = 0
    }
  }
  const shortest = min(periods)
  const longest = max(periods)
  const completed = shortest == null || longest == null
    ? undefined
    : { min: shortest, max: longest, average: mean(periods) }
  return { days, ongoing, completed }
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
    drop: drawdown(series, initial),
    held: holdings(result),
    buy: { count: buys.length, range: prices(buys) },
    sell: { count: sells.length, range: prices(sells) },
  }
}
