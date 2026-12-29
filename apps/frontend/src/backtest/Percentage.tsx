import { Numeral } from '~/Numeral'
import { percentageNumeral, type PercentageOptions } from './format'

type PercentageProps = PercentageOptions & { ratio: number | null | undefined }

export function Percentage(props: PercentageProps) {
  const numeral = percentageNumeral(props.ratio, props)
  return numeral == null ? '-' : <Numeral>{numeral}</Numeral>
}
