import { Field } from '@/s3d/Field/Field'
import { Input } from '@/s3d/Input'
import { documentation } from '@/s3d/documentation'
import meta from '@/s3d/Field/Field.meta'

export default { component: Field, ...documentation(meta) }

export const Basic = { args: { label: '이름', htmlFor: 'name', children: <Input id="name" /> } }
