import type { Currency } from '@/backtest/result'

export const strategies = { SMA_CROSSOVER: '이동평균선 교차', BUY_AND_HOLD: '매수 후 보유' }

export type Contribution = { frequency: 'DAILY' | 'WEEKLY' | 'MONTHLY'; amount: number }

type CommonConditions = {
  symbol: string
  start: string
  end: string
  initialCash: number
}

export type Draft = CommonConditions & {
  recurringContribution?: Contribution & { currency: Currency }
  currency: Currency
  cashCurrency: Currency
  rate: string
  strategy: keyof typeof strategies
  shortPeriod?: number
  longPeriod?: number
}

export type InvestmentConditions = CommonConditions & { recurringContribution?: Contribution } & (
  | { strategy: 'SMA_CROSSOVER'; shortPeriod: number; longPeriod: number }
  | { strategy: 'BUY_AND_HOLD'; shortPeriod?: never; longPeriod?: never }
)
