export type Fill = { date: string; side: 'BUY' | 'SELL'; price: number; quantity: number }
export type Point = { candle: { date: string; open: number; high: number; low: number; close: number; sharesPerOldShare?: number }; equity: number }
export type Result = {
  finalEquity: number
  cumulativeReturn: number
  maxDrawdown: number
  series: Point[]
  fills: Fill[]
}
