import Decimal from 'decimal.js'
import { drawdown } from '@/backtest/drawdown'
import type { InvestmentResult } from '@/backtest/result'

export function investmentBreakdown(result: InvestmentResult, initial: number) {
  const { series, fills, finalEquity } = result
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
    stock: stock.toNumber(), cash: equity.minus(stock).toNumber(),
    stockShare: equity.gt(0) ? stock.div(equity).toNumber() : undefined,
    realized: profit.minus(unrealized).toNumber(), unrealized: unrealized.toNumber(),
    drop: drawdown(series, initial),
  }
}
