import { useBooleanState } from 'react-simplikit'
import { Input } from '@/s3d/Input'
import { amount, moneyUnit } from '@/backtest/format'
import type { Currency } from '@/backtest/result'
import { maxInitialCash } from '@/backtest/run/draft'

type CashInputProps = {
  id: string
  cash: number
  currency: Currency
  invalid: boolean
  required?: boolean
  onEdit: (value: number) => void
}

export function CashInput({ id, cash, currency, invalid, required = true, onEdit }: CashInputProps) {
  const [editingCash, { setTrue: startEditing, setFalse: stopEditing }] = useBooleanState()

  function editCash(input: string) {
    const digits = input.replaceAll(',', '')
    if (!/^\d*$/.test(digits)) return
    const value = Number(digits)
    if (value > maxInitialCash[currency]) return
    startEditing()
    onEdit(value)
  }

  return (
    <Input
      id={id}
      inputMode="numeric"
      suffix={moneyUnit(currency)}
      required={required}
      placeholder={required ? undefined : '0'}
      aria-invalid={invalid}
      aria-describedby={id + '-help'}
      onBlur={stopEditing}
      value={cash ? (editingCash ? cash : amount(cash)) : ''}
      onChange={event => editCash(event.target.value)}
    />
  )
}
