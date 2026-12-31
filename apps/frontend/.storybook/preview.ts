import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css'
import '../src/s3d/theme.css'
import type { Preview } from '@storybook/react-vite'

export default {
  tags: ['autodocs'],
  parameters: {
    options: { storySort: { order: ['Foundation', ['Typography', 'Colors'], 'Components', ['Primitive', 'Composition']] } },
  },
} satisfies Preview
