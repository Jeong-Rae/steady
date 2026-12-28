import { UnitInput } from './UnitInput'
import { documentation } from '../documentation'
import meta from './UnitInput.meta'

export default { component: UnitInput, ...documentation(meta) }

export const Amount = { args: { unit: '원', defaultValue: '10000000', 'aria-label': '초기 투자금' } }
