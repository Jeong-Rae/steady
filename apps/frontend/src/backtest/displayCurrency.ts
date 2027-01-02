import { useMemo } from 'react'
import { useStore } from 'zustand'
import { moneyFormatters } from '@/backtest/format'
import type { Currency, InvestmentResult } from '@/backtest/result'
import { useDraftStore } from '@/backtest/run/draft'

export function useMoneyFormats(result?: Pick<InvestmentResult, 'currency' | 'closingRate'>, override?: Currency) {
  const currency = useStore(useDraftStore(), draft => override ?? draft.currency)
  const rate = result?.currency === currency ? undefined : result?.closingRate.wonPerDollar
  return useMemo(() => ({
    currency,
    ...moneyFormatters(currency, rate),
  }), [currency, rate])
}
