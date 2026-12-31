import fieldStyles from '../field.module.css'
import styles from './InitialCashField.module.css'
import { useBooleanState } from 'react-simplikit'
import { useStore } from 'zustand'
import { cashIn, maxInitialCash, useDraftStore, validCash } from '../draft'
import { CurrencyControl } from './CurrencyControl'
import { ExchangeRateField } from './ExchangeRateField'
import { UnitInput } from '~/UnitInput'
import { amount, moneyUnit } from '../../format'
import type { Currency } from '../../result'

export function InitialCashField({ currency: source }: { currency: Currency }) {
  const store = useDraftStore()
  const currency = useStore(store, draft => draft.currency)
  const validRate = useStore(store, draft => Number(draft.rate) > 0)
  const cash = useStore(store, draft => cashIn(draft, draft.currency))
  const submittedCash = useStore(store, draft => cashIn(draft, source))
  const [editingCash, { setTrue: startEditing, setFalse: stopEditing }] = useBooleanState()
  const converting = currency !== source
  const invalidCash = !validCash(cash, currency) || !validCash(submittedCash, source)

  function editCash(input: string) {
    const digits = input.replaceAll(',', '')
    if (!/^\d*$/.test(digits)) return
    const value = Number(digits)
    if (value > maxInitialCash[currency]) return
    startEditing()
    store.setState({ initialCash: value, cashCurrency: currency })
  }

  return (
    <div className={styles.cash}>
      <div className={styles.caption}>
        <label htmlFor="initialCash">초기 투자금</label>
        <small className={styles.hint}>최대 {currency === 'USD' ? '10만 달러' : '1억 원'}</small>
      </div>
      <CurrencyControl>
        <UnitInput
          className={fieldStyles.number}
          id="initialCash"
          unit={moneyUnit(currency)}
          required
          onBlur={stopEditing}
          value={cash ? (editingCash ? cash : amount(cash)) : ''}
          onChange={event => editCash(event.target.value)}
        />
      </CurrencyControl>
      {converting && <ExchangeRateField />}
      {validRate && invalidCash && (converting || cash > 0) && (
        <small role="alert" className={styles.hint}>
          환산 후 1원~1억 원, 1달러~10만 달러 범위로 입력해 주세요.
        </small>
      )}
    </div>
  )
}
