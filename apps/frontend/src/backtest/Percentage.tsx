import { Numeral } from '~/Numeral'
import { percentageText, type PercentageProps } from './format'

export function Percentage(props: PercentageProps) {
  if (props.ratio == null) return '-'
  return <Numeral>{percentageText(props.ratio, props)}</Numeral>
}
