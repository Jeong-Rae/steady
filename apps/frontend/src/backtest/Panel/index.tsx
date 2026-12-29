import type { ReactNode } from 'react'
import styles from './Panel.module.css'

type PanelProps = {
  as?: 'section' | 'aside'
  className: string
  title: string
  caption?: ReactNode
  actions?: ReactNode
  children: ReactNode
}

export function Panel({ as: Container = 'section', className, title, caption, actions, children, ...props }: PanelProps) {
  return (
    <Container className={`panel ${styles.panel} ${className}`} aria-label={title} {...props}>
      <div className={`row ${styles.heading}`}>
        <h2>{title}{caption != null && <small>{caption}</small>}</h2>
        {actions}
      </div>
      {children}
    </Container>
  )
}
