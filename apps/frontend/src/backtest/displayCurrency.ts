import { useMemo } from 'react'
import { useStore } from 'zustand'
import { moneyFormatters } from '@/backtest/format'
import type { Currency } from '@/backtest/result'
import { useDraftStore } from '@/backtest/run/draft'

export function useMoneyFormats(source: Currency) {
  const store = useDraftStore()
  const selected = useStore(store, draft => draft.currency)
  const rate = useStore(store, draft => Number(draft.rate))
  const currency = rate > 0 ? selected : source
  return useMemo(() => ({
    currency,
    ...moneyFormatters(currency, currency === source ? undefined : rate),
  }), [source, currency, rate])
}
