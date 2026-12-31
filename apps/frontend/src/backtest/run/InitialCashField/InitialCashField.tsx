import styles from '../field.module.css'
import { useBooleanState } from 'react-simplikit'
import { useStore } from 'zustand'
import { maxInitialCash, useDraftStore } from '../draft'
import { Numeral } from '~/Numeral'
import { TextField } from '~/TextField'
import { moneyFormatters } from '../../format'
import type { Currency } from '../../result'

export function InitialCashField({ currency }: { currency: Currency }) {
  const store = useDraftStore()
  const cash = useStore(store, draft => draft.initialCash)
  const { numeral, unit } = moneyFormatters(currency).initialCash(cash)
  const [editingCash, { setTrue: startEditing, setFalse: stopEditing }] = useBooleanState()
  const displayCash = editingCash ? cash : numeral

  function editCash(input: string) {
    const digits = input.replaceAll(',', '')
    if (!/^\d*$/.test(digits)) return
    const value = Number(digits)
    if (!Number.isSafeInteger(value) || value > maxInitialCash) return
    startEditing()
    store.setState({ initialCash: value })
  }

  return (
    <TextField
      className={styles.section}
      label="초기 투자금"
      id="initialCash"
      inputMode="numeric"
      suffix={unit}
      help={<>최대 <Numeral>{maxInitialCash / 1e8}</Numeral>억 {unit}</>}
      required
      onBlur={stopEditing}
      value={cash ? displayCash : ''}
      onChange={(event) => editCash(event.target.value)}
    />
  )
}
