export const filters = [
  { value: 'ALL', label: '전체', subject: '체결된 거래' },
  { value: 'BUY', label: '매수', subject: '매수 거래' },
  { value: 'SELL', label: '매도', subject: '매도 거래' },
] as const

export type TradeFilter = typeof filters[number]
