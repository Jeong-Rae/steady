import type { ReactElement, ReactNode } from 'react'
import { useKeyboardHeight, useScrollDirection } from 'react-simplikit'
import styles from '@/s3d/BottomActions/BottomActions.module.css'

type Layout = {
  fixed?: boolean
  hideOnScroll?: boolean
  topAccessory?: ReactNode
  bottomAccessory?: ReactNode
  background?: 'default' | 'none'
}

type SingleProps = Layout & { children: ReactElement }
type DoubleProps = Layout & { leftButton: ReactElement; rightButton: ReactElement }

function Single({ children, ...layout }: SingleProps) {
  return <Area {...layout}>{children}</Area>
}

function Double({ leftButton, rightButton, ...layout }: DoubleProps) {
  return <Area {...layout}>{leftButton}{rightButton}</Area>
}

export const BottomActions = Object.assign(Single, { Single, Double })

function FixedSingle(props: Omit<SingleProps, 'fixed'>) {
  return <Single {...props} fixed />
}

function FixedDouble(props: Omit<DoubleProps, 'fixed'>) {
  return <Double {...props} fixed />
}

export const FixedBottomActions = Object.assign(FixedSingle, { Single: FixedSingle, Double: FixedDouble })

function Area({
  fixed,
  hideOnScroll,
  background,
  topAccessory,
  bottomAccessory,
  children,
}: Layout & { children: ReactNode }) {
  const content = (
    <div className={styles.area} data-background={background}>
      {topAccessory}
      <div className={styles.buttons}>{children}</div>
      {bottomAccessory}
    </div>
  )
  if (!fixed) return content
  return hideOnScroll ? <ScrollAwareArea>{content}</ScrollAwareArea> : <FixedArea>{content}</FixedArea>
}

function ScrollAwareArea({ children }: { children: ReactNode }) {
  const { direction, position } = useScrollDirection()
  return <FixedArea hidden={direction === 'down' && position > 0}>{children}</FixedArea>
}

function reserveSpace(element: HTMLDivElement) {
  const space = element.parentElement!
  const observer = new ResizeObserver(() => {
    space.style.height = element.offsetHeight + 'px'
  })
  observer.observe(element)
  return () => observer.disconnect()
}

function FixedArea({ hidden, children }: { hidden?: boolean; children: ReactNode }) {
  const { keyboardHeight } = useKeyboardHeight()
  return (
    <div>
      <div
        ref={reserveSpace}
        className={styles.fixed}
        data-hidden={hidden && !keyboardHeight}
        style={{ bottom: keyboardHeight }}
      >
        {children}
      </div>
    </div>
  )
}
