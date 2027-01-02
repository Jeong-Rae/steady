import type { ReactNode } from 'react'
import { useStore } from 'zustand'
import { CurrencySelector } from '@/backtest/CurrencySelector'
import type { Currency } from '@/backtest/result'
import { investmentCurrency, useDraftStore } from '@/backtest/run/draft'
import styles from '@/backtest/run/InitialCashField/CurrencyControl.module.css'

export function CurrencyControl({ children }: { children: ReactNode }) {
  const store = useDraftStore()
  const currency = useStore(store, draft => draft.currency)

  function changeCurrency(value: Currency) {
    store.setState(draft => investmentCurrency(draft, value))
  }

  return (
    <div className={styles.control}>
      <CurrencySelector label="투자 통화" value={currency} onChange={changeCurrency} />
      {children}
    </div>
  )
}
