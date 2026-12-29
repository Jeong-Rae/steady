import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { Text } from '~/Text'
import styles from './Panel.module.css'

type PanelProps = ComponentPropsWithoutRef<'section'> & {
  as?: 'section' | 'aside'
  title: string
  caption?: ReactNode
  actions?: ReactNode
  children: ReactNode
}

export function Panel({ as: Container = 'section', className = '', title, caption, actions, children, ...props }: PanelProps) {
  return (
    <Container className={`panel ${styles.panel} ${className}`} aria-label={title} {...props}>
      <div className={`row ${styles.heading}`}>
        <Text as="h2" size="s" weight="semibold">
          {title}
          {caption != null && <Text as="small" size="xs" weight="medium">{caption}</Text>}
        </Text>
        {actions}
      </div>
      {children}
    </Container>
  )
}
