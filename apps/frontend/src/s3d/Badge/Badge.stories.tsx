import { documentation } from '../documentation'
import { Badge } from './Badge'
import meta from './Badge.meta'

export default { component: Badge, ...documentation(meta) }

export const Default = { args: { children: '진행 중' } }
