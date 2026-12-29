export const strategies = { SMA_CROSSOVER: '이동평균선 교차 (SMA)', BUY_AND_HOLD: '매수 후 보유' }

type CommonConditions = {
  symbol: '005930'
  start: string
  end: string
  initialCash: number
}

export type Draft = CommonConditions & {
  strategy: keyof typeof strategies
  shortPeriod?: number
  longPeriod?: number
}

export type Conditions = CommonConditions & (
  | { strategy: 'SMA_CROSSOVER'; shortPeriod: number; longPeriod: number }
  | { strategy: 'BUY_AND_HOLD'; shortPeriod?: never; longPeriod?: never }
)

export const defaults: Conditions = {
  symbol: '005930',
  strategy: 'SMA_CROSSOVER',
  start: '2025-01-01',
  end: '2025-12-31',
  initialCash: 10000000,
  shortPeriod: 5,
  longPeriod: 20,
}
