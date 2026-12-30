import { createContext, use, useMemo } from 'react'
import { moneyFormats } from './format'
import type { Currency } from './result'

export const DisplayCurrency = createContext<{ currency: Currency; wonPerDollar: number } | null>(null)

export function useMoneyFormats(source: Currency) {
  const display = use(DisplayCurrency)
  return useMemo(() => {
    if (!display || source === display.currency) return moneyFormats(source)
    return moneyFormats(display.currency, display.wonPerDollar)
  }, [source, display])
}
