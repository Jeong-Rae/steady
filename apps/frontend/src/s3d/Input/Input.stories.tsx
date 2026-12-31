import { Input } from './Input'
import { documentation } from '../documentation'
import meta from './Input.meta'

export default { component: Input, ...documentation(meta) }

export const Amount = { args: { inputMode: 'numeric', suffix: '원', defaultValue: '10000000', 'aria-label': '초기 투자금' } }
