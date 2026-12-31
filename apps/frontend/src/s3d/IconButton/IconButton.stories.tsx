import { documentation } from '@/s3d/documentation'
import { IconButton } from '@/s3d/IconButton/IconButton'
import meta from '@/s3d/IconButton/IconButton.meta'

export default { component: IconButton, ...documentation(meta) }

export const Close = { args: { icon: 'close', 'aria-label': '닫기' } }
export const Disabled = { args: { icon: 'chevronLeft', 'aria-label': '이전 달', disabled: true } }
