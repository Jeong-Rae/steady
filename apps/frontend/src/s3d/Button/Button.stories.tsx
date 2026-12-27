import { Button } from './Button'
import { documentation } from '../documentation'
import meta from './Button.meta'

export default { component: Button, ...documentation(meta) }

export const Primary = { args: { variant: 'fill', children: '실행', disabled: false } }
export const Secondary = { args: { variant: 'weak', children: '다시 시도' } }
export const Toolbar = { args: { variant: 'ghost', children: '초기화' } }
