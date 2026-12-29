import { ScrollArea } from './ScrollArea'
import { documentation } from '../documentation'
import meta from './ScrollArea.meta'

export default { component: ScrollArea, ...documentation(meta) }

export const List = {
  render: () => (
    <div style={{ height: 160, width: 240 }}>
      <ScrollArea label="항목 목록">
        {Array.from({ length: 20 }, (_, i) => <p key={i}>항목 {i + 1}</p>)}
      </ScrollArea>
    </div>
  ),
}
