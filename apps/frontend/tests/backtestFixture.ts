import type { InvestmentConditions } from '@/backtest/conditions'
import type { InvestmentResult } from '@/backtest/result'

export const initial = 10_000_000
export const defaults: InvestmentConditions = {
  symbol: '005930',
  strategy: 'SMA_CROSSOVER',
  start: '2025-01-01',
  end: '2025-12-31',
  initialCash: initial,
  shortPeriod: 5,
  longPeriod: 20,
}
export const result: InvestmentResult = {
  currency: 'KRW',
  closingRate: { date: '2025-01-07', wonPerDollar: 1500 },
  finalEquity: '10375000',
  cumulativeReturn: 0.0375,
  maxDrawdown: 250_000 / 10_500_000,
  fills: [
    { date: '2025-01-02', side: 'BUY', price: '80000', quantity: 125 },
    { date: '2025-01-06', side: 'SELL', price: '83000', quantity: 125 },
  ],
  series: [
    { candle: { date: '2025-01-02', open: '80000', high: '86000', low: '79000', close: '84000' }, equity: '10500000' },
    { candle: { date: '2025-01-03', open: '81000', high: '85000', low: '80000', close: '82000' }, equity: '10250000' },
    { candle: { date: '2025-01-06', open: '83000', high: '90000', low: '80000', close: '89000' }, equity: '10375000' },
    { candle: { date: '2025-01-07', open: '89000', high: '91000', low: '88000', close: '90000' }, equity: '10375000' },
  ],
}

export const additionalDeposit: InvestmentResult = {
  ...result,
  finalEquity: '14000000',
  cumulativeReturn: -1 / 15,
  series: [
    { ...result.series[0], equity: '10000000' },
    { ...result.series[1], equity: '11000000' },
    { ...result.series[2], equity: '16000000', totalContributed: '15000000' },
    { ...result.series[3], equity: '14000000', totalContributed: '15000000' },
  ],
}

export function stream(data = result) {
  return {
    contentType: 'application/x-ndjson',
    body: JSON.stringify({ ...data, start: 0, complete: true }) + '\n',
  }
}
