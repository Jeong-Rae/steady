import * as Popper from '@radix-ui/react-popper'
import { createPortal } from 'react-dom'
import { portalContainer } from '@/s3d/portalContainer'
import styles from '@/s3d/HelpBubble/HelpBubble.module.css'

export function HelpBubble({ anchor, description, side = 'right' }: {
  anchor: HTMLElement
  description: string
  side?: 'right' | 'top'
}) {
  return createPortal(
    <Popper.Root>
      <Popper.Anchor virtualRef={{ current: anchor }} />
      <Popper.Content
        role="tooltip"
        className={styles.bubble}
        side={side}
        sideOffset={6}
        collisionPadding={8}
        hideWhenDetached
      >
        {description.replace(/([,.]) +/g, '$1\n')}
        <Popper.Arrow className={styles.arrow} width={12} height={6} />
      </Popper.Content>
    </Popper.Root>,
    portalContainer(anchor),
  )
}
