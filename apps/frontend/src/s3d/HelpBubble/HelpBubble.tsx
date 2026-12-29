import * as Popover from '@radix-ui/react-popover'
import { overlay, useOverlayData } from 'overlay-kit'
import { useEffect, useId, type MouseEvent } from 'react'
import { portalContainer } from '../portalContainer'
import styles from './HelpBubble.module.css'

export function HelpBubble({ title, description }: { title: string; description: string }) {
  const id = useId()
  const open = Boolean(useOverlayData()[id])
  useEffect(() => () => overlay.unmount(id), [id])

  function toggle({ currentTarget: trigger }: MouseEvent<HTMLButtonElement>) {
    if (open) return overlay.unmount(id)

    overlay.open(({ isOpen, unmount }) => (
      <Popover.Root open={isOpen} onOpenChange={unmount}>
        <Popover.Anchor virtualRef={{ current: trigger }} />
        <Popover.Portal container={portalContainer(trigger)}>
          <Popover.Content
            className={styles.bubble}
            side="top"
            sideOffset={4}
            collisionPadding={12}
            onInteractOutside={event => {
              if (trigger.contains(event.target as Node)) event.preventDefault()
            }}
            onEscapeKeyDown={() => trigger.focus()}
          >
            <Popover.Title className={styles.title}>{title}</Popover.Title>
            <Popover.Description className={styles.description}>{description}</Popover.Description>
            <Popover.Close className={styles.close} aria-label="도움말 닫기" onClick={() => trigger.focus()}>
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16">
                <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </Popover.Close>
            <Popover.Arrow className={styles.arrow} width={14} height={7} />
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    ), { overlayId: id })
  }

  return (
    <button type="button" className={styles.trigger} aria-label={title + ' 도움말'}
      aria-haspopup="dialog" aria-expanded={open} onClick={toggle}>
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
        <circle cx="10" cy="10" r="8.5" />
        <path d="M7.6 7.6a2.4 2.4 0 1 1 3.5 2.1Q10 10.3 10 11.4M10 14v.1"
          fill="none" stroke="var(--s3d-comp-helpbubble-fg)" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    </button>
  )
}
