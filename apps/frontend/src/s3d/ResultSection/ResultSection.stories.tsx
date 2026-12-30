import { Button } from '../Button'
import { documentation } from '../documentation'
import { ResultSection } from './ResultSection'
import meta from './ResultSection.meta'

export default { component: ResultSection, ...documentation(meta) }

export const Complete = { args: { title: '저장했어요.' } }

export const Empty = {
  args: {
    figure: <span>🔍</span>,
    title: '검색 결과가 없어요.',
    description: '다른 검색어를 입력해 주세요.',
    action: <Button>다시 검색</Button>,
  },
}
