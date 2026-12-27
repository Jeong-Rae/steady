import { SegmentedControl } from './SegmentedControl'
import { documentation } from '../documentation'
import meta from './SegmentedControl.meta'

export default {
  title: 'Segmented Control',
  component: SegmentedControl,
  ...documentation(meta),
}

export function Chart() {
  return (
    <SegmentedControl defaultValue="equity">
      <SegmentedControl.List aria-label="차트 선택">
        <SegmentedControl.Item value="equity">자산 추이</SegmentedControl.Item>
        <SegmentedControl.Item value="price">주가</SegmentedControl.Item>
      </SegmentedControl.List>
      <SegmentedControl.Content value="equity">평가 자산 10,000,000원</SegmentedControl.Content>
      <SegmentedControl.Content value="price">종가 70,000원</SegmentedControl.Content>
    </SegmentedControl>
  )
}
