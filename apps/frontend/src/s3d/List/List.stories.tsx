import { Badge } from '@/s3d/Badge'
import { List } from '@/s3d/List/List'
import { documentation } from '@/s3d/documentation'
import meta from '@/s3d/List/List.meta'

export default { component: List, ...documentation(meta) }

export const Grouped = {
  render: () => (
    <div style={{ height: 180, width: 320 }}>
      <List label="주문 목록" divider scrollFog hideScrollbar>
        {['오늘', '어제'].map(label => (
          <List.Group key={label} label={label}>
            <List.Row contents={<List.Row.Texts top="커피" bottom="2잔" />} right="8,000원" />
            <List.Row contents={<List.Row.Texts top="차" bottom="1잔" />} right="3,000원" />
          </List.Group>
        ))}
      </List>
    </div>
  ),
}

export const Narrow = {
  render: () => (
    <div style={{ width: 240 }}>
      <List.Group>
        <List.Row
          left={<Badge>배송</Badge>}
          contents={<List.Row.Texts top="원두" bottom="2봉" />}
          right={<List.Row.Texts top="결제 금액" bottom="120,000원" emphasis="bottom" />}
        />
      </List.Group>
    </div>
  ),
}
