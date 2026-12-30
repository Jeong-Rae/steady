import { useStore } from 'zustand'
import { UnitInput } from '~/UnitInput'
import { useDraftStore } from '../draft'
import fieldStyles from '../field.module.css'
import styles from './InitialCashField.module.css'

export function ExchangeRateField() {
  const store = useDraftStore()
  const rate = useStore(store, draft => draft.rate)
  const invalid = !(Number(rate) > 0)

  function editRate(value: string) {
    if (/^\d{0,8}(\.\d{0,6})?$/.test(value)) store.setState({ rate: value })
  }

  return (
    <div className={styles.exchange}>
      <label htmlFor="exchangeRate">1달러</label>
      <UnitInput
        id="exchangeRate"
        unit="원"
        aria-label="달러당 원화 환율"
        inputMode="decimal"
        className={fieldStyles.number}
        value={rate}
        aria-invalid={invalid}
        onChange={event => editRate(event.target.value)}
      />
      {invalid && <small role="alert" className={styles.hint}>0보다 큰 환율을 입력해 주세요.</small>}
    </div>
  )
}
