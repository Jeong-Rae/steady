import type { ReactNode } from 'react'
import { useStore } from 'zustand'
import { SegmentedControl } from '@/s3d/SegmentedControl'
import { defaultRate, useDraftStore } from '@/backtest/run/draft'
import styles from '@/backtest/run/InitialCashField/CurrencyControl.module.css'

export function CurrencyControl({ children }: { children: ReactNode }) {
  const store = useDraftStore()
  const currency = useStore(store, draft => draft.currency)

  function changeCurrency(value: string) {
    if (value !== 'KRW' && value !== 'USD') return
    store.setState(({ rate }) => ({ currency: value, rate: Number(rate) > 0 ? rate : defaultRate }))
  }

  return (
    <div className={styles.control}>
      <SegmentedControl aria-label="표시 통화" value={currency} onChange={changeCurrency}>
        <SegmentedControl.Item value="KRW" aria-label="원">₩</SegmentedControl.Item>
        <SegmentedControl.Item value="USD" aria-label="달러">$</SegmentedControl.Item>
      </SegmentedControl>
      {children}
    </div>
  )
}
