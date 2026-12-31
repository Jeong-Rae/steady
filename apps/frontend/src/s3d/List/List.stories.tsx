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
            <List.Row title="커피" description="2잔" right="8,000원" />
            <List.Row title="차" description="1잔" right="3,000원" />
          </List.Group>
        ))}
      </List>
    </div>
  ),
}

export const Compact = {
  render: () => (
    <List.Group compact divider>
      <List.Row title="상품 금액" right="11,000원" />
      <List.Row title="배송비" right="무료" />
    </List.Group>
  ),
}
