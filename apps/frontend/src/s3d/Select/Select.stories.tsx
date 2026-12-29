import { useArgs } from 'storybook/preview-api'
import type { StoryObj } from '@storybook/react-vite'
import { Select } from './Select'
import { documentation } from '../documentation'
import meta from './Select.meta'

const docs = documentation(meta)
export default {
  component: Select,
  ...docs,
  argTypes: {
    ...docs.argTypes,
    value: { ...docs.argTypes.value, options: ['recent', 'oldest'], control: 'radio' },
    icons: { ...docs.argTypes.icons, control: false },
    options: { ...docs.argTypes.options, control: false },
  },
}

export const Sort: StoryObj<typeof Select<'recent' | 'oldest'>> = {
  args: {
    label: '정렬',
    value: 'recent',
    options: { recent: '최신순', oldest: '오래된순' },
    disabled: false,
  },
  render(args) {
    const [, updateArgs] = useArgs()
    return <Select {...args} onChange={value => updateArgs({ value })} />
  },
}

export const IconSort: typeof Sort = {
  ...Sort,
  args: { ...Sort.args, icons: { recent: '↓', oldest: '↑' } },
}
