import { documentation } from '@/s3d/documentation'
import { Badge } from '@/s3d/Badge/Badge'
import meta from '@/s3d/Badge/Badge.meta'

export default { component: Badge, ...documentation(meta) }

export const Default = { args: { children: '진행 중' } }
