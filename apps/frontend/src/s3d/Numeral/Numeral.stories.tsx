import { Numeral } from './Numeral'
import { documentation } from '../documentation'
import meta from './Numeral.meta'

export default { component: Numeral, ...documentation(meta) }

export const ReturnRate = { args: { children: '+12.34%' } }
