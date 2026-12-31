import { Numeral } from '@/s3d/Numeral/Numeral'
import { documentation } from '@/s3d/documentation'
import meta from '@/s3d/Numeral/Numeral.meta'

export default { component: Numeral, ...documentation(meta) }

export const ReturnRate = { args: { children: '+12.34%' } }
