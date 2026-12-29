import * as Radix from '@radix-ui/react-scroll-area'
import type { ReactNode } from 'react'
import styles from './ScrollArea.module.css'

type ScrollAreaProps = { label: string; children: ReactNode }

export function ScrollArea({ label, children }: ScrollAreaProps) {
  return (
    <Radix.Root type="scroll" className={styles.root}>
      <Radix.Viewport asChild tabIndex={0}>
        <section className={styles.viewport} aria-label={label}>{children}</section>
      </Radix.Viewport>
      {(['vertical', 'horizontal'] as const).map(orientation => (
        <Radix.Scrollbar key={orientation} orientation={orientation} forceMount className={styles.track}>
          <Radix.Thumb className={styles.thumb} />
        </Radix.Scrollbar>
      ))}
    </Radix.Root>
  )
}
