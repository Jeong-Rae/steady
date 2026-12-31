import { documentation } from '../documentation'
import { IconButton } from './IconButton'
import meta from './IconButton.meta'

export default { component: IconButton, ...documentation(meta) }

export const Close = { args: { icon: 'close', 'aria-label': '닫기' } }
export const Disabled = { args: { icon: 'chevronLeft', 'aria-label': '이전 달', disabled: true } }
