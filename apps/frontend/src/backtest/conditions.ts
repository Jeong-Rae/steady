import type { Currency } from '@/backtest/result'

export const strategies = { SMA_CROSSOVER: '이동평균선 교차', BUY_AND_HOLD: '매수 후 보유' }

type CommonConditions = {
  symbol: string
  start: string
  end: string
  initialCash: number
}

export type Draft = CommonConditions & {
  currency: Currency
  cashCurrency: Currency
  rate: string
  strategy: keyof typeof strategies
  shortPeriod?: number
  longPeriod?: number
}

export type InvestmentConditions = CommonConditions & (
  | { strategy: 'SMA_CROSSOVER'; shortPeriod: number; longPeriod: number }
  | { strategy: 'BUY_AND_HOLD'; shortPeriod?: never; longPeriod?: never }
)
