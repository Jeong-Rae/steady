import type { ReactNode } from 'react'
import styles from './Avatar.module.css'

export function Avatar({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <span
      className={styles.avatar}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={!label}
    >
      {children}
    </span>
  )
}
