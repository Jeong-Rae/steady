import { OverlayProvider } from 'overlay-kit'
import { useArgs } from 'storybook/preview-api'
import type { StoryObj } from '@storybook/react-vite'
import { documentation } from '../documentation'
import { DateRangePicker } from './DateRangePicker'
import meta from './DateRangePicker.meta'

export default { component: DateRangePicker, ...documentation(meta) }

export const Period: StoryObj<typeof DateRangePicker> = {
  args: {
    ids: { start: 'start', end: 'end' },
    label: '기간',
    value: { start: '2025-12-20', end: '2026-01-05' },
    min: '2025-12-15',
    max: '2026-01-14',
  },
  render(args) {
    const [, updateArgs] = useArgs()
    return (
      <OverlayProvider>
        <DateRangePicker {...args} onChange={value => updateArgs({ value })} />
      </OverlayProvider>
    )
  },
}
