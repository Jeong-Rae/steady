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
export type Fill = { date: string; side: 'BUY' | 'SELL'; price: number; quantity: number }
export type Point = { candle: { date: string; open: number; high: number; low: number; close: number }; equity: number }
export type Result = {
  finalEquity: number
  cumulativeReturn: number
  maxDrawdown: number
  series: Point[]
  fills: Fill[]
}
export const dateText = (date: string) => date.replaceAll('-', '.')
export const amount = (n: number) => n.toLocaleString('ko-KR')

export async function simulate(request: Conditions, signal: AbortSignal): Promise<Result> {
  const response = await fetch('/api/backtests', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
    signal,
  })
  if (response.status === 422)
    throw new Error(
      '거래일이나 이동평균 계산에 필요한 일봉이 부족해요. 시작일을 늦추거나 기간을 조정해 주세요.',
    )
  if (response.status === 400) throw new Error('기간과 초기 투자금, 전략 설정을 확인해 주세요.')
  if (!response.ok) throw new Error('서버에 연결할 수 없어요. 잠시 후 다시 실행해 주세요.')
  return response.json()
}
