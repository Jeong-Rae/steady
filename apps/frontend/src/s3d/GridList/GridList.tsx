import type { ReactNode } from 'react'
import styles from './GridList.module.css'

type GridListProps = {
  column?: 1 | 2 | 3 | 4
  className?: string
  children: ReactNode
}

export function GridList({ column = 3, className = '', children }: GridListProps) {
  return (
    <ul className={`${styles.grid} ${className}`} data-column={column}>
      {children}
    </ul>
  )
}

GridList.Item = function Item({ children, className }: { children: ReactNode; className?: string }) {
  return <li className={className}>{children}</li>
}
