import { useState } from 'react'
import { documentation } from '@/s3d/documentation'
import { HelpBubble } from '@/s3d/HelpBubble/HelpBubble'
import meta from '@/s3d/HelpBubble/HelpBubble.meta'

export default {
  component: HelpBubble,
  ...documentation(meta),
}

export function Default() {
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null)
  return (
    <button type="button" onMouseEnter={event => setAnchor(event.currentTarget)} onMouseLeave={() => setAnchor(null)}
      onFocus={event => setAnchor(event.currentTarget)} onBlur={() => setAnchor(null)}>
      베이스라인
      {anchor && <HelpBubble anchor={anchor} description="자산이 지금까지 넣은 돈보다 많으면 수익, 적으면 손실이에요." />}
    </button>
  )
}
