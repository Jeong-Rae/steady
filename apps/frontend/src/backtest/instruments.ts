import { useQuery } from '@tanstack/react-query'
import type { Currency } from './result'

export type TradingDates = { firstDate: string; lastDate: string }
export type Instrument = TradingDates & { symbol: string; name: string; currency: Currency }

export function useInstruments() {
  return useQuery({
    queryKey: ['backtest-instruments'],
    queryFn: async ({ signal }): Promise<Instrument[]> => {
      const response = await fetch('/api/backtests/instruments', { signal })
      if (!response.ok) throw new Error('백테스트 종목을 조회할 수 없어요.')
      return response.json()
    },
    retry: false,
    refetchOnWindowFocus: false,
  })
}
