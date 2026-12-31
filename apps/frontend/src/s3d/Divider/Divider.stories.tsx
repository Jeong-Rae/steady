import { documentation } from '@/s3d/documentation'
import { Text } from '@/s3d/Text'
import { Divider } from '@/s3d/Divider/Divider'
import meta from '@/s3d/Divider/Divider.meta'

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
