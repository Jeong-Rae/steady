import { useQueryClient, useSuspenseQuery } from '@tanstack/react-query'
import type { Currency } from '@/backtest/result'

export type TradingDates = { firstDate: string; lastDate: string }
export type Instrument = TradingDates & { symbol: string; name: string; currency: Currency }

export class InstrumentLoadError extends Error {}

export function useInstruments() {
  const client = useQueryClient()
  const queryKey = ['backtest-instruments']
  const { data: instruments } = useSuspenseQuery({
    queryKey,
    queryFn: async ({ signal }): Promise<Instrument[]> => {
      try {
        const response = await fetch('/api/backtests/instruments', { signal })
        if (response.ok) return await response.json()
      } catch (cause) {
        throw new InstrumentLoadError('종목 조회 실패', { cause })
      }
      throw new InstrumentLoadError('종목 조회 실패')
    },
    retry: false,
    refetchOnWindowFocus: false,
  })

  return { instruments, reload: () => client.resetQueries({ queryKey, exact: true }) }
}
