import { Icon } from '@/s3d/Icon'
import { documentation } from '@/s3d/documentation'
import { Avatar } from '@/s3d/Avatar/Avatar'
import meta from '@/s3d/Avatar/Avatar.meta'

export default { component: Avatar, ...documentation(meta) }

export const Initial = { args: { label: '서울', children: '서' } }

export const Favorite = {
  args: {
    label: '즐겨찾기',
    children: <Icon name="star" size={16} />,
  },
}
