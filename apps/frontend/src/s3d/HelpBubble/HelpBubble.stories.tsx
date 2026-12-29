import { OverlayProvider } from 'overlay-kit'
import { documentation } from '../documentation'
import { HelpBubble } from './HelpBubble'
import meta from './HelpBubble.meta'

export default {
  component: HelpBubble,
  ...documentation(meta),
  decorators: [(Story: React.ComponentType) => <OverlayProvider><Story /></OverlayProvider>],
}

export const Default = {
  args: { title: '일일 손익', description: '직전 거래일보다 자산이 얼마나 늘거나 줄었는지 보여 줘요.' },
}
