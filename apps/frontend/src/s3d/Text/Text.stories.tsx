import { Numeral } from '@/s3d/Numeral'
import { documentation } from '@/s3d/documentation'
import { Text } from '@/s3d/Text/Text'
import meta from '@/s3d/Text/Text.meta'

export default { component: Text, ...documentation(meta) }

export const Amount = {
  args: {
    size: 's',
    weight: 'semibold',
    children: <>평가 자산 <Numeral>10,000,000</Numeral>원</>,
  },
}
