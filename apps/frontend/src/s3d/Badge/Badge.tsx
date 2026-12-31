import { Text } from '@/s3d/Text'
import styles from '@/s3d/Badge/Badge.module.css'

export function Badge({ children }: { children: string }) {
  return <Text className={styles.badge} size="s" weight="medium">{children}</Text>
}
