import { useState } from 'react'
import { Numeral } from '~/Numeral'
import { UnitInput } from '~/UnitInput'
import { amount } from '../model'

export const maxInitialCash = 100_000_000

export function InitialCashField({
  cash,
  onChange,
}: {
  cash: number
  onChange: (cash: number) => void
}) {
  const [editingCash, editCash] = useState(false)
  return (
    <label className="field">
      <span>초기 투자금 (최대 <Numeral>1</Numeral>억 원)</span>
      <UnitInput
        unit="원"
        required
        onBlur={() => editCash(false)}
        value={cash ? (editingCash ? cash : amount(cash)) : ''}
        onChange={(e) => {
          const digits = e.target.value.replace(/,/g, '')
          if (!/^\d*$/.test(digits)) return
          const value = Number(digits)
          if (value > maxInitialCash) return
          editCash(true)
          onChange(value)
        }}
      />
    </label>
  )
}
