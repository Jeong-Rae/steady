import { useState } from 'react'
import { UnitInput } from '~/UnitInput'
import { amount } from '../model'

export const maxInitialCash = 1e12

export function InitialCashField({
  cash,
  onChange,
}: {
  cash: number
  onChange: (cash: number) => void
}) {
  const [editingCash, editCash] = useState(false)
  return (
    <>
      <label className="field">
        초기 투자금
        <UnitInput
          unit="원"
          required
          onBlur={() => editCash(false)}
          value={cash ? (editingCash ? cash : amount(cash)) : ''}
          onChange={(e) => {
            editCash(true)
            const digits = e.target.value.replace(/,/g, '')
            if (!/^\d*$/.test(digits)) return
            const value = Number(digits)
            if (Number.isSafeInteger(value) && value >= 0) onChange(value)
          }}
        />
      </label>
      {cash > maxInitialCash ? (
        <p role="alert">초기 투자금은 1조 원까지 입력할 수 있어요.</p>
      ) : null}
    </>
  )
}
