import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { PanelBoundary } from '@/backtest/Panel/PanelBoundary'
import { Text } from '@/s3d/Text'
import styles from '@/backtest/Panel/Panel.module.css'

type PanelProps = ComponentPropsWithoutRef<'section'> & {
  as?: 'section' | 'aside'
  title: string
  actions?: ReactNode
  children: ReactNode
}

export function Panel({ as: Container = 'section', className = '', title, actions, children, ...props }: PanelProps) {
  return (
    <Container className={`panel ${styles.panel} ${className}`} aria-label={title} {...props}>
      <div className={`row ${styles.heading}`}>
        <Text as="h2" size="s" weight="semibold">
          {title}
        </Text>
        {actions}
      </div>
      <PanelBoundary>{children}</PanelBoundary>
    </Container>
  )
}
