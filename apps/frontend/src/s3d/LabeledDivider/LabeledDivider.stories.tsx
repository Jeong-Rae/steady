import { documentation } from '@/s3d/documentation'
import { LabeledDivider } from '@/s3d/LabeledDivider/LabeledDivider'
import meta from '@/s3d/LabeledDivider/LabeledDivider.meta'

export default { component: LabeledDivider, ...documentation(meta) }

export const Text = { args: { label: '2026년 12월' } }
export const Badge = { args: { label: '2026년 12월', variant: 'badge' } }

export const Narrow = {
  render: () => (
    <div style={{ width: 180, display: 'grid', gap: 'var(--space-l)' }}>
      <LabeledDivider label="2026년 12월 거래 내역" />
      <LabeledDivider label="2026년 12월 거래 내역" variant="badge" />
    </div>
  ),
}
