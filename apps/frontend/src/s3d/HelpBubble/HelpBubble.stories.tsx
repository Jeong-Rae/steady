import { documentation } from '../documentation'
import { HelpBubble } from './HelpBubble'
import meta from './HelpBubble.meta'

export default {
  component: HelpBubble,
  ...documentation(meta),
}

export const Default = {
  args: { description: '초기 투자금이 기준이에요. 수익과 손실을 구분해요.' },
}
