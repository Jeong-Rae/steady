import { useBooleanState } from 'react-simplikit'
import { Input } from '@/s3d/Input'
import { amount, moneyUnit } from '@/backtest/format'
import type { Currency } from '@/backtest/result'
import { maxInitialCash, useDraftStore } from '@/backtest/run/draft'

type InitialCashInputProps = { cash: number; currency: Currency; invalid: boolean }

export function InitialCashInput({ cash, currency, invalid }: InitialCashInputProps) {
  const store = useDraftStore()
  const [editingCash, { setTrue: startEditing, setFalse: stopEditing }] = useBooleanState()

  function editCash(input: string) {
    const digits = input.replaceAll(',', '')
    if (!/^\d*$/.test(digits)) return
    const value = Number(digits)
    if (value > maxInitialCash[currency]) return
    startEditing()
    store.setState({ initialCash: value, cashCurrency: currency })
  }

  return (
    <Input
      id="initialCash"
      inputMode="numeric"
      suffix={moneyUnit(currency)}
      required
      aria-invalid={invalid}
      aria-describedby="initialCash-help"
      onBlur={stopEditing}
      value={cash ? (editingCash ? cash : amount(cash)) : ''}
      onChange={event => editCash(event.target.value)}
    />
  )
}
