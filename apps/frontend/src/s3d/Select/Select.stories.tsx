import { OverlayProvider } from 'overlay-kit'
import { useArgs } from 'storybook/preview-api'
import type { StoryObj } from '@storybook/react-vite'
import { Select } from '@/s3d/Select/Select'
import { documentation } from '@/s3d/documentation'
import meta from '@/s3d/Select/Select.meta'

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

export const WithDescriptions: typeof Sort = {
  decorators: [Story => <OverlayProvider><Story /></OverlayProvider>],
  ...IconSort,
  args: {
    ...IconSort.args,
    descriptions: { recent: '최근 거래부터 보여 줘요.', oldest: '첫 거래부터 보여 줘요.' },
  },
}
