import { Numeral } from '~/Numeral'
import { percentageText, type PercentageOptions } from './format'

type PercentageProps = PercentageOptions & { ratio: number | null | undefined }

export function Percentage(props: PercentageProps) {
  if (props.ratio == null) return '-'
  return <Numeral>{percentageText(props.ratio, props)}</Numeral>
}
