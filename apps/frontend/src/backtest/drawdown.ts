import Decimal from 'decimal.js'
import { depositOn } from '@/backtest/daily'
import type { Point } from '@/backtest/result'

export function drawdown(series: Point[], initial: number) {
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
