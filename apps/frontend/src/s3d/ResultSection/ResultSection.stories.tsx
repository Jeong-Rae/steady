import { Button } from '../Button'
import { documentation } from '../documentation'
import { ResultSection } from './ResultSection'
import meta from './ResultSection.meta'

export default { component: ResultSection, ...documentation(meta) }

export const Complete = { args: { title: '저장했어요.' } }

export const ShortKeyword = {
  args: {
    figure: <span>🔍</span>,
    title: '검색어가 너무 짧아요.',
    description: <>검색어를 <strong>두 글자 이상</strong> 입력해 주세요.</>,
    action: <Button>다시 검색</Button>,
  },
}
