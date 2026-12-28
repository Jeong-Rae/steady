import { closingShares, dailyProfit } from '../daily'
import { mean, partition, sumBy } from 'es-toolkit'
import type { Fill, Point, Result } from '../result'

function outcomes(profits: number[], direction: 1 | -1) {
  const values = profits.filter(value => value * direction > 0)
  let run = 0
  let total = 0
  let longest = { days: 0, start: 0, end: 0, total: 0 }
  profits.forEach((value, index) => {
    if (value * direction <= 0) {
      run = total = 0
      return
    }
    run++
    total += value
    if (run > longest.days) longest = { days: run, start: index - run + 1, end: index, total }
  })
  return {
    days: values.length,
    average: values.length ? mean(values) : undefined,
    extreme: values.length ? (direction > 0 ? Math.max(...values) : Math.min(...values)) : undefined,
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
  const completed = periods.length
    ? { min: Math.min(...periods), max: Math.max(...periods), average: mean(periods) }
    : undefined
  return { days, ongoing, completed }
}

function prices(fills: Fill[]) {
  const values = fills.map(fill => fill.price)
  if (!values.length) return
  return {
    min: Math.min(...values),
    max: Math.max(...values),
    value: sumBy(fills, fill => fill.price * fill.quantity) / sumBy(fills, fill => fill.quantity),
  }
}

export function summarizeTrades(result: Result, initial: number) {
  const { series, fills } = result
  const profits = series.map((_, i) => dailyProfit(series, i, initial))
  const [buys, sells] = partition(fills, fill => fill.side === 'BUY')
  const gain = outcomes(profits, 1)
  const loss = outcomes(profits, -1)
  return {
    days: series.length,
    flat: series.length - gain.days - loss.days,
    gain,
    loss,
    above: series.filter(day => day.equity > initial).length,
    below: series.filter(day => day.equity < initial).length,
    drop: drawdown(series, initial),
    held: holdings(result),
    buy: { count: buys.length, range: prices(buys) },
    sell: { count: sells.length, range: prices(sells) },
  }
}
