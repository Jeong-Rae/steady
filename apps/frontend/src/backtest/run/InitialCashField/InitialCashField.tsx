import fieldStyles from '../field.module.css'
import styles from './InitialCashField.module.css'
import { useBooleanState } from 'react-simplikit'
import { useStore } from 'zustand'
import { cashIn, defaultRate, maxInitialCash, useDraftStore, validCash } from '../draft'
import { SegmentedControl } from '~/SegmentedControl'
import { UnitInput } from '~/UnitInput'
import { amount, moneyUnit } from '../../format'
import type { Currency } from '../../result'

export function InitialCashField({ currency: source }: { currency: Currency }) {
  const store = useDraftStore()
  const currency = useStore(store, draft => draft.currency)
  const rate = useStore(store, draft => draft.rate)
  const cash = useStore(store, draft => cashIn(draft, draft.currency))
  const submittedCash = useStore(store, draft => cashIn(draft, source))
  const [editingCash, { setTrue: startEditing, setFalse: stopEditing }] = useBooleanState()
  const converting = currency !== source
  const invalidRate = !(Number(rate) > 0)
  const invalidCash = !validCash(cash, currency) || !validCash(submittedCash, source)

  function changeCurrency(value: string) {
    if (value !== 'KRW' && value !== 'USD') return
    store.setState({ currency: value, rate: invalidRate ? defaultRate : rate })
  }

  function editCash(input: string) {
    const digits = input.replaceAll(',', '')
    if (!/^\d*$/.test(digits)) return
    const value = Number(digits)
    if (value > maxInitialCash[currency]) return
    startEditing()
    store.setState({ initialCash: value, cashCurrency: currency })
  }

  return (
    <SegmentedControl className={styles.cash} value={currency} onChange={changeCurrency}>
      <div className={styles.caption}>
        <label htmlFor="initialCash">초기 투자금</label>
        <small className={styles.hint}>최대 {currency === 'USD' ? '10만 달러' : '1억 원'}</small>
      </div>
      <SegmentedControl.List aria-label="표시 통화" className={styles.currency}>
        <SegmentedControl.Item value="KRW" aria-label="원">₩</SegmentedControl.Item>
        <SegmentedControl.Item value="USD" aria-label="달러">$</SegmentedControl.Item>
      </SegmentedControl.List>
      <SegmentedControl.Content value={currency} className={styles.amount} tabIndex={-1}>
        <UnitInput
          className={fieldStyles.number}
          id="initialCash"
          unit={moneyUnit(currency)}
          required
          onBlur={stopEditing}
          value={cash ? (editingCash ? cash : amount(cash)) : ''}
          onChange={event => editCash(event.target.value)}
        />
      </SegmentedControl.Content>
      {converting && (
        <>
          <label htmlFor="exchangeRate">1달러</label>
          <UnitInput id="exchangeRate" unit="원" aria-label="달러당 원화 환율" inputMode="decimal"
            className={fieldStyles.number} value={rate} aria-invalid={invalidRate}
            onChange={event => {
              const rate = event.target.value
              if (/^\d{0,8}(\.\d{0,6})?$/.test(rate)) store.setState({ rate })
            }} />
          {invalidRate && <small role="alert" className={styles.hint}>0보다 큰 환율을 입력해 주세요.</small>}
        </>
      )}
      {!invalidRate && invalidCash && (converting || cash > 0) && (
        <small role="alert" className={styles.hint}>
          환산 후 1원~1억 원, 1달러~10만 달러 범위로 입력해 주세요.
        </small>
      )}
    </SegmentedControl>
  )
}
