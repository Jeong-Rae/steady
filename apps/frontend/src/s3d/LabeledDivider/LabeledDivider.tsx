import { Badge } from '@/s3d/Badge'
import { Divider } from '@/s3d/Divider'
import { Text } from '@/s3d/Text'
import styles from '@/s3d/LabeledDivider/LabeledDivider.module.css'

type LabeledDividerProps = {
  label: string
  variant?: 'text' | 'badge'
}

export function LabeledDivider({ label, variant = 'text' }: LabeledDividerProps) {
  return (
    // hr에는 라벨과 양쪽 선을 자식으로 배치할 수 없습니다.
    // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
    <div className={styles.divider} role="separator" aria-label={label}>
      <Divider decorative />
      {variant === 'badge'
        ? <Badge>{label}</Badge>
        : <Text size="s" weight="medium">{label}</Text>}
      <Divider decorative />
    </div>
  )
}
