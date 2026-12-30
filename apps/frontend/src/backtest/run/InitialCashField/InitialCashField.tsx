import fieldStyles from '../field.module.css'
import styles from './InitialCashField.module.css'
import { useBooleanState } from 'react-simplikit'
import { useStore } from 'zustand'
import { maxInitialCash, useDraftStore } from '../draft'
import { Numeral } from '~/Numeral'
import { UnitInput } from '~/UnitInput'
import { amount, moneyUnit } from '../../format'
import { instrumentCurrency } from '../../conditions'

export function InitialCashField() {
  const store = useDraftStore()
  const cash = useStore(store, draft => draft.initialCash)
  const unit = useStore(store, draft => moneyUnit(instrumentCurrency(draft.symbol)))
  const [editingCash, { setTrue: startEditing, setFalse: stopEditing }] = useBooleanState()
  const displayCash = editingCash ? cash : amount(cash)

  function editCash(input: string) {
    const digits = input.replaceAll(',', '')
    if (!/^\d*$/.test(digits)) return
    const value = Number(digits)
    if (!Number.isSafeInteger(value) || value > maxInitialCash) return
    startEditing()
    store.setState({ initialCash: value })
  }

  return (
    <label className={styles.cash}>
      초기 투자금
      <UnitInput
        className={fieldStyles.number}
        id="initialCash"
        unit={unit}
        required
        onBlur={stopEditing}
        value={cash ? displayCash : ''}
        onChange={(event) => editCash(event.target.value)}
      />
      <small className={styles.hint}>최대 <Numeral>{maxInitialCash / 1e8}</Numeral>억 {unit}</small>
    </label>
  )
}
