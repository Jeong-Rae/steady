import { closingShares, dailyProfit } from '../daily'
import { maxBy, mean, minBy, partition, sumBy } from 'es-toolkit'
import { max, min } from 'es-toolkit/compat'
import type { Fill, Point, Result } from '../result'

function outcomes(profits: number[], direction: 1 | -1) {
  let days = 0
  let sum = 0
  let extreme: number | undefined
  let run = 0
  let total = 0
  let longest = { days: 0, start: 0, end: 0, total: 0 }
  profits.forEach((value, index) => {
    if (value * direction <= 0) {
      run = total = 0
      return
    }
    days++
    sum += value
    if (extreme == null || value * direction > extreme * direction) extreme = value
    run++
    total += value
    if (run > longest.days) longest = { days: run, start: index - run + 1, end: index, total }
  })
  return {
    days,
    average: days ? sum / days : undefined,
    extreme,
    longest,
  }
}

function drawdown(series: Point[], initial: number) {
  let peak = initial
  let peakIndex = -1
  let worst = 0
  let drop
  for (const [index, { equity }] of series.entries()) {
    if (equity >= peak) {
      peak = equity
      peakIndex = index
    }
    const loss = (peak - equity) / peak
    if (loss > worst) {
      worst = loss
      drop = { peak, start: peakIndex, low: index }
    }
  }
  if (!drop) return
  const { low, peak: target } = drop
  const end = series.findIndex(({ equity }, index) => index > low && equity >= target)
  return { ...drop, end, days: (end < 0 ? series.length - 1 : end) - low }
}

function holdings(result: Result) {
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
  const lowest = minBy(fills, fill => fill.price)
  const highest = maxBy(fills, fill => fill.price)
  if (!lowest || !highest) return
  return {
    min: lowest.price,
    max: highest.price,
    value: sumBy(fills, fill => fill.price * fill.quantity) / sumBy(fills, fill => fill.quantity),
  }
}

export function summarizeTrades(result: Result, initial: number) {
  const { series, fills } = result
  const profits = series.map((_, i) => dailyProfit(series, i, initial))
  const [buys, sells] = partition(fills, fill => fill.side === 'BUY')
  let above = 0
  let below = 0
  for (const { equity } of series) {
    if (equity > initial) above++
    if (equity < initial) below++
  }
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
