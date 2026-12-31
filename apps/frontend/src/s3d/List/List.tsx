import { createContext, use, type ComponentProps, type ReactNode } from 'react'
import { Separated } from 'react-simplikit'
import { Divider } from '@/s3d/Divider'
import { LabeledDivider } from '@/s3d/LabeledDivider'
import { ScrollArea } from '@/s3d/ScrollArea'
import styles from '@/s3d/List/List.module.css'

const ShowDivider = createContext(false)

type ListProps = ComponentProps<typeof ScrollArea> & { divider?: boolean }

export function List({ divider = false, children, ...scroll }: ListProps) {
  return (
    <ScrollArea {...scroll}>
      <ShowDivider value={divider}>{children}</ShowDivider>
    </ScrollArea>
  )
}

type GroupProps = { label?: string; divider?: boolean; compact?: boolean; children: ReactNode }

List.Group = function Group({ label, divider, compact = false, children }: GroupProps) {
  const showDivider = divider ?? use(ShowDivider)

  return (
    <div className={styles.group} data-compact={compact || undefined}>
      {label && <LabeledDivider label={label} />}
      <ul aria-label={label}>
        {showDivider
          ? <Separated by={<li aria-hidden="true"><Divider decorative /></li>}>{children}</Separated>
          : children}
      </ul>
    </div>
  )
}

type RowProps = { title: ReactNode; description?: ReactNode; right?: ReactNode }

List.Row = function Row({ title, description, right }: RowProps) {
  return (
    <li className={styles.row}>
      <div className={styles.contents}>{title}{description}</div>
      {right != null && <div className={styles.right}>{right}</div>}
    </li>
  )
}
