import { createContext, use, type ComponentProps, type ReactNode } from 'react'
import { Separated } from 'react-simplikit'
import { Text } from '@/s3d/Text'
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

type GroupProps = { label?: string; divider?: boolean; children: ReactNode }

List.Group = function Group({ label, divider, children }: GroupProps) {
  const showDivider = divider ?? use(ShowDivider)

  return (
    <div className={styles.group}>
      {label && <LabeledDivider label={label} />}
      <ul aria-label={label}>
        {showDivider
          ? <Separated by={<li aria-hidden="true"><Divider decorative /></li>}>{children}</Separated>
          : children}
      </ul>
    </div>
  )
}

type RowProps = { left?: ReactNode; contents: ReactNode; right?: ReactNode }

function Row({ left, contents, right }: RowProps) {
  return (
    <li className={styles.row}>
      {left != null && <div className={styles.left}>{left}</div>}
      <div className={styles.contents}>{contents}</div>
      {right != null && <div className={styles.right}>{right}</div>}
    </li>
  )
}

type TextsProps = { top: ReactNode; bottom?: ReactNode; emphasis?: 'top' | 'bottom' }

function Texts({ top, bottom, emphasis = 'top' }: TextsProps) {
  const emphasizeBottom = emphasis === 'bottom' && bottom != null
  return (
    <div className={styles.texts}>
      {emphasizeBottom ? (
        <>
          <Text size="xs" className={styles.caption}>{top}</Text>
          <Text size="s" weight="semibold">{bottom}</Text>
        </>
      ) : (
        <>
          <Text size="s" weight="medium">{top}</Text>
          {bottom != null && <Text size="xs" className={styles.description}>{bottom}</Text>}
        </>
      )}
    </div>
  )
}

List.Row = Object.assign(Row, { Texts })
