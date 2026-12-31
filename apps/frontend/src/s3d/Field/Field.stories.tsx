import { Field } from './Field'
import { Input } from '../Input'
import { documentation } from '../documentation'
import meta from './Field.meta'

export default { component: Field, ...documentation(meta) }

export const Basic = { args: { label: '이름', htmlFor: 'name', children: <Input id="name" /> } }
