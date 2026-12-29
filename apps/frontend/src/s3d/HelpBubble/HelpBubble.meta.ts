import type { ComponentMeta } from '../meta.types'
import type { HelpBubble } from './HelpBubble'

export default {
  component: {
    name: 'HelpBubble',
    category: 'atoms',
    type: 'display',
    description: '항목 오른쪽에 짧은 설명을 표시합니다. 쉼표와 마침표 뒤의 공백에서 줄을 바꿉니다.',
    path: 's3d/HelpBubble',
  },
  props: {
    id: { description: '항목의 aria-describedby에 연결할 식별자' },
    description: { description: '항목을 이해하는 데 필요한 짧은 설명' },
  },
  variants: { axes: {}, purpose: {} },
  behavior: {
    initial: '설명 표시',
    states: { '설명 표시': '문장부호 뒤에서 줄을 바꿔 설명을 표시합니다.' },
    transitions: [],
  } as const,
  relationships: {
    role: '텍스트',
    keyboardSupport: '키보드 조작 없음',
    screenReader: 'aria-describedby로 연결한 항목의 설명을 읽습니다.',
    triggers: [],
  },
  tokens: {
    color: {
      'helpbubble-bg': '--s3d-sem-bg-neutral-weak',
      'helpbubble-fg': '--s3d-sem-fg-on-neutral-weak',
    },
  },
  aiHints: {
    priority: 'medium',
    keywords: ['도움말', '말풍선'],
    selectionCriteria: {},
    usage: {
      useCases: ['차트 읽는 법'],
      commonPatterns: [{ name: '선택 항목 설명', composition: 'Select + HelpBubble' }],
      antiPatterns: [],
    },
  },
} satisfies ComponentMeta<typeof HelpBubble>
