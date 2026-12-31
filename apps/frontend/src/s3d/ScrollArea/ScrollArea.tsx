import * as Radix from '@radix-ui/react-scroll-area'
import type { ReactNode } from 'react'
import styles from '@/s3d/ScrollArea/ScrollArea.module.css'

type ScrollAreaProps = {
  label: string
  children: ReactNode
  scrollFog?: boolean
  hideScrollbar?: boolean
}

function observeEdges(viewport: HTMLElement | null) {
  if (!viewport) return

  const update = () => {
    const { scrollTop, scrollHeight, clientHeight } = viewport
    viewport.toggleAttribute('data-fog-top', scrollTop > 0)
    viewport.toggleAttribute('data-fog-bottom', scrollHeight - clientHeight - scrollTop > 1)
  }

  const observer = new ResizeObserver(update)
  observer.observe(viewport)
  observer.observe(viewport.firstElementChild!)
  viewport.addEventListener('scroll', update)
  return () => {
    observer.disconnect()
    viewport.removeEventListener('scroll', update)
    viewport.removeAttribute('data-fog-top')
    viewport.removeAttribute('data-fog-bottom')
  }
}

export function ScrollArea({ label, children, scrollFog, hideScrollbar }: ScrollAreaProps) {
  return (
    <Radix.Root type="scroll" className={styles.root}>
      <Radix.Viewport asChild tabIndex={0}>
        <section ref={scrollFog ? observeEdges : undefined} className={styles.viewport} aria-label={label}>
          {children}
        </section>
      </Radix.Viewport>
      {(['vertical', 'horizontal'] as const).map(orientation => (
        <Radix.Scrollbar key={orientation} orientation={orientation} forceMount hidden={hideScrollbar} className={styles.track}>
          <Radix.Thumb className={styles.thumb} />
        </Radix.Scrollbar>
      ))}
    </Radix.Root>
  )
}
