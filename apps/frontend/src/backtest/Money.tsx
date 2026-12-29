import { Numeral } from '~/Numeral'
import { moneyParts, type MoneyProps } from './format'

export function Money(props: MoneyProps) {
  const parts = moneyParts(props.value, props)
  if (!parts) return '-'

  return (
    <>
      <Numeral>{parts.numeral}</Numeral>
      {props.unitClassName ? <span className={props.unitClassName}>{parts.unit}</span> : parts.unit}
    </>
  )
}
