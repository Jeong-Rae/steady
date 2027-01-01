import { useMemo } from 'react'
import { moneyFormatters } from '@/backtest/format'
import type { Currency } from '@/backtest/result'

export function useMoneyFormats(currency: Currency) {
  return useMemo(() => ({
    currency,
    ...moneyFormatters(currency),
  }), [currency])
}
