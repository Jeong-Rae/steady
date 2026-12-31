import { documentation } from '../documentation'
import { Avatar } from './Avatar'
import meta from './Avatar.meta'

export default { component: Avatar, ...documentation(meta) }

export const Initial = { args: { label: '서울', children: '서' } }

export const Icon = {
  args: {
    label: '즐겨찾기',
    children: (
      <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor">
        <path d="m10 1 2.8 5.8 6.4.9-4.6 4.5 1.1 6.4-5.7-3-5.7 3 1.1-6.4L.8 7.7l6.4-.9Z" />
      </svg>
    ),
  },
}
