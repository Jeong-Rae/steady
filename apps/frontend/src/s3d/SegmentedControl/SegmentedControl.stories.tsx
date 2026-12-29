import { useArgs } from 'storybook/preview-api'
import type { StoryObj } from '@storybook/react-vite'
import { SegmentedControl } from './SegmentedControl'
import { documentation } from '../documentation'
import meta from './SegmentedControl.meta'

const docs = documentation(meta)
export default {
  title: 'Segmented Control',
  component: SegmentedControl,
  ...docs,
  argTypes: {
    ...docs.argTypes,
    value: { ...docs.argTypes.value, options: ['equity', 'price'], control: 'radio' },
    defaultValue: { ...docs.argTypes.defaultValue, control: false },
    children: { ...docs.argTypes.children, control: false },
  },
}

export const Chart: StoryObj<typeof SegmentedControl> = {
  args: { value: 'equity' },
  render(args) {
    const [, updateArgs] = useArgs()
    return (
      <SegmentedControl value={args.value} onChange={value => updateArgs({ value })}>
        <SegmentedControl.List aria-label="차트 선택">
          <SegmentedControl.Item value="equity">자산 추이</SegmentedControl.Item>
          <SegmentedControl.Item value="price">주가</SegmentedControl.Item>
        </SegmentedControl.List>
        <SegmentedControl.Content value="equity">평가 자산 10,000,000원</SegmentedControl.Content>
        <SegmentedControl.Content value="price">종가 70,000원</SegmentedControl.Content>
      </SegmentedControl>
    )
  },
}
