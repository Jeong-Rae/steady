import { useQuery } from '@tanstack/react-query'
import type { Symbol } from '../conditions'

export type TradingDates = { firstDate: string; lastDate: string }

export function useTradingDates() {
  return useQuery({
    queryKey: ['trading-dates'],
    queryFn: async ({ signal }): Promise<Record<Symbol, TradingDates>> => {
      const response = await fetch('/api/backtests/trading-dates', { signal })
      if (!response.ok) throw new Error('종목별 일봉 범위를 조회할 수 없어요.')
      return response.json()
    },
    retry: false,
    refetchOnWindowFocus: false,
  })
}
