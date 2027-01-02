import { documentation } from '@/s3d/documentation'
import { GridList } from './GridList'
import meta from './GridList.meta'

export default { component: GridList, ...documentation(meta) }

export const Columns = {
  args: {
    column: 3,
    children: ['서울', '부산', '대전', '광주'].map(city => <GridList.Item key={city}>{city}</GridList.Item>),
  },
}
