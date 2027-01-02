import type { ReactNode } from 'react'
import styles from './TableRow.module.css'

type TableRowProps = {
  left: ReactNode
  right: ReactNode
  align: 'left' | 'space-between'
  leftRatio?: number
  below?: ReactNode
}

export function TableRow({ left, right, align, leftRatio = 40, below }: TableRowProps) {
  const fixed = align === 'left'
  return (
    <div className={styles.row} data-align={align}>
      <dt style={fixed ? { width: leftRatio + '%' } : undefined}>{left}</dt>
      <dd>{right}</dd>
      {below != null && <dd className={styles.below}>{below}</dd>}
    </div>
  )
}
