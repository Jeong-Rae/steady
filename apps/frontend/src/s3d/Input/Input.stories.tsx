import { Input } from '@/s3d/Input/Input'
import { documentation } from '@/s3d/documentation'
import meta from '@/s3d/Input/Input.meta'

export default { component: Input, ...documentation(meta) }

export const Amount = { args: { inputMode: 'numeric', suffix: '원', defaultValue: '10000000', 'aria-label': '시작 투자금' } }
