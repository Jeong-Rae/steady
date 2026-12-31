import type { ReactNode } from 'react'
import styles from '@/s3d/ResultSection/ResultSection.module.css'

type ResultSectionProps = {
  figure?: ReactNode
  title: string
  description?: ReactNode
  action?: ReactNode
}

export function ResultSection({ figure, title, description, action }: ResultSectionProps) {
  return (
    <div className={styles.result}>
      {figure && <div className={styles.figure} aria-hidden="true">{figure}</div>}
      <h2>{title}</h2>
      {description && <div className={styles.description}>{description}</div>}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  )
}
