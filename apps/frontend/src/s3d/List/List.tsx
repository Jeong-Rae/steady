import { createContext, use, type ComponentProps, type ReactNode } from 'react'
import { Separated } from 'react-simplikit'
import { Divider } from '../Divider'
import { LabeledDivider } from '../LabeledDivider'
import { ScrollArea } from '../ScrollArea'
import styles from './List.module.css'

const ShowDivider = createContext(false)

type ListProps = ComponentProps<typeof ScrollArea> & { divider?: boolean }

export function List({ divider = false, children, ...scroll }: ListProps) {
  return (
    <ScrollArea {...scroll}>
      <ShowDivider value={divider}>{children}</ShowDivider>
    </ScrollArea>
  )
}

List.Group = function Group({ label, children }: { label?: string; children: ReactNode }) {
  const divider = use(ShowDivider)

  return (
    <div className={styles.group}>
      {label && <LabeledDivider label={label} />}
      <ul aria-label={label}>
        {divider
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
