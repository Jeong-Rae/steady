import { documentation } from '@/s3d/documentation'
import { Icon } from '@/s3d/Icon/Icon'
import meta from '@/s3d/Icon/Icon.meta'

export default { component: Icon, ...documentation(meta) }

export const Calendar = { args: { name: 'calendar' } }
export const Close = { args: { name: 'close' } }
export const ChevronLeft = { args: { name: 'chevronLeft' } }
export const ChevronRight = { args: { name: 'chevronRight' } }
export const Check = { args: { name: 'check' } }
export const Help = { args: { name: 'help' } }
export const Star = { args: { name: 'star' } }
export const Expand = { args: { name: 'expand' } }
export const Collapse = { args: { name: 'collapse' } }
