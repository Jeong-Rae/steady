import { useArgs } from 'storybook/preview-api'
import type { StoryObj } from '@storybook/react-vite'
import { SegmentedControl } from '@/s3d/SegmentedControl/SegmentedControl'
import { documentation } from '@/s3d/documentation'
import meta from '@/s3d/SegmentedControl/SegmentedControl.meta'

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

const metrics = (
  <>
    <SegmentedControl.Item value="equity">자산 추이</SegmentedControl.Item>
    <SegmentedControl.Item value="price">주가</SegmentedControl.Item>
  </>
)

export const Chart: StoryObj<{ value: string }> = {
  args: { value: 'equity' },
  render({ value }) {
    const [, updateArgs] = useArgs()
    return (
      <SegmentedControl aria-label="차트 선택" value={value} onChange={value => updateArgs({ value })}>
        {metrics}
      </SegmentedControl>
    )
  },
}

export const Uncontrolled: StoryObj<typeof SegmentedControl> = {
  args: { 'aria-label': '차트 선택', defaultValue: 'price', children: metrics },
  parameters: { controls: { disable: true } },
}

export function Large() {
  return (
    <SegmentedControl defaultValue="all" aria-label="거래 구분" size="large">
      <SegmentedControl.Item value="all">전체</SegmentedControl.Item>
      <SegmentedControl.Item value="buy">매수</SegmentedControl.Item>
      <SegmentedControl.Item value="sell">매도</SegmentedControl.Item>
    </SegmentedControl>
  )
}

export function Fluid() {
  const labels = ['전체 거래', '국내 주식', '해외 주식', '배당금', '입출금 내역']
  return (
    <SegmentedControl aria-label="거래 종류" alignment="fluid" defaultValue={labels[0]} style={{ maxWidth: 280 }}>
      {labels.map(label => <SegmentedControl.Item key={label} value={label}>{label}</SegmentedControl.Item>)}
    </SegmentedControl>
  )
}
