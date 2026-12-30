import type { ReactNode } from 'react'
import { useStore } from 'zustand'
import { SegmentedControl } from '~/SegmentedControl'
import { defaultRate, useDraftStore } from '../draft'
import styles from './CurrencyControl.module.css'

export function CurrencyControl({ children }: { children: ReactNode }) {
  const store = useDraftStore()
  const currency = useStore(store, draft => draft.currency)

  function changeCurrency(value: string) {
    if (value !== 'KRW' && value !== 'USD') return
    store.setState(({ rate }) => ({ currency: value, rate: Number(rate) > 0 ? rate : defaultRate }))
  }

  return (
    <SegmentedControl className={styles.control} value={currency} onChange={changeCurrency}>
      <SegmentedControl.List aria-label="표시 통화">
        <SegmentedControl.Item value="KRW" aria-label="원">₩</SegmentedControl.Item>
        <SegmentedControl.Item value="USD" aria-label="달러">$</SegmentedControl.Item>
      </SegmentedControl.List>
      <SegmentedControl.Content value={currency} tabIndex={-1}>
        {children}
      </SegmentedControl.Content>
    </SegmentedControl>
  )
}
