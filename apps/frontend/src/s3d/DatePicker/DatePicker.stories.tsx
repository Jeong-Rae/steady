import { OverlayProvider } from 'overlay-kit'
import { useArgs } from 'storybook/preview-api'
import type { StoryObj } from '@storybook/react-vite'
import { DatePicker } from '@/s3d/DatePicker/DatePicker'
import { documentation } from '@/s3d/documentation'
import meta from '@/s3d/DatePicker/DatePicker.meta'

export default { component: DatePicker, ...documentation(meta) }

export const StartDate: StoryObj<typeof DatePicker> = {
  args: {
    id: 'start',
    label: '시작일',
    value: '2024-02-29',
    min: '2016-12-29',
    max: '2026-12-29',
  },
  render(args) {
    const [, updateArgs] = useArgs()
    return (
      <OverlayProvider>
        <DatePicker {...args} onChange={value => updateArgs({ value })} />
      </OverlayProvider>
    )
  },
}
