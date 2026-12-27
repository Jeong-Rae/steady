export const strategies = { SMA_CROSSOVER: '이동평균선 교차 (SMA)', BUY_AND_HOLD: '매수 후 보유' }
export type Conditions = {
  symbol: '005930'
  strategy: keyof typeof strategies
  start: string
  end: string
  initialCash: number
  shortPeriod?: number
  longPeriod?: number
}
export const defaults: Conditions = {
  symbol: '005930',
  strategy: 'SMA_CROSSOVER',
  start: '2025-01-01',
  end: '2025-12-31',
  initialCash: 10000000,
  shortPeriod: 5,
  longPeriod: 20,
}
