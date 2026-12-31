import { Icon } from '../Icon'
import { documentation } from '../documentation'
import { Avatar } from './Avatar'
import meta from './Avatar.meta'

export default { component: Avatar, ...documentation(meta) }

export const Initial = { args: { label: '서울', children: '서' } }

export const Favorite = {
  args: {
    label: '즐겨찾기',
    children: <Icon name="star" size={16} />,
  },
}
