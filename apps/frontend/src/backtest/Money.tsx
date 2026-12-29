import { Numeral } from '~/Numeral'
import { moneyParts, type MoneyOptions } from './format'

type MoneyProps = MoneyOptions & { value: number | null | undefined; unitClassName?: string }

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
