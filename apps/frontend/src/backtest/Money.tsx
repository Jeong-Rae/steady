import { Numeral } from '~/Numeral'
import type { MoneyDisplay } from './format'

export function Money({ value, unitClassName }: { value: MoneyDisplay; unitClassName?: string }) {
  const { numeral, unit } = value
  if (!unit) return numeral

  return (
    <>
      <Numeral>{numeral}</Numeral>
      {unitClassName ? <span className={unitClassName}>{unit}</span> : unit}
    </>
  )
}
