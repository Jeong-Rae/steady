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

const tabs = (
  <>
    <SegmentedControl.List aria-label="차트 선택">
      <SegmentedControl.Item value="equity">자산 추이</SegmentedControl.Item>
      <SegmentedControl.Item value="price">주가</SegmentedControl.Item>
    </SegmentedControl.List>
    <SegmentedControl.Content value="equity">평가 자산 10,000,000원</SegmentedControl.Content>
    <SegmentedControl.Content value="price">종가 70,000원</SegmentedControl.Content>
  </>
)

export const Chart: StoryObj<{ value: string }> = {
  args: { value: 'equity' },
  render({ value }) {
    const [, updateArgs] = useArgs()
    return <SegmentedControl value={value} onChange={value => updateArgs({ value })}>{tabs}</SegmentedControl>
  },
}

export const Uncontrolled: StoryObj<typeof SegmentedControl> = {
  args: { defaultValue: 'price', children: tabs },
  parameters: { controls: { disable: true } },
}

export function Large() {
  return (
    <SegmentedControl defaultValue="all">
      <SegmentedControl.List aria-label="거래 구분" size="large">
        <SegmentedControl.Item value="all">전체</SegmentedControl.Item>
        <SegmentedControl.Item value="buy">매수</SegmentedControl.Item>
        <SegmentedControl.Item value="sell">매도</SegmentedControl.Item>
      </SegmentedControl.List>
      <SegmentedControl.Content value="all">전체 거래</SegmentedControl.Content>
      <SegmentedControl.Content value="buy">매수 거래</SegmentedControl.Content>
      <SegmentedControl.Content value="sell">매도 거래</SegmentedControl.Content>
    </SegmentedControl>
  )
}

export function Fluid() {
  const labels = ['전체 거래', '국내 주식', '해외 주식', '배당금', '입출금 내역']
  return (
    <SegmentedControl defaultValue={labels[0]} style={{ maxWidth: 280 }}>
      <SegmentedControl.List aria-label="거래 종류" alignment="fluid">
        {labels.map(label => <SegmentedControl.Item key={label} value={label}>{label}</SegmentedControl.Item>)}
      </SegmentedControl.List>
      {labels.map(label => <SegmentedControl.Content key={label} value={label}>{label}</SegmentedControl.Content>)}
    </SegmentedControl>
  )
}
