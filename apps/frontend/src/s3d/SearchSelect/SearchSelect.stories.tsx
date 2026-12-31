import { OverlayProvider } from 'overlay-kit'
import { useArgs } from 'storybook/preview-api'
import type { StoryObj } from '@storybook/react-vite'
import { documentation } from '@/s3d/documentation'
import { SearchSelect } from '@/s3d/SearchSelect/SearchSelect'
import meta from '@/s3d/SearchSelect/SearchSelect.meta'

export default { component: SearchSelect, ...documentation(meta) }

export const City: StoryObj<typeof SearchSelect> = {
  args: {
    label: '도시 선택',
    placeholder: '도시 이름 검색',
    value: 'seoul',
    options: [
      { value: 'seoul', label: '서울', content: '서울' },
      { value: 'busan', label: '부산', content: '부산' },
    ],
  },
  render(args) {
    const [, updateArgs] = useArgs()
    return <OverlayProvider><SearchSelect {...args} onChange={value => updateArgs({ value })} /></OverlayProvider>
  },
}
