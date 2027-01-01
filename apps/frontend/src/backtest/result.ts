export type Fill = { date: string; side: 'BUY' | 'SELL'; price: string; quantity: number }
export type Point = {
  cash?: string
  totalContributed?: string
  candle: { date: string; open: string; high: string; low: string; close: string; sharesPerOldShare?: number }
  equity: string
}
export type Currency = 'KRW' | 'USD'

export type InvestmentResult = {
  currency: Currency
  closingRate: { date: string; wonPerDollar: number }
  finalEquity: string
  cumulativeReturn: number
  maxDrawdown: number
  series: Point[]
  fills: Fill[]
}
