import { Numeral } from '../Numeral'
import { documentation } from '../documentation'
import { Text } from './Text'
import meta from './Text.meta'

export default { component: Text, ...documentation(meta) }

export const Amount = {
  args: {
    size: 's',
    weight: 'semibold',
    children: <>평가 자산 <Numeral>10,000,000</Numeral>원</>,
  },
}
