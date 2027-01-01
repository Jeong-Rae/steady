import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { useStore } from 'zustand'
import { moneyFormatters } from '@/backtest/format'
import type { Currency } from '@/backtest/result'
import { useDraftStore } from '@/backtest/run/draft'

async function fetchWonPerDollar(signal: AbortSignal) {
  const response = await fetch('/api/backtests/convert', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ amount: '1', from: 'USD', to: 'KRW' }),
    signal,
  })
  if (!response.ok) throw new Error('환산 실패')
  const { amount } = await response.json()
  const rate = Number(amount)
  if (!Number.isFinite(rate) || rate <= 0) throw new Error('환율 오류')
  return rate
}

export function useMoneyFormats(source?: Currency) {
  const selected = useStore(useDraftStore(), draft => draft.currency)
  const convert = source != null && selected !== source
  const { data, isError } = useQuery({
    queryKey: ['wonPerDollar'],
    queryFn: ({ signal }) => fetchWonPerDollar(signal),
    enabled: convert,
    staleTime: Infinity,
    retry: false,
  })
  const rate = convert ? data : undefined
  const currency = rate ? selected : source ?? selected
  return useMemo(() => ({
    currency,
    conversionFailed: convert && isError,
    ...moneyFormatters(currency, rate),
  }), [currency, rate, convert, isError])
}
