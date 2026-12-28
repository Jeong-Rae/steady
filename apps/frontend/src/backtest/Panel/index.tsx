import type { ReactNode } from 'react'
import './Panel.css'

type PanelProps = {
  as?: 'section' | 'aside'
  className: string
  title: string
  actions?: ReactNode
  children: ReactNode
}

export function Panel({ as: Container = 'section', className, title, actions, children, ...props }: PanelProps) {
  return (
    <Container className={`panel ${className}`} aria-label={title} {...props}>
      <div className="row">
        <h2>{title}</h2>
        {actions}
      </div>
      {children}
    </Container>
  )
}
