import { documentation } from '../documentation'
import { Text } from '../Text'
import { Divider } from './Divider'
import meta from './Divider.meta'

export default { component: Divider, ...documentation(meta) }

export const Default = {}

export const BetweenItems = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--space-m)' }}>
      <Text>첫 번째 항목</Text>
      <Divider />
      <Text>두 번째 항목</Text>
    </div>
  ),
}
