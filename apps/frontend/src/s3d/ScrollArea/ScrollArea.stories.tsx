import { ScrollArea } from '@/s3d/ScrollArea/ScrollArea'
import { documentation } from '@/s3d/documentation'
import meta from '@/s3d/ScrollArea/ScrollArea.meta'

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
