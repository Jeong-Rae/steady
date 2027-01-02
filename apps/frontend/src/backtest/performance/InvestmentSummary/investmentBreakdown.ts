import Decimal from 'decimal.js'
import { dailyProfit, longestStreak } from '@/backtest/daily'
import type { InvestmentResult } from '@/backtest/result'

export function investmentBreakdown(result: InvestmentResult, initial: number) {
  const { series, fills, finalEquity } = result
  const profits = series.map((_, index) => dailyProfit(series, index, initial))
  const last = series.at(-1)
  const principal = Number(last?.totalContributed ?? initial)
  const equity = new Decimal(finalEquity)
  const profit = equity.minus(principal)
  let shares = 0
  let cost = new Decimal(0)
  for (const { side, quantity, price } of fills) {
    if (side === 'BUY') {
      shares += quantity
      cost = cost.plus(new Decimal(price).times(quantity))
    } else {
      // 일부를 팔면 남은 수량의 평균 매입 단가는 유지됩니다.
      cost = cost.times(shares - quantity).div(shares)
      shares -= quantity
    }
  }
  const stock = last?.cash == null
    ? new Decimal(last?.candle.close ?? 0).times(shares)
    : equity.minus(last.cash)
  const unrealized = stock.minus(cost)
  return {
    principal, equity: equity.toNumber(), profit: profit.toNumber(),
    realized: profit.minus(unrealized).toNumber(), unrealized: unrealized.toNumber(),
    decline: longestStreak(profits, -1),
    rise: longestStreak(profits, 1),
  }
}
