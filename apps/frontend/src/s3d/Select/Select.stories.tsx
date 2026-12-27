import { useState } from 'react'
import { Select } from './Select'
import { documentation } from '../documentation'
import meta from './Select.meta'

export default { component: Select, ...documentation(meta) }

export function Sort({ disabled = false }) {
  const [value, setValue] = useState('recent')
  return (
    <Select label="정렬" disabled={disabled} value={value} onChange={setValue}
      options={{ recent: '최신순', oldest: '오래된순' }} />
  )
}
