import { TextField } from '@/s3d/TextField/TextField'
import { documentation } from '@/s3d/documentation'
import meta from '@/s3d/TextField/TextField.meta'

export default { component: TextField, ...documentation(meta) }

export const Amount = { args: { label: '금액', suffix: '원', inputMode: 'numeric', placeholder: '0', help: '최대 1억 원' } }
export const Invalid = { args: { ...Amount.args, defaultValue: '0', 'aria-invalid': true, help: '0보다 큰 금액을 입력해 주세요.' } }
export const Disabled = { args: { ...Amount.args, disabled: true } }
