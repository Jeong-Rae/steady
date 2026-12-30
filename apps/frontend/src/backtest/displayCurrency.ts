import { createContext, use, useMemo } from 'react'
import { moneyFormatters } from './format'
import type { Currency } from './result'

export const DisplayCurrency = createContext<{ currency: Currency; wonPerDollar: number } | null>(null)

export function useMoneyFormats(source: Currency) {
  const display = use(DisplayCurrency)
  return useMemo(() => {
    const currency = display?.currency ?? source
    const rate = currency === source ? undefined : display?.wonPerDollar
    return { currency, ...moneyFormatters(currency, rate) }
  }, [source, display])
}
