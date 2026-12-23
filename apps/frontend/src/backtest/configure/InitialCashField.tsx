import { useBooleanState } from 'react-simplikit'
import { useStore } from 'zustand'
import { maxInitialCash, useDraftStore } from './draft'
import { UnitInput } from '~/UnitInput'
import { amount } from '../model'

export function InitialCashField() {
  const store = useDraftStore()
  const cash = useStore(store, draft => draft.initialCash)
  const [editingCash, { setTrue: startEditing, setFalse: stopEditing }] = useBooleanState()
  const displayCash = editingCash ? cash : amount(cash)

  function editCash(input: string) {
    const digits = input.replaceAll(',', '')
    if (!/^\d*$/.test(digits)) return
    const value = Number(digits)
    if (!Number.isSafeInteger(value)) return
    startEditing()
    store.setState({ initialCash: value })
  }

  return (
    <>
      <label className="field">
        초기 투자금
        <UnitInput
          unit="원"
          required
          onBlur={stopEditing}
          value={cash ? displayCash : ''}
          onChange={(event) => editCash(event.target.value)}
        />
      </label>
      {cash > maxInitialCash ? (
        <p role="alert">초기 투자금은 1조 원까지 입력할 수 있어요.</p>
      ) : null}
    </>
  )
}
