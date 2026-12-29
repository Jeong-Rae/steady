import { Text } from '../Text'
import styles from './Badge.module.css'

export function Badge({ children }: { children: string }) {
  return <Text className={styles.badge} size="s" weight="medium">{children}</Text>
}
