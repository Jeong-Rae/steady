import * as Dialog from '@radix-ui/react-dialog'
import type { OverlayControllerComponent } from 'overlay-kit'
import { useRef, type ComponentProps, type ReactNode, type RefObject } from 'react'
import { useVisualViewport } from 'react-simplikit'
import { Button } from '@/s3d/Button'
import { portalContainer } from '@/s3d/portalContainer'
import styles from '@/s3d/BottomSheet/BottomSheet.module.css'

export function useBottomSheetLayout() {
  const { viewport } = useVisualViewport()
  return (viewport?.width ?? window.innerWidth) <= 640
}

type BottomSheetProps = {
  controller: ComponentProps<OverlayControllerComponent>
  trigger: HTMLElement
  title: string
  children: ReactNode
  footer?: ReactNode
  initialFocus?: RefObject<HTMLElement | null>
}

export function BottomSheet({ controller, trigger, title, children, footer, initialFocus }: BottomSheetProps) {
  const { isOpen, close, unmount } = controller
  const sheet = useRef<HTMLDivElement>(null)
  const startY = useRef(0)

  return (
    <Dialog.Root open={isOpen} onOpenChange={close}>
      <Dialog.Portal container={portalContainer(trigger)}>
        <Dialog.Overlay className={styles.overlay} />
        <Dialog.Content
          ref={sheet}
          aria-describedby={undefined}
          className={styles.sheet}
          onOpenAutoFocus={event => {
            if (!initialFocus?.current) return
            event.preventDefault()
            initialFocus.current.focus()
          }}
          onCloseAutoFocus={event => {
            event.preventDefault()
            if (isOpen) return
            trigger.focus({ preventScroll: true })
            unmount()
          }}
        >
          <div className={styles.header}>
            <div
              className={styles.handle}
              aria-hidden="true"
              onPointerDown={event => {
                if (!event.isPrimary || event.button !== 0) return
                startY.current = event.clientY
                event.currentTarget.setPointerCapture(event.pointerId)
              }}
              onPointerMove={event => {
                if (!event.isPrimary || !event.currentTarget.hasPointerCapture(event.pointerId)) return
                sheet.current!.style.transform = 'translateY(' + Math.max(0, event.clientY - startY.current) + 'px)'
              }}
              onPointerUp={event => {
                if (!event.isPrimary || !event.currentTarget.hasPointerCapture(event.pointerId)) return
                const panel = sheet.current!
                if (event.clientY - startY.current >= panel.offsetHeight / 4) close()
                else panel.style.removeProperty('transform')
              }}
              onPointerCancel={() => sheet.current?.style.removeProperty('transform')}
            />
            <Dialog.Title className={styles.title}>{title}</Dialog.Title>
            <Dialog.Close asChild>
              <Button aria-label="닫기" className={styles.close}>
                <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6 6l12 12M6 18L18 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </Button>
            </Dialog.Close>
          </div>
          <div className={styles.body}>{children}</div>
          {footer && <div className={styles.footer}>{footer}</div>}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
